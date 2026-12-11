# Link Verification Routine

A directory for grieving families is only useful if the links work. Government pages move. Programs close. A phone number gets reassigned. This project includes a small link-checking routine that runs with Node.js and has no third-party dependencies. It checks every local link first, then can check the official external sites when you ask it to.

This page is general education, not legal or financial advice. It is a maintenance routine for the directory, not a substitute for confirming a program with the agency.

## What the routine checks

The script reads every Markdown and HTML file in the project and extracts links. It checks:

- every relative link to another file in this project;
- every link to an image, stylesheet, or script file in this project;
- every external web address when the online mode is turned on.

It ignores email links, telephone links, and page anchors that point within the same page.

## Rebuild the static guides

The Markdown files in `docs/` are the source for the HTML guide pages in `guides/`. After changing a guide, rebuild the site:

```bash
npm run build
```

Then confirm that the committed HTML matches the Markdown:

```bash
npm run check:build
```

The build uses only Node.js built-ins. It does not fetch anything from the network. If the check reports stale pages, run `npm run build` and include the regenerated `guides/*.html` files with your change.

## Run the local check

From the project folder, run:

```bash
node scripts/check-links.mjs
```

This works offline. It confirms that every local link points to a file that exists. It does not open a browser and it does not need an internet connection.

You can also run it through npm:

```bash
npm run check:links
```

## Run the online check

To check the official external websites too, run:

```bash
node scripts/check-links.mjs --online
```

The online check makes a request to each unique external address with a short timeout. It reports:

- **OK** for a successful response;
- **BLOCKED** when a site refuses automated requests but is likely reachable in a browser;
- **BROKEN** for a missing page or a server error that needs attention.

Some official sites block automated requests. A BLOCKED result is a prompt to open the link in a browser, not proof that the page is gone. A BROKEN result should be researched and fixed.

You can run the same check through npm:

```bash
npm run check:links:online
```

## Exit codes

- `0`: all links that were checked are fine.
- `1`: at least one local link is broken, or at least one external link is broken in online mode.

An exit code of 1 is useful in automation, but this project does not include any hosted workflow. Run the check yourself before you publish or share a new version.

## The monthly routine

Once a month, or before you share the directory with a new group:

1. Open a terminal in the project folder.
2. Run `npm run build` to regenerate the HTML guides from the Markdown source.
3. Run `npm test` to confirm the content, generated guides, and local links.
4. Run `node scripts/check-links.mjs --online` to check the official sites.
5. Open any BLOCKED links in a browser and confirm the page still exists.
6. Open any BROKEN links, find the current official page, and update the link in every file where it appears.
7. Run `npm run build` again, then `npm test`, and confirm both pass.
8. Commit the Markdown change and the regenerated guide pages with a short message such as `Update VA burial link`.

## What to do when a link breaks

Start with the agency, not a search engine. If a VA page moved, go to [va.gov](https://www.va.gov/) and search for the program name. If a state page moved, go to the state's official website and search for "burial assistance" or "indigent burial." If a county page moved, search the county's official domain.

When you find the new page, check three things:

1. It is on an official domain, such as `.gov`, a state `.us` site, or the organization's own domain.
2. The program described is the same one, not a news article or a third-party summary.
3. The eligibility, documents, and steps still match what this directory says.

Update the link and the text if the program changed. Do not leave an old amount or deadline in place just because the link works.

## How to add a source

Use this pattern in the Markdown files:

```markdown
Official page: [VA burial allowance](https://www.va.gov/burials-memorials/veterans-burial-allowance/)
```

Then add the source to the [sources page](sources.md) with:

- the organization name;
- what the source supports;
- the official link;
- the month and year you reviewed it.

Prefer primary sources. A county page is better than a blog post. A state Medicaid page is better than a news story. If you must use a secondary source, say so and link to the primary source as well.

## What not to add

Do not add:

- a link that requires a login to view basic information;
- a phone number that is not published by the agency;
- a PDF that is not on an official domain unless it is the only source;
- personal information about a family or a funeral home;
- an affiliate link, referral code, or tracking parameter;
- a shortened link that hides the destination.

## A note about phone numbers

Phone numbers change more often than web pages. When you update a program, call the number or check the agency's contact page. If the number is wrong, update it in every file. Do not add a number you found only in a search result snippet.

## A note about PDFs

Many state and county programs publish forms as PDFs. A PDF can be moved or replaced. If the PDF is the official application, link to the page that hosts it when possible, and mention the form number in the text. That way, if the PDF link changes, a reader can still search for the form.

## How the test suite helps

The test suite runs the local link check as part of `npm test`. It also checks that:

- the required pages exist;
- the generated HTML guides match the Markdown source;
- the printable checklist has the expected sections;
- the directory has enough substantive content;
- the license and credit lines are present;
- no unfinished markers were left in the content.

The test suite does not check external links, because tests must pass without an internet connection. That is why the online check is a separate command.

## A simple maintenance log

Keep a short note at the bottom of the [sources page](sources.md) when you review the directory. For example:

> Reviewed December 2026. Confirmed FEMA COVID-19 program closure, VA Form 21P-530EZ, and Social Security lump-sum payment page.

This helps the next person know when the information was last checked.

---

This page is general education, not legal or financial advice. Confirm program details with the agency handling your case.
