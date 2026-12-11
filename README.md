# Free Funeral & Burial Assistance Directory

A free, plain-English directory for grieving families facing unexpected funeral, burial, or cremation costs. It gathers federal, state and county, and nonprofit help in one calm place. Every assistance entry tells you who qualifies, what documents to bring, where the program applies, and how to apply.

Built and published by **Asdale Dynamics, LLC**. Released under the MIT License. General education, not legal or financial advice.

## Why this exists

A family can be quoted several thousand dollars for a funeral while they are still in shock. The help that exists is scattered across Social Security, the VA, FEMA, state Medicaid offices, county public administrators, township trustees, and local charities. This directory puts the pieces together, in the order a family actually needs them.

You can read it in a browser, print the checklist, or copy the Markdown into an email for a friend who is helping.

## What is inside

| File or page | What it covers |
| --- | --- |
| [index.html](index.html) | The static home page and quick-start guide |
| [docs/start-here.md](docs/start-here.md) | A calm first day: prices, decisions, papers, and phone scripts |
| [docs/federal-help.md](docs/federal-help.md) | Social Security, VA burial and survivor benefits, and FEMA |
| [docs/state-and-county-help.md](docs/state-and-county-help.md) | Indigent burial programs with real state and county examples |
| [docs/nonprofit-help.md](docs/nonprofit-help.md) | 211, Community Action, faith groups, veterans groups, and local aid |
| [docs/documents-checklist.md](docs/documents-checklist.md) | The Markdown version of the document checklist |
| [checklist.html](checklist.html) | A printable checklist with checkboxes and a call log |
| [docs/scam-awareness.md](docs/scam-awareness.md) | Scams that target grieving families, and how to report them |
| [scams.html](scams.html) | The static scam-awareness page |
| [docs/link-verification.md](docs/link-verification.md) | The link-checking routine and maintenance instructions |
| [docs/sources.md](docs/sources.md) | Official sources, review dates, and source-selection notes |
| [scripts/check-links.mjs](scripts/check-links.mjs) | The offline and online link checker |
| [tests/site.test.mjs](tests/site.test.mjs) | Automated content, structure, and local-link tests |

## Who this is for

- Families arranging a funeral for the first time.
- Older adults on fixed incomes and caregivers helping them.
- Veterans' survivors who may qualify for VA burial help.
- People who were told "there is no help" when there is a county program or a nonprofit they have not tried.
- Librarians, faith leaders, funeral home staff, and social workers who want a printable referral page.

## Usage

The project has no runtime dependencies. You need Node.js 20 or newer for the tests and the link checker, and Python 3 for the optional local web server. Everything works offline.

### 1. Open the directory in a browser

From this folder, start a local static server:

```bash
cd free-funeral-and-burial-assistance-directory
python3 -m http.server 8080
```

Then open `http://localhost:8080/` in your browser. The home page links to the printable checklist, the scam page, and every Markdown guide.

If you prefer not to start a server, you can open `index.html` directly in a browser. The HTML pages and relative links work from the file system.

### 2. Print the checklist

Open `checklist.html` in a browser and choose Print. The print styles hide the navigation and keep the checkboxes and call log on letter-size paper. The Markdown checklist at [docs/documents-checklist.md](docs/documents-checklist.md) is available if you want to copy the list into another document.

### 3. Run the automated tests

```bash
npm test
```

The tests run offline with Node's built-in test runner. They check the required files, the license line, the README usage section, word count, the assistance-entry fields, the printable checklist, the absence of unfinished markers, and every local link.

To check local links without running the full test suite:

```bash
npm run check:links
```

### 4. Check the official external links

```bash
node scripts/check-links.mjs --online
```

You can also use the npm shortcut:

```bash
npm run check:links:online
```

This makes network requests to the official agency pages. Some government sites block automated requests; those show as `BLOCKED` rather than broken. Open those links in a browser to confirm them. The command exits with a failure code if a local link is broken or if an external page returns a clear error.

### 5. Read the maintenance routine

See [docs/link-verification.md](docs/link-verification.md) for the monthly check, how to update a broken link, and how to add a new source.

## How each assistance entry is organized

Every program entry uses the same fields:

- **Eligibility:** who the program is for.
- **Documents:** what to bring, send, or keep.
- **Region:** federal, state, county, or local.
- **Steps:** how to apply and what to ask.
- **Official link:** the agency page.

The directory is written in plain English. It does not promise that a program will pay, and it does not give legal or financial advice. It tells you what exists and how to ask.

## Accuracy and sources

The official links were reviewed in December 2026. The [sources page](docs/sources.md) lists each agency and the date it was checked. Program rules, phone numbers, fees, and deadlines change. Always confirm with the agency handling your case.

The FEMA COVID-19 Funeral Assistance program is closed to new applications. The directory says so clearly and explains that FEMA may still help with deaths connected to certain declared disasters.

## Safety and privacy

- No secrets, API keys, or personal data are stored in this project.
- The site has no analytics, tracking scripts, or external fonts.
- The link checker sends only a standard request to public agency pages.
- Do not add a grieving family's personal information to a public copy of this directory.

## License and credit

MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC.

This directory is a free resource from **Asdale Dynamics, LLC**, an Indiana company focused on beginner-friendly AI education, practical guides, and small tools that help people get through real life.

## Disclaimer

This project is general education. It is not legal, financial, medical, or tax advice. Eligibility rules and program details change. Confirm everything with the agency handling your case, and consult a qualified professional for advice about an estate, a contract, or a complex financial situation.
