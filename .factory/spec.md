# Spec: Rutledge Logic Labs catalog site
status: approved
approved_by: Itz, 2026-12-19 (Phase 1 only; Phase 2 email gets its own plan; leans accepted for open questions 3 to 5)
repo: DEV-Rutledge/Rutledge-Logic-Labs (public)
decisions: D-071, D-072, D-073, D-074, D-075, D-076 (plus D-066 brand)

> This repo is public, so this file is too. Keep prospect, client and pricing details out of it.

## Phasing (decided by Itz, 2026-12-19)
- **Phase 1, build now:** the catalog with discovery, cards, product pages, Top 3, filters, Download and View source. No email signup, no data collected, no cookies.
- **Phase 2, later:** email signup, confirm and unsubscribe pages, and `/privacy`. It starts once Itz has picked a provider. Everything marked **(Phase 2)** below waits until then.
- Phase 1 still shows a quiet "Follow along" link to GitHub and Rutledge Logic's social accounts, so visitors have a way to come back.

## User stories
- As a **builder or tinkerer**, I want to see every free tool Ryan has built, with a screenshot and one honest line about what it does,
  so that I can decide in under a minute whether to try it.
- As a **visitor who likes a tool**, I want a Download button and a View source button on the listing,
  so that I can run it myself without signing up for anything.
- **(Phase 2)** As a **visitor who wants more**, I want a way to hear about new tools by email, with a clear yes and an easy way out,
  so that I don't have to keep checking back.
- As **Ryan**, I want a product to show up in the catalog just because its repo is public, tagged and has a manifest,
  so that listing a new tool is a repo setting and a JSON file, not a site deploy.
- As **Ryan**, I want the page to point serious users to Rutledge Logic paid work in one soft line,
  so that free tools build trust without a hard sell.

## How it works
```
Public repo (topic rutledge-free + rutledge.json + a Release)
        │  GitHub REST API, read-only token, refreshed hourly
        ▼
labs.rutledgelogic.com (Next.js on Vercel, cached server-side)
        │  catalog grid → product page
        ├── Download  → GitHub Release asset
        ├── View source → repo
        └── Email signup → email provider (double opt-in)   [Phase 2]
```

### Discovery (src/integrations/github.ts + src/services/catalog.ts)
1. Search GitHub for public repos owned by **DEV-Rutledge** with topic `rutledge-free`.
   Only the DEV-Rutledge owner counts. Anyone can add a topic to their own repo, so the owner filter is what keeps strangers out.
2. Skip repos that are archived, forks or private.
3. For each, fetch `rutledge.json` from the default branch and validate it with zod.
4. Fetch the latest Release, and match `download` to a release asset by exact name.
5. Cache the result and refresh it every hour (Next.js revalidate = 3600). If GitHub fails or is rate-limited, keep serving the last good copy.
   The page never goes blank because of an upstream error.

### `rutledge.json` manifest (v1)
| field | type | rule |
|---|---|---|
| `name` | string | 1 to 60 characters |
| `type` | enum | `app`, `workflow`, `widget`, `template`, `plugin` |
| `pitch` | string | 1 to 160 characters, plain text (never rendered as HTML) |
| `screenshot` | string | path inside the same repo, `.png`, `.jpg` or `.webp`, under 1 MB |
| `download` | string or null | exact Release asset name, or `null` for source-only tools |
| `app_url` | string or null | optional, `https://` on rutledgelogic.com or a subdomain; adds an **Open app** button before Download (added 2026-12-20) |
| `tags` | string[] | 0 to 5 items, lowercase, 1 to 24 characters each |

Unknown fields are ignored. A repo with an invalid or missing manifest is left out of the catalog and logged, so one bad repo can't break the others.
`screenshot` is optional (decided). A neutral prism placeholder shows when it's missing.

### Pages
- **`/`** : header and short intro in Ryan's first-person voice, a **Top 3 all time** row (see Ordering), filter chips by `type`, a grid of product cards, the email signup (Phase 2), a footer with the "want this set up for your business?" line.
- **`/p/<repo>`** : one product. Screenshot, name, pitch, tags, Download and View source buttons, real GitHub numbers (see below), the README link, and the soft Rutledge Logic line.
- **(Phase 2) `/unsubscribe`** and **`/confirm`** : landing pages for the email links.
- **(Phase 2) `/privacy`** : what the signup collects and how to be removed (D-074, standards/security.md).
- **404 and empty state**: with no products yet, `/` shows an honest "The first tools are on the way" message and the Follow along links (the signup in Phase 2), not an empty grid.

