# STATUS

## What was built

A complete, static freebie directory for grieving families who need help with funeral, burial, and cremation costs. The project includes:

- A warm, plain-English home page at `index.html`.
- A printable document checklist at `checklist.html` with 69 checkboxes, a call log, and print styles.
- A scam-awareness page at `scams.html` and a longer Markdown version at `docs/scam-awareness.md`.
- Seven substantive Markdown guides covering a calm first day, federal benefits, state and county indigent burial programs, nonprofit help, the printable checklist, scam awareness, and link verification.
- Eight static HTML guide pages in `guides/`, generated from the Markdown source by `scripts/build-site.mjs`.
- A sources page with 38 official links and review dates.
- A working link checker at `scripts/check-links.mjs` that checks local links offline and official external links with `--online`.
- An offline test suite at `tests/site.test.mjs` using Node's built-in test runner.
- An MIT license, README with usage and build commands, and no analytics, tracking, secrets, or personal data.
- No hosted workflow files.

## How to run it

Open the static site:

```bash
cd free-funeral-and-burial-assistance-directory
python3 -m http.server 8080
```

Then open `http://localhost:8080/` in a browser. You can also open `index.html`, `checklist.html`, or `scams.html` directly.

Rebuild the generated HTML guides after editing Markdown:

```bash
npm run build
npm run check:build
```

Run the automated tests:

```bash
npm test
```

Check local links only:

```bash
node scripts/check-links.mjs
```

Check local and official external links:

```bash
node scripts/check-links.mjs --online
```

## Verification results

- `npm test`: 17 tests passing, 0 failing, 0 skipped.
- `npm run check:build`: all 8 generated guide pages are current.
- Local link check: 167 local links across 22 content files, 0 broken.
- Printable checklist: 69 checkbox inputs, a call-log table, and dedicated `@media print` styles.
- Content length: about 12,945 words across the Markdown guides, with six guides over 1,200 words.
- Source count: 38 unique external official links, reviewed in December 2026.
- External link check: 36 OK, 2 `BLOCKED`, 0 broken. The two blocked links are the Miami-Dade County and Napa County pages, which return HTTP 403 to automated requests; both were confirmed through their official search results and page content during review.
- No `.github/workflows` directory, no external scripts, no analytics, and no secrets.

## Known gaps

- The state and county section is a set of real examples, not an exhaustive directory of every U.S. county. Families outside the listed areas are given a script and search steps to find their local program.
- Program amounts, fees, and deadlines change. The guide tells readers to confirm with the agency, and the sources page records the review date.
- Some official sites block automated link checks. Those results are marked `BLOCKED` and need a manual browser check, as explained in `docs/link-verification.md`.
- The external link check requires a network connection; the automated tests intentionally run offline.
- The directory is in English only.
- It is general education, not legal or financial advice, and it does not prepare legal documents or negotiate with funeral homes.
- There is no hosted deployment or scheduled link-checking service. The maintenance routine is manual and local by design.

## Final notes

The site is local-first and can be printed, copied into an email, or shared as a folder. The generated HTML guides make the Markdown source easier to read on a phone or in a browser. The MIT License allows reuse with attribution to Asdale Dynamics, LLC. The project was built to be finished and maintainable, not to collect data or sell anything.
