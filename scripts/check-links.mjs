import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const contentExtensions = new Set([".md", ".html", ".htm"]);
const ignoredDirectories = new Set([".git", "node_modules", ".opencode"]);

export function collectFiles(root = projectRoot) {
  const files = [];

  function walk(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.name.startsWith(".") && entry.name !== ".well-known") {
        continue;
      }
      const fullPath = resolve(directory, entry.name);
      if (entry.isDirectory()) {
        if (!ignoredDirectories.has(entry.name)) {
          walk(fullPath);
        }
        continue;
      }
      if (entry.isFile() && contentExtensions.has(extname(entry.name).toLowerCase())) {
        files.push(fullPath);
      }
    }
  }

  walk(root);
  return files.sort();
}

export function stripCode(text) {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/~~~[\s\S]*?~~~/g, "")
    .replace(/`[^`\n]*`/g, "");
}

export function extractLinks(text) {
  const cleaned = stripCode(text);
  const links = [];
  const markdownPattern = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const htmlPattern = /\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;

  for (const match of cleaned.matchAll(markdownPattern)) {
    links.push(match[1]);
  }
  for (const match of cleaned.matchAll(htmlPattern)) {
    links.push(match[1]);
  }

  return [...new Set(links.map((link) => link.trim()).filter(Boolean))];
}

export function isExternalLink(link) {
  return /^(?:https?:)?\/\//i.test(link);
}

export function isIgnoredLink(link) {
  return (
    link.startsWith("#") ||
    /^(?:mailto:|tel:|sms:|data:|javascript:)/i.test(link)
  );
}

export function resolveLocalLink(filePath, link, root = projectRoot) {
  const withoutFragment = link.split("#")[0].split("?")[0];
  if (!withoutFragment) {
    return { skipped: true };
  }

  let decoded;
  try {
    decoded = decodeURIComponent(withoutFragment);
  } catch {
    decoded = withoutFragment;
  }

  const base = decoded.startsWith("/") ? root : dirname(filePath);
  const target = decoded.startsWith("/")
    ? resolve(root, `.${decoded}`)
    : resolve(base, decoded);

  return { target, skipped: false };
}

export function checkLocalLinks(root = projectRoot) {
  const files = collectFiles(root);
  const results = [];
  const seen = new Set();

  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const link of extractLinks(text)) {
      if (isIgnoredLink(link) || isExternalLink(link)) {
        continue;
      }
      const key = `${file}::${link}`;
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);

      const resolved = resolveLocalLink(file, link, root);
      if (resolved.skipped) {
        continue;
      }

      const exists = existsSync(resolved.target);
      let isFileOrDirectory = false;
      if (exists) {
        try {
          const info = statSync(resolved.target);
          isFileOrDirectory = info.isFile() || info.isDirectory();
        } catch {
          isFileOrDirectory = false;
        }
      }

      results.push({
        file: relative(root, file),
        link,
        target: relative(root, resolved.target),
        ok: exists && isFileOrDirectory,
      });
    }
  }

  return results;
}

export function collectExternalLinks(root = projectRoot) {
  const urls = new Set();
  for (const file of collectFiles(root)) {
    const text = readFileSync(file, "utf8");
    for (const link of extractLinks(text)) {
      if (isExternalLink(link)) {
        urls.add(link.startsWith("//") ? `https:${link}` : link);
      }
    }
  }
  return [...urls].sort();
}

async function checkOneExternal(url) {
  let lastError;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; AsdaleDirectoryLinkCheck/1.0)",
          accept: "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8",
        },
      });
      const status = response.status;
      if (response.body) {
        await response.body.cancel();
      }
      if (status >= 200 && status < 400) {
        return { url, status, result: "OK" };
      }
      if ([401, 403, 405, 429].includes(status)) {
        return { url, status, result: "BLOCKED" };
      }
      return { url, status, result: "BROKEN" };
    } catch (error) {
      lastError = error;
      if (attempt === 0) {
        await new Promise((resolvePromise) => setTimeout(resolvePromise, 700));
      }
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    url,
    status: 0,
    result: "BROKEN",
    error: lastError instanceof Error ? lastError.message : String(lastError),
  };
}

async function checkExternalLinks(urls, concurrency = 6) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < urls.length) {
      const current = urls[index];
      index += 1;
      results.push(await checkOneExternal(current));
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, urls.length) }, worker);
  await Promise.all(workers);
  return results.sort((a, b) => a.url.localeCompare(b.url));
}

async function main() {
  const online = process.argv.includes("--online");
  const localResults = checkLocalLinks(projectRoot);
  const brokenLocal = localResults.filter((result) => !result.ok);

  console.log(`Checked ${localResults.length} local links in ${collectFiles(projectRoot).length} files.`);
  for (const broken of brokenLocal) {
    console.log(`BROKEN LOCAL  ${broken.file}  ->  ${broken.link}`);
  }
  if (brokenLocal.length === 0) {
    console.log("All local links resolve.");
  }

  if (!online) {
    const externalCount = collectExternalLinks(projectRoot).length;
    console.log(`Skipped ${externalCount} external links. Run with --online to check them.`);
    process.exitCode = brokenLocal.length > 0 ? 1 : 0;
    return;
  }

  const externalUrls = collectExternalLinks(projectRoot);
  console.log(`\nChecking ${externalUrls.length} external links. This may take a moment.`);
  const externalResults = await checkExternalLinks(externalUrls);

  for (const result of externalResults) {
    const detail = result.status ? `HTTP ${result.status}` : result.error || "no response";
    console.log(`${result.result.padEnd(8)}  ${detail.padEnd(18)}  ${result.url}`);
  }

  const brokenExternal = externalResults.filter((result) => result.result === "BROKEN");
  const blockedExternal = externalResults.filter((result) => result.result === "BLOCKED");
  console.log(
    `\nLocal: ${localResults.length - brokenLocal.length} ok, ${brokenLocal.length} broken. ` +
      `External: ${externalResults.length - brokenExternal.length - blockedExternal.length} ok, ` +
      `${blockedExternal.length} blocked, ${brokenExternal.length} broken.`
  );

  process.exitCode = brokenLocal.length > 0 || brokenExternal.length > 0 ? 1 : 0;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await main();
}