### Product card and buttons
- Card: screenshot, name, `type` badge, pitch, tags, **Download** (primary) and **View source** (secondary).
- Download: link to the Release asset's `browser_download_url`. If `download` is `null` or the asset isn't on the latest Release, the Download button is hidden and **View source** is the only button. It is never a broken link.
- Both buttons open GitHub URLs only. The site never proxies or hosts the file.
- Soft line: "Want this set up for your business? I build these for local shops and farms. Talk to Ryan" linking to rutledgelogic.com. No prices, no urgency.
- Stars and download counts come straight from GitHub and show only when above zero. Nothing is invented or rounded up.

### Ordering
1. **Top 3 all time** sits above everything: the three products with the most total Release downloads, ties broken by stars. Products with zero downloads don't qualify, and the row is hidden until at least four products are listed.
2. Everything below is the full grid, **newest Release first**. A product in the Top 3 also appears in the grid.

### (Phase 2) Email signup (src/integrations/email.ts, provider TBD, see Open question 1)
- Field: **email only** (D-074). One checkbox, unchecked by default: "Email me when Ryan ships a new free tool. About once a month at most, and one click to stop."
- **Double opt-in:** submit sends a confirmation email, and the address joins the list only after the link is clicked.
- Every email carries a one-click unsubscribe link, and `/unsubscribe` removes the address immediately with no login.
- **Export and delete on request:** documented on `/privacy` with a reply address (Ryan answers by hand).
- Validate input with zod at the boundary. Add a hidden honeypot field and a per-IP rate limit on the signup route.
- The site stores no list of its own: the provider holds the addresses and the provider API key lives only in Vercel env vars.
- The adapter is provider-agnostic, so switching providers touches one file.

