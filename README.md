# Free Funeral & Burial Assistance Directory

A free, plain-English directory for grieving families facing unexpected funeral, burial, or cremation costs. It gathers federal, state and county, and nonprofit help in one calm place. Every assistance entry tells you who qualifies, what documents to bring, where the program applies, and how to apply.

**Start here:** [Read the first-day guide](guides/start-here.html) · [Print the checklist](checklist.html) · [Check for scams](scams.html) · [See the sources](guides/sources.html)

Built and published by **Asdale Dynamics, LLC**. Released under the MIT License. General education, not legal or financial advice.

## Why this exists

A family can be quoted several thousand dollars for a funeral while they are still in shock. The help that exists is scattered across Social Security, the VA, FEMA, state Medicaid offices, county public administrators, township trustees, and local charities. This directory puts the pieces together, in the order a family actually needs them.

You can read it in a browser, print the checklist, or copy the Markdown into an email for a friend who is helping. The site has no account, paywall, ads, analytics, or tracking scripts.

## What is inside

| Read online | What it covers | Source |
| --- | --- | --- |
| [Home page](index.html) | The quick-start page and directory | — |
| [Start here](guides/start-here.html) | A calm first day: prices, decisions, papers, and phone scripts | [Markdown](docs/start-here.md) |
| [Federal help](guides/federal-help.html) | Social Security, VA burial and survivor benefits, and FEMA | [Markdown](docs/federal-help.md) |
| [State and county help](guides/state-and-county-help.html) | Indigent burial programs with real state and county examples | [Markdown](docs/state-and-county-help.md) |
| [Nonprofit help](guides/nonprofit-help.html) | 211, Community Action, faith groups, veterans groups, and local aid | [Markdown](docs/nonprofit-help.md) |
| [Documents guide](guides/documents-checklist.html) | The document checklist in readable guide form | [Markdown](docs/documents-checklist.md) |
| [Printable checklist](checklist.html) | A paper checklist with checkboxes and a call log | — |
| [Scam awareness](scams.html) | Scams that target grieving families, and how to report them | [Guide](guides/scam-awareness.html) |
| [Link verification](guides/link-verification.html) | The link-checking routine and maintenance instructions | [Markdown](docs/link-verification.md) |
| [Sources](guides/sources.html) | Official sources, review dates, and source-selection notes | [Markdown](docs/sources.md) |

The generated HTML guides live in `guides/`. Their Markdown source lives in `docs/`. The home page, printable checklist, and scam page are hand-written HTML.

## Who this is for

- Families arranging a funeral for the first time.
- Older adults on fixed incomes and caregivers helping them.
- Veterans' survivors who may qualify for VA burial help.
- People who were told "there is no help" when there is a county program or a nonprofit they have not tried.
- Librarians, faith leaders, funeral home staff, and social workers who want a printable referral page.

## Quick start

The project has no runtime dependencies. You need Node.js 20 or newer for the build, tests, and link checker, and Python 3 for the optional local web server. Everything works offline except the deliberate `--online` link check.

### Read it in a browser

From this folder, start a local static server:

```bash
cd free-funeral-and-burial-assistance-directory
python3 -m http.server 8080
```

Then open `http://localhost:8080/` in your browser. The home page links to every HTML guide, the printable checklist, and the scam page.

You can also open `index.html` directly in a browser. The HTML pages and relative links work from the file system.

### Print the checklist

Open [checklist.html](checklist.html) and choose Print. The print styles hide the navigation and keep the checkboxes and call log on letter-size paper. The [documents guide](guides/documents-checklist.html) is available if you want to read or copy the list first.

### Rebuild the static guides

The Markdown files in `docs/` are the source of truth for the guide pages. After editing a guide, regenerate the HTML:

```bash
npm run build
```

Confirm that the committed guide pages match the Markdown source:

```bash
npm run check:build
```

The build writes eight pages to `guides/`. It uses only Node.js built-ins and does not fetch anything from the network. Commit the regenerated pages with the Markdown change so the static site stays current.

### Run the automated tests

```bash
npm test
```

The tests run offline with Node's built-in test runner. They check the required files, generated guide freshness, the license line, the README commands, word count, the assistance-entry fields, the printable checklist, the absence of unfinished markers, and every local link.

To check local links without running the full test suite:

```bash
npm run check:links
```

### Check the official external links

```bash
node scripts/check-links.mjs --online
```

You can also use the npm shortcut:

```bash
npm run check:links:online
```

This makes network requests to the official agency pages. Some government sites block automated requests; those show as `BLOCKED` rather than broken. Open those links in a browser to confirm them. The command exits with a failure code if a local link is broken or if an external page returns a clear error.

### Read the maintenance routine

See [docs/link-verification.md](docs/link-verification.md) for the monthly check, how to update a broken link, how to rebuild the guides, and how to add a new source.

## How each assistance entry is organized

Every program entry uses the same fields:

- **Eligibility:** who the program is for.
- **Documents:** what to bring, send, or keep.
- **Region:** federal, state, county, or local.
- **Steps:** how to apply and what to ask.
- **Official link:** the agency page.

The directory is written in plain English. It does not promise that a program will pay, and it does not give legal or financial advice. It tells you what exists and how to ask.

## Accuracy and sources

The official links were reviewed in December 2026. The [sources page](guides/sources.html) lists each agency and the date it was checked. Program rules, phone numbers, fees, and deadlines change. Always confirm with the agency handling your case.

The FEMA COVID-19 Funeral Assistance program is closed to new applications. The directory says so clearly and explains that FEMA may still help with deaths connected to certain declared disasters.

## Printing, accessibility, and sharing

- The pages use semantic HTML, a skip link, visible focus styles, and relative links.
- The print styles remove navigation and expand link addresses so a printed page remains useful.
- The printable checklist works without JavaScript. The Print buttons use the browser's built-in print dialog.
- The whole folder can be copied to a USB drive, shared on a local network, or printed for a church, library, or funeral home lobby.
- The MIT License allows reuse and adaptation with attribution to Asdale Dynamics, LLC.

## Safety and privacy

- No secrets, API keys, or personal data are stored in this project.
- The site has no analytics, tracking scripts, or external fonts.
- The link checker sends only a standard request to public agency pages.
- Do not add a grieving family's personal information to a public copy of this directory.

## Project layout

```text
.
├── assets/style.css          Shared styles and print rules
├── docs/                     Markdown source for the guides
├── guides/                   Generated static HTML guides
├── scripts/build-site.mjs    Markdown-to-HTML guide builder
├── scripts/check-links.mjs   Offline and online link checker
├── tests/site.test.mjs       Offline content and structure tests
├── index.html                Home page
├── checklist.html            Printable checklist
├── scams.html                Scam-awareness page
├── LICENSE                   MIT License
└── STATUS.md                 Build and verification record
```

## License and credit

MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

This directory is a free resource from **Asdale Dynamics, LLC**, an Indiana company focused on beginner-friendly AI education, practical guides, and small tools that help people get through real life.

## Disclaimer

This project is general education. It is not legal, financial, medical, or tax advice. Eligibility rules and program details change. Confirm everything with the agency handling your case, and consult a qualified professional for advice about an estate, a contract, or a complex financial situation.
