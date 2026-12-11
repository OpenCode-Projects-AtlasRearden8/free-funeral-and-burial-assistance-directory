import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  checkLocalLinks,
  collectExternalLinks,
  collectFiles,
  extractLinks,
} from "../scripts/check-links.mjs";
import { checkSite, guideOrder, renderSite } from "../scripts/build-site.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");
const words = (text) => text.split(/\s+/).filter(Boolean).length;

test("required files exist", () => {
  const required = [
    "idea.md",
    "README.md",
    "LICENSE",
    "STATUS.md",
    "package.json",
    "index.html",
    "checklist.html",
    "scams.html",
    "assets/style.css",
    "docs/start-here.md",
    "docs/federal-help.md",
    "docs/state-and-county-help.md",
    "docs/nonprofit-help.md",
    "docs/documents-checklist.md",
    "docs/scam-awareness.md",
    "docs/link-verification.md",
    "docs/sources.md",
    "guides/start-here.html",
    "guides/federal-help.html",
    "guides/state-and-county-help.html",
    "guides/nonprofit-help.html",
    "guides/documents-checklist.html",
    "guides/scam-awareness.html",
    "guides/link-verification.html",
    "guides/sources.html",
    "scripts/build-site.mjs",
    "scripts/check-links.mjs",
    "tests/site.test.mjs",
  ];

  for (const file of required) {
    assert.ok(existsSync(join(root, file)), `${file} should exist`);
  }
});

test("idea.md has the required labeled lines and a build verdict", () => {
  const lines = read("idea.md").trim().split(/\r?\n/);
  const labels = ["Problem:", "Who:", "Today:", "Alternatives:", "Why this wins:", "VERDICT:"];

  for (const label of labels) {
    const line = lines.find((candidate) => candidate.startsWith(label));
    assert.ok(line, `idea.md should have a line starting with ${label}`);
    assert.ok(line.length > label.length + 5, `${label} should include specifics`);
  }

  assert.equal(lines.at(-1), "VERDICT: BUILD");
});

test("LICENSE uses the exact required copyright line", () => {
  const license = read("LICENSE");
  assert.match(license, /^MIT License\n\nCopyright \(c\) 2026 Asdale Dynamics, LLC\n\n/);
  assert.ok(license.includes("Permission is hereby granted"));
});