### Look and copy
- Rutledge Prism, **light by default** (off-white #F4F2F7 surface, charcoal text, deep purple buttons and links), with a charcoal hero band and the iridescent gradient on thin rules only (standards/brand.md).
- Space Grotesk, self-hosted, no Google Fonts CDN. shadcn/ui, 14px card radius, tap targets at least 44px.
- Phone-first at 390px, no sideways scroll at 360 or 390px, and a clean tablet and desktop layout at 1280px.
- Voice (D-075): the same honest first-person Ryan. Naming AI openly is fine here because the audience is builders. Still no buzzwords, no fake urgency, no fake stats or testimonials.

## Acceptance criteria
1. WHEN a public DEV-Rutledge repo has the `rutledge-free` topic and a valid `rutledge.json` THEN it appears on `/` within one hour with the name, type badge, pitch and screenshot from the manifest.
2. WHEN a repo is missing the topic, is private, archived or a fork, or isn't owned by DEV-Rutledge THEN it does not appear.
3. WHEN a repo's manifest is missing or fails validation THEN that repo is left out, the other products still render, and the failure is logged without exposing a stack trace to visitors.
4. WHEN GitHub is down or rate-limited THEN `/` still renders the last good catalog.
5. WHEN a manifest `pitch` or `name` contains HTML or script THEN it is shown as plain text and nothing executes.
6. WHEN a product has a `download` asset on its latest Release THEN the Download button links to that asset, and WHEN it has none THEN the button is absent and View source remains.
7. WHEN a visitor taps View source THEN they land on that product's GitHub repo.
8. WHEN a visitor picks a type filter chip THEN only that type's cards show, and the "All" chip restores the full grid. The filter is a plain link (`/?type=app`), so it works without JavaScript.
9. **(Phase 2)** WHEN a visitor submits a valid email with the box checked THEN they see "Check your inbox to confirm", a confirmation email is sent, and they are not on the list yet.
10. **(Phase 2)** WHEN they click the confirmation link THEN they join the list and see a confirmation page. WHEN the box is unchecked or the email is invalid THEN no email is sent and the form explains why.
11. **(Phase 2)** WHEN a visitor opens any email's unsubscribe link THEN they are removed in one click with no login.
12. **(Phase 2)** WHEN the signup route gets a filled honeypot or too many requests from one IP THEN it rejects the request without sending email.
13. WHEN `/` is viewed at 390px and 1280px THEN there is no horizontal scroll, all tap targets are at least 44px and body text meets WCAG AA.
17. WHEN at least four products have downloads THEN the Top 3 row shows the three with the most downloads (ties by stars) above the grid, and the grid is ordered newest Release first. WHEN fewer than four are listed THEN there is no Top 3 row.
14. WHEN no products are in the catalog THEN `/` shows the "first tools are on the way" state with the Follow along links, not an empty grid.
15. WHEN CI runs on a pull request THEN lint, typecheck, unit tests, e2e and build pass, and a secret scan finds nothing (D-073).
16. WHEN a page loads THEN the browser console has no errors, and no third-party font or script is requested other than GitHub image hosts (plus the email provider's endpoint in Phase 2).

## Evidence required
| # | Criterion | Evidence |
|---|---|---|
| 1, 2, 3 | Discovery rules | Vitest on `catalog.ts` with fixture API responses (listed, skipped, bad manifest) |
| 4 | Stale fallback | Vitest: upstream error returns cached catalog |
| 5 | No HTML injection | Vitest plus Playwright: `<script>` in `pitch` renders as text |
| 6, 7 | Buttons | Playwright with a mocked GitHub; screenshots 390 and 1280 of a card with and without a download |
| 8 | Filter | Playwright, JS disabled and enabled |
| 9, 10, 11 (Phase 2) | Signup flow | Playwright against a mocked provider; short video of the full opt-in and unsubscribe flow |
| 12 | Abuse guard | Vitest on the route handler |
| 13 | Layout and contrast | Screenshots 390 and 1280 of `/`, `/p/<repo>`, signup; measured contrast report |
| 14 | Empty state | Screenshot 390 and 1280 |
| 17 | Ordering and Top 3 | Vitest on the ranking function (ties, zero downloads, under four products); screenshot 390 and 1280 |
| 15 | CI | Green run link, secret-scan output |
| 16 | Console and network | Playwright console and request log, zero errors |

## Out of scope
- Accounts, comments, ratings, payments or paid tiers.
- Hosting product files (GitHub Releases is the only download host).
- Site-side search, sorting controls and pagination (revisit past about 20 products).
- Auto-posting new tools to social media, and the pipeline or demos apps (separate lanes).
- Analytics beyond what Open questions 3 and 4 decide.
- Creating the first product repos (starter kit, patterns plugin, widgets, lead tracker). Each is its own product.

## Decided by Itz (2026-12-19)
- **Social:** Labs posts through Rutledge Logic's accounts first, with no separate presence yet.
- **DNS:** labs.rutledgelogic.com is created at launch. Until then the site runs on its Vercel preview URL.
- **Success targets:** downloads, and GitHub views and stars (see Open question 3 for views).
- **Counts:** show real stars and download numbers, hidden at zero.
- **Order:** newest Release first, with a Top 3 all time row above everything (see Ordering).
- **`screenshot`:** optional in the manifest.
- **GitHub token:** Ryan creates a read-only token and sets it in Vercel env vars.
- **Launch gate:** preview URL first, public launch once at least one real product is listed.
- **Intro copy:** drafted in Ryan's voice at build time, in a PR for Ryan to edit.
- **Privacy contact:** the Rutledge Logic email address (exact address in Open question 2).

## Open questions
1. **(Deferred to Phase 2) Email provider and sending setup.** Itz picks the provider (needs a free tier, double opt-in, an export, an unsubscribe link in every send and an API key Ryan holds). Sending from a rutledgelogic.com address also needs DNS records (SPF, DKIM, DMARC) added at the domain host. Build and tests use a mock, so this blocks real sends only.
2. **(Deferred to Phase 2) Contact address and mailing address.** Confirm the exact address for the privacy page (lean: the Rutledge Logic address already used on rutledgelogic.com). US commercial email rules also expect a valid postal address in each marketing email, so Ryan needs to choose one (a PO box or a registered-agent address works if he'd rather not publish his home address).
3. **GitHub views: resolved.** Left out of the public site and out of Phase 1. A private daily snapshot job (needs storage and a push-access token) is a later, separate plan that needs Itz's okay first. Until then GitHub's own Insights tab shows views for 14 days.
4. **Analytics: resolved.** Vercel Web Analytics (cookieless, no consent banner).
5. **Top 3 ranking: resolved.** Total Release downloads, ties by stars.
