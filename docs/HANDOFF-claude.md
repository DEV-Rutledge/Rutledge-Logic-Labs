# Handoff for the Claude engineering team

Date: 2026-12-29
Repo: DEV-Rutledge/Rutledge-Logic-Labs (labs.rutledgelogic.com)
Branch: `cursor/indiana-vendor-guide-359a`
PR: draft, against `main`: https://github.com/DEV-Rutledge/Rutledge-Logic-Labs/pull/13
Do not merge until Ryan approves.

## What was built

1. **Indiana vendor guide** at `/indiana-vendor-guide`, from Farm Vendors `vendor-guide.md`. Section anchors are unchanged (`getting-started`, `home-based-vendor`, `homestead-vendor`, `compare`, `produce-only`, `eggs`, `poultry-and-rabbit`, `meat-and-hogs`, `deli-and-prepared-foods`, `dairy`, `retail-and-temporary-permits`, `labels`, `label-home-based`, `label-homestead`, `label-meat-poultry`, `label-rabbit`, `label-baskets`, `sales-tax`, `year-round`, `winter-home-vending`, `gift-baskets`, `hog-season`, `open-questions`, `sources`). Official source links, each rule's `Last checked: 2026-12-28`, and the conflict flags are kept. A visible note says: "This is general information, not legal advice; confirm with your county health department."
2. **FAQ page** at `/indiana-vendor-faq` with 25 FAQs. Each item keeps its source, last-checked date, and a link to the matching guide anchor. FAQPage JSON-LD is on the page.
3. **"Do I qualify?" checker** on the front page. Inputs and branching follow `checker-spec.md`. The decision table is data plus a pure function in `src/services/checker/`. Unit tests cover all 19 primary outcomes plus the sales-tax add-on. Results work with no email.
4. **Consented lead capture** in Neon Postgres. Fields: email, optional county, optional vendor type, checker outcome, consent status, consent wording version, consent timestamp, unsubscribe token. The opt-in box starts unchecked. Nothing is stored without it. Server-side validation, a simple rate limit, a honeypot, and no PII in logs. The checker emails no one. `/unsubscribe?token=...` marks the lead unsubscribed in one click.
5. **Privacy page** at `/privacy`, linked from the consent text and the footer. Contact is `ryan@rutledgelogic.com`.

## Specs and inputs

- Farm Vendors content was requested from box path `/workspace/farm-vendors/`. That folder was not in this workspace. The same files were attached to the task and copied into `content/vendor/`:
  - `vendor-guide.md`
  - `vendor-faq.md`
  - `checker-spec.md`
  - `indiana-vendor-rules-brief.md` (the brief named in the task)
- Honor Stand and Market Day URLs live in `src/lib/free-tools.ts`:
  - https://honorstand.rutledgelogic.com
  - https://marketday.rutledgelogic.com
- Matching Tool Finder entries from `content/tools/*.json` are linked on result cards when the spec would show Honor Stand or Market Day.

## Decisions and why

- Guide and FAQ copy is Farm Vendors' wording. Only rendering and link targets changed.
- Checker citations and last-checked dates live in `src/services/checker/data.ts` so one date updates the checker.
- `DATABASE_URL` is optional. Missing it must not fail the build. The form then says email updates are not available yet.
- Lead capture uses `@neondatabase/serverless` and `migrations/001_vendor_leads.sql`. The app does not create the table.
- The user asked to store the checker outcome with the lead. The checker spec also said not to save the result category. This build stores outcome names only (for example `PRODUCE_ONLY,TAX_EXEMPT`), not the raw answers.
- `content/jobs.json` still marks Honor Stand as not live for Tool Finder. The checker uses the Free Products URLs supplied for this task.
- Privacy contact is `ryan@rutledgelogic.com`.
- Free Products branding stays on Labs. The footer still points to Rutledge Logic for client work, as the existing catalog does.

## Open issues

- Neon is not connected. Ryan creates the free-tier project, runs the migration, and sets `DATABASE_URL` in Vercel. Do not create databases or change Vercel, Neon, or DNS from this PR.
- `/privacy` must stay linked before the form is treated as launch-ready.
- Ryan must approve before anything goes live (checker spec release gate).

## Next steps

1. Ryan reviews the draft PR, the guide, the FAQs, the checker, and `/privacy`.
2. Ryan creates Neon, runs `migrations/001_vendor_leads.sql`, sets `DATABASE_URL` in Vercel, and redeploys.
3. After Neon is live, confirm a consented save, a no-consent reject, and one-click unsubscribe.
4. Do not merge until Ryan says so.

## How Ryan exports or deletes a lead

See `docs/vendor-leads.md`.

2026-12-29: Privacy contact is now `ryan@rutledgelogic.com`; the `/privacy` Draft label is unchanged.
2026-12-29: `/privacy` Draft label and draft wording removed; contact remains `ryan@rutledgelogic.com`.
2026-12-29: Home is the free-tools catalog again, with one Tool Finder card and no checker. `/tools` is the niche hub: Do I qualify? at the top, Tool Finder below. Checker outcomes map to Tool Finder segments in `src/lib/checker-segments.ts`. Honor Stand is featured there from `src/lib/free-tools.ts` and `content/jobs.json`. Guide and `/tools` titles and H1s target “how to become a home vendor in Indiana.” Privacy files were not changed.

## Indiana label maker (2026-12-30)

Draft PR against `main`. Adds a free browser tool at `/indiana-label-maker` for Indiana home-based vendor labels (IC 16-42-5.3) and homestead / small farm labels (IC 16-42-5.4). The page is linked from `/tools` next to the guide and FAQ links, from the guide Labels section, and from the FAQ “What statement goes on my food label?”. It is on the sitemap.

The statute home-based statement is the default. IDOH handbook wording (Summer 2025) is a selectable alternative. A screen-only note tells the vendor to confirm with the county health department or IDOH. The required statement stays at 10-point type or larger. Label details stay in React state only: no account, no server save, no local storage. The optional email form is left off because draft PR #18 (consent text) is still open; this change does not edit `src/lib/vendor.ts` or consent code. `/privacy` now says the label maker stores nothing.

Print uses the browser dialog, including Save as PDF. No PDF library and no new server route.

Do not merge, push to main, or deploy without Ryan's yes.