test("README has quick-start commands, build steps, and credit", () => {
  const readme = read("README.md");
  assert.match(readme, /^## Quick start$/m);
  assert.match(readme, /npm run build/);
  assert.match(readme, /npm run check:build/);
  assert.match(readme, /npm test/);
  assert.match(readme, /node scripts\/check-links\.mjs --online/);
  assert.match(readme, /python3 -m http\.server 8080/);
  assert.match(readme, /guides\/start-here\.html/);
  assert.match(readme, /Asdale Dynamics, LLC/);
  assert.match(readme, /MIT License/);
  assert.match(readme, /^## Disclaimer$/m);
});

test("generated guide pages match their Markdown sources", () => {
  const { files, stale } = checkSite(root);
  const expected = guideOrder.map((slug) => `guides/${slug}.html`).sort();

  assert.deepEqual([...files.keys()].sort(), expected);
  assert.deepEqual(stale, [], `stale guide pages: ${stale.join(", ")}`);
  assert.equal(renderSite(root).size, guideOrder.length);

  for (const [relativePath, html] of files) {
    assert.match(html, /^<!doctype html>/i, `${relativePath} needs a doctype`);
    assert.match(html, /<html lang="en">/, `${relativePath} needs a language`);
    assert.match(html, /<title>.+<\/title>/, `${relativePath} needs a title`);
    assert.match(html, /assets\/style\.css/, `${relativePath} needs the stylesheet`);
    assert.match(html, /<main id="main">/, `${relativePath} needs the main landmark`);
    assert.match(html, /class="guide"/, `${relativePath} needs the guide article`);
    assert.match(html, /Print this guide/, `${relativePath} needs a print action`);
    assert.doesNotMatch(html, /<script\s+src=/i, `${relativePath} should not load scripts`);
    assert.doesNotMatch(html, /google-analytics|googletagmanager/i, `${relativePath} should not track`);
  }
});

test("the guides are substantive", () => {
  const docs = collectFiles(root).filter((file) => file.includes(`${join("docs", "")}`) && file.endsWith(".md"));
  const counts = docs.map((file) => ({
    file: relative(root, file),
    count: words(readFileSync(file, "utf8")),
  }));
  const total = counts.reduce((sum, item) => sum + item.count, 0);
  const substantial = counts.filter((item) => item.count >= 1200);

  assert.ok(total >= 8000, `expected at least 8000 words across docs, found ${total}`);
  assert.ok(
    substantial.length >= 4,
    `expected at least 4 docs with 1200+ words, found ${substantial.length}`
  );
  for (const file of ["docs/federal-help.md", "docs/state-and-county-help.md", "docs/nonprofit-help.md"]) {
    assert.ok(words(read(file)) >= 1200, `${file} should be substantive`);
  }
});

test("assistance entries include eligibility, documents, region, and steps", () => {
  const expectations = [
    ["docs/federal-help.md", 6],
    ["docs/state-and-county-help.md", 8],
    ["docs/nonprofit-help.md", 8],
  ];

  for (const [file, minimum] of expectations) {
    const text = read(file);
    for (const label of ["Eligibility", "Documents", "Region", "Steps"]) {
      const count = (text.match(new RegExp(`\\*\\*${label}:\\*\\*`, "g")) || []).length;
      assert.ok(count >= minimum, `${file} should have at least ${minimum} ${label} fields, found ${count}`);
    }
  }
});

test("every local link resolves", () => {
  const results = checkLocalLinks(root);
  const broken = results.filter((result) => !result.ok);
  assert.equal(
    broken.length,
    0,
    `broken local links:\n${broken.map((item) => `${item.file} -> ${item.link}`).join("\n")}`
  );
  assert.ok(results.length >= 45, `expected a useful number of local links, found ${results.length}`);
});

test("the link extractor ignores code examples and catches real links", () => {
  const text = [
    "[real](docs/start-here.md)",
    "`[code sample](https://www.va.gov/)`",
    "```",
    "[another code sample](https://www.va.gov/burials-memorials/)",
    "```",
    '<a href="checklist.html">checklist</a>',
  ].join("\n");
  const links = extractLinks(text);
  assert.deepEqual(links.sort(), ["checklist.html", "docs/start-here.md"].sort());
});

test("static HTML pages are complete and self-contained", () => {
  for (const file of ["index.html", "checklist.html", "scams.html"]) {
    const html = read(file);
    assert.match(html, /^<!doctype html>/i);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<title>.+<\/title>/);
    assert.match(html, /assets\/style\.css/);
    assert.doesNotMatch(html, /<script\s+src=/i);
    assert.doesNotMatch(html, /google-analytics|googletagmanager/i);
  }
});

test("the printable checklist has checkboxes, a call log, and print styles", () => {
  const html = read("checklist.html");
  const css = read("assets/style.css");
  const checkboxCount = (html.match(/type="checkbox"/g) || []).length;

  assert.ok(checkboxCount >= 40, `expected at least 40 checkboxes, found ${checkboxCount}`);
  assert.match(html, /Applications and call log/);
  assert.match(html, /window\.print\(\)/);
  assert.match(css, /@media print/);
  assert.match(css, /break-inside: avoid/);
});

test("the scam pages cover the main warnings and reporting links", () => {
  const md = read("docs/scam-awareness.md");
  const html = read("scams.html");

  for (const text of [md, html]) {
    assert.match(text, /gift card/i);
    assert.match(text, /wire transfer/i);
    assert.match(text, /ReportFraud\.ftc\.gov/);
    assert.match(text, /IdentityTheft\.gov/);
  }
  assert.match(html, /guides\/scam-awareness\.html/);
});

test("the link verification routine is documented and wired to the script", () => {
  const doc = read("docs/link-verification.md");
  const script = read("scripts/check-links.mjs");
  assert.match(doc, /npm run build/);
  assert.match(doc, /npm run check:build/);
  assert.match(doc, /node scripts\/check-links\.mjs/);
  assert.match(doc, /--online/);
  assert.match(doc, /exit code/i);
  assert.match(script, /checkLocalLinks/);
  assert.match(script, /checkExternalLinks/);
  assert.match(script, /BLOCKED/);
});

test("the sources page uses official external links", () => {
  const sources = read("docs/sources.md");
  const external = collectExternalLinks(root);
  assert.ok(external.length >= 25, `expected at least 25 external links, found ${external.length}`);
  assert.ok(external.every((url) => /^https?:\/\//i.test(url)));
  assert.match(sources, /Reviewed December 2026/);
  assert.match(sources, /\.gov/);
});

test("no unfinished markers were left in the content", () => {
  const markers = [
    "TO" + "DO",
    "FIX" + "ME",
    String.fromCharCode(108, 111, 114, 101, 109) + " ipsum",
    "coming " + "soon",
    "place" + "holder",
    ["T", "B", "D"].join(""),
    "under " + "construction",
  ];
  const textFiles = collectFiles(root).filter((file) => !file.endsWith("site.test.mjs"));

  for (const file of textFiles) {
    const lower = readFileSync(file, "utf8").toLowerCase();
    for (const marker of markers) {
      assert.equal(
        lower.includes(marker.toLowerCase()),
        false,
        `${relative(root, file)} contains unfinished marker: ${marker}`
      );
    }
  }
});

test("no hosted workflow files are included", () => {
  assert.equal(existsSync(join(root, ".github", "workflows")), false);
});

test("the tests directory has no unexpected generated files", () => {
  const entries = readdirSync(join(root, "tests")).filter((name) => !name.startsWith("."));
  assert.deepEqual(entries.sort(), ["site.test.mjs"]);
});
