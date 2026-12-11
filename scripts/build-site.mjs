import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const guideOrder = [
  "start-here",
  "federal-help",
  "state-and-county-help",
  "nonprofit-help",
  "documents-checklist",
  "scam-awareness",
  "link-verification",
  "sources",
];

const navItems = [
  ["start-here", "Start here"],
  ["federal-help", "Federal help"],
  ["state-and-county-help", "State & county"],
  ["nonprofit-help", "Nonprofit help"],
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plainText(value) {
  return String(value)
    .replace(/!?\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[*_]/g, "")
    .trim();
}

function slugify(value) {
  return (
    plainText(value)
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "section"
  );
}

function rewriteHref(href) {
  if (/^(?:https?:|mailto:|tel:|#|\/)/i.test(href)) {
    return href;
  }
  const [pathPart, hashPart] = href.split("#");
  if (pathPart.endsWith(".md")) {
    const file = basename(pathPart);
    return `${file.slice(0, -3)}.html${hashPart ? `#${hashPart}` : ""}`;
  }
  return href;
}

function inline(text) {
  let output = "";
  let lastIndex = 0;
  const pattern = /(`[^`]+`)|(\[([^\]]+)\]\(([^)]+)\))|(\*\*([^*]+)\*\*)/g;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    output += escapeHtml(text.slice(lastIndex, match.index));
    if (match[1]) {
      output += `<code>${escapeHtml(match[1].slice(1, -1))}</code>`;
    } else if (match[2]) {
      const label = inline(match[3]);
      const href = rewriteHref(match[4].trim());
      output += `<a href="${escapeHtml(href)}">${label}</a>`;
    } else if (match[5]) {
      output += `<strong>${inline(match[6])}</strong>`;
    }
    lastIndex = pattern.lastIndex;
  }

  output += escapeHtml(text.slice(lastIndex));
  return output;
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableStart(lines, index) {
  return (
    /^\|/.test(lines[index].trim()) &&
    index + 1 < lines.length &&
    /^\|(?:\s*:?-{3,}:?\s*\|)+$/.test(lines[index + 1].trim())
  );
}

function isBlockStart(lines, index) {
  const line = lines[index];
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (/^#{1,6}\s+/.test(trimmed)) return true;
  if (/^```/.test(trimmed) || /^~~~/.test(trimmed)) return true;
  if (/^---+\s*$/.test(trimmed)) return true;
  if (/^>\s?/.test(line)) return true;
  if (/^\s*-\s+/.test(line)) return true;
  if (/^\s*\d+\.\s+/.test(line)) return true;
  return isTableStart(lines, index);
}

export function renderMarkdown(markdown, options = {}) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const output = [];
  const headings = [];
  const usedIds = new Map();
  let pageTitle = "";
  let index = 0;

  function uniqueId(base) {
    const count = (usedIds.get(base) || 0) + 1;
    usedIds.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  }

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    const fence = trimmed.match(/^```(\w+)?\s*$/);
    if (fence) {
      const language = fence[1] || "";
      const code = [];
      index += 1;
      while (index < lines.length && !/^```\s*$/.test(lines[index].trim())) {
        code.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      const classAttr = language ? ` class="language-${escapeHtml(language)}"` : "";
      output.push(`<pre><code${classAttr}>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      const id = uniqueId(slugify(text));
      if (level === 1 && !pageTitle) {
        pageTitle = plainText(text);
      }
      output.push(`<h${level} id="${escapeHtml(id)}">${inline(text)}</h${level}>`);
      if (level === 2 && options.collectHeadings !== false) {
        headings.push({ id, text: plainText(text) });
      }
      index += 1;
      continue;
    }

    if (/^---+\s*$/.test(trimmed)) {
      output.push("<hr>");
      index += 1;
      continue;
    }

    if (isTableStart(lines, index)) {
      const header = splitRow(lines[index]);
      index += 2;
      const rows = [];
      while (index < lines.length && /^\|/.test(lines[index].trim())) {
        rows.push(splitRow(lines[index]));
        index += 1;
      }
      output.push('<div class="table-wrap"><table><thead><tr>');
      output.push(header.map((cell) => `<th>${inline(cell)}</th>`).join(""));
      output.push("</tr></thead><tbody>");
      for (const row of rows) {
        output.push(`<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`);
      }
      output.push("</tbody></table></div>");
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quoteLines = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      const inner = renderMarkdown(quoteLines.join("\n"), { collectHeadings: false });
      output.push(`<blockquote>${inner.html}</blockquote>`);
      continue;
    }

    if (/^\s*-\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*-\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*-\s+/, ""));
        index += 1;
      }
      output.push("<ul>");
      for (const item of items) {
        const check = item.match(/^\[ \]\s+(.*)$/);
        if (check) {
          output.push(
            `<li class="check-item"><input type="checkbox" aria-label="Checklist item"> ${inline(check[1])}</li>`
          );
        } else {
          output.push(`<li>${inline(item)}</li>`);
        }
      }
      output.push("</ul>");
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+\.\s+/, ""));
        index += 1;
      }
      output.push("<ol>");
      for (const item of items) {
        output.push(`<li>${inline(item)}</li>`);
      }
      output.push("</ol>");
      continue;
    }

    const paragraph = [];
    while (index < lines.length && !isBlockStart(lines, index)) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    output.push(`<p>${inline(paragraph.join(" "))}</p>`);
  }

  return { html: output.join("\n"), headings, title: pageTitle };
}

function firstParagraph(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const paragraph = [];
  let started = false;

  for (const line of lines) {
    const trimmed = line.trim();
    const block =
      !trimmed ||
      trimmed.startsWith("#") ||
      trimmed.startsWith(">") ||
      trimmed.startsWith("- ") ||
      trimmed.startsWith("|") ||
      trimmed.startsWith("```") ||
      /^\d+\.\s+/.test(trimmed) ||
      /^---+\s*$/.test(trimmed);

    if (block) {
      if (started && paragraph.length) break;
      continue;
    }

    started = true;
    paragraph.push(trimmed);
  }

  return plainText(paragraph.join(" ")).replace(/\s+/g, " ").trim();
}

function truncate(value, limit) {
  if (value.length <= limit) return value;
  const candidate = value.slice(0, limit - 3);
  const lastSpace = candidate.lastIndexOf(" ");
  const cut = lastSpace >= Math.floor(limit * 0.6) ? candidate.slice(0, lastSpace) : candidate;
  return `${cut.replace(/[.,;:!?-]+$/, "")}...`;
}

function guideNav(activeSlug) {
  const links = navItems
    .map(([slug, label]) => {
      const current = slug === activeSlug ? ' aria-current="page"' : "";
      return `<a href="${slug}.html"${current}>${escapeHtml(label)}</a>`;
    })
    .join("\n        ");

  return `<header class="site-header">
    <div class="wrap">
      <nav class="site-nav" aria-label="Main navigation">
        <a class="brand" href="../index.html">Asdale <span>Dynamics</span>, LLC</a>
        ${links}
        <a href="../checklist.html">Printable checklist</a>
        <a href="../scams.html">Scam awareness</a>
      </nav>
    </div>
  </header>`;
}

function guideFooter() {
  return `<footer class="site-footer">
    <div class="wrap">
      <p><strong>Free Funeral &amp; Burial Assistance Directory</strong> by Asdale Dynamics, LLC.</p>
      <p>Copyright (c) 2026 Asdale Dynamics, LLC. Released under the MIT License.</p>
      <p>General education, not legal or financial advice. Confirm program details with the agency handling your case.</p>
      <p><a href="../index.html">Home</a> · <a href="sources.html">Sources</a> · <a href="link-verification.html">Link verification</a> · <a href="../README.md">README</a></p>
    </div>
  </footer>`;
}

function renderGuidePage(slug, markdown) {
  const rendered = renderMarkdown(markdown);
  const title = rendered.title || slug;
  const description = truncate(
    firstParagraph(markdown) || "A plain-English guide from the Free Funeral & Burial Assistance Directory.",
    160
  );
  const toc =
    rendered.headings.length >= 3
      ? `<nav class="toc no-print" aria-label="On this page">
        <h2>On this page</h2>
        <ul>${rendered.headings
          .map((heading) => `<li><a href="#${escapeHtml(heading.id)}">${escapeHtml(heading.text)}</a></li>`)
          .join("")}</ul>
      </nav>`
      : "";

  const meta = `<p class="guide-meta">Free guide from Asdale Dynamics, LLC · Last reviewed December 2026 · General education, not legal or financial advice.</p>`;
  let content = rendered.html;
  if (content.includes("</h1>")) {
    content = content.replace("</h1>", `</h1>\n${meta}\n${toc}`);
  } else {
    content = `${meta}\n${toc}\n${content}`;
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <title>${escapeHtml(title)} | Free Funeral &amp; Burial Assistance Directory</title>
  <link rel="stylesheet" href="../assets/style.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  ${guideNav(slug)}
  <main id="main">
    <div class="wrap">
      <article class="guide">
${content}
      </article>
      <div class="guide-actions no-print">
        <button class="button" type="button" onclick="window.print()">Print this guide</button>
        <a class="button secondary" href="../index.html">Back to the directory</a>
        <a class="button secondary" href="../docs/${escapeHtml(slug)}.md">Markdown source</a>
      </div>
    </div>
  </main>
  ${guideFooter()}
</body>
</html>
`;
}

export function renderSite(root = projectRoot) {
  const docs = readdirSync(join(root, "docs"))
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.slice(0, -3));
  const ordered = [
    ...guideOrder.filter((slug) => docs.includes(slug)),
    ...docs.filter((slug) => !guideOrder.includes(slug)).sort(),
  ];
  const files = new Map();

  for (const slug of ordered) {
    const markdown = readFileSync(join(root, "docs", `${slug}.md`), "utf8");
    files.set(`guides/${slug}.html`, renderGuidePage(slug, markdown));
  }

  return files;
}

export function checkSite(root = projectRoot) {
  const files = renderSite(root);
  const stale = [];

  for (const [relativePath, content] of files) {
    const target = join(root, relativePath);
    if (!existsSync(target) || readFileSync(target, "utf8") !== content) {
      stale.push(relativePath);
    }
  }

  return { files, stale };
}

export function writeSite(root = projectRoot) {
  const files = renderSite(root);
  for (const [relativePath, content] of files) {
    const target = join(root, relativePath);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content, "utf8");
  }
  return files;
}

async function main() {
  const check = process.argv.includes("--check");
  const { files, stale } = check
    ? checkSite(projectRoot)
    : { files: writeSite(projectRoot), stale: [] };

  if (check && stale.length > 0) {
    console.error(`Generated guides are stale: ${stale.join(", ")}`);
    console.error("Run npm run build to regenerate them.");
    process.exitCode = 1;
    return;
  }

  console.log(
    check
      ? `Generated guides are current (${files.size} pages).`
      : `Wrote ${files.size} guide pages to guides/.`
  );
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await main();
}
