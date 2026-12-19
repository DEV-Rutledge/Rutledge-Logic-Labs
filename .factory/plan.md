# Plan: Rutledge Logic Labs catalog site, Phase 1
spec: .factory/spec.md (approved 2026-12-19)
status: draft (waiting on Itz's okay to start building)

Phase 1 only: the catalog with no email signup, no database and no cookies. Phase 2 (email) gets its own plan once a provider is chosen.

## Build slices
Each slice is its own worktree, branch and PR into `main`. Itz merges. Slices go in order, since each one builds on the last.

| # | Branch | What lands | Criteria |
|---|---|---|---|
| 1 | `build/scaffold` | Next.js App Router, strict TypeScript, Tailwind, shadcn/ui, self-hosted Space Grotesk, Prism tokens, Vitest and Playwright config, CI (lint, typecheck, test, build), secret-scan workflow, MIT LICENSE, README, CLAUDE.md | 15, part of 16 |
| 2 | `build/catalog-core` | Manifest schema, GitHub client, catalog service (filter, validate, rank), fixtures and unit tests. No UI. | 1 to 5, 17 |
| 3 | `build/catalog-ui` | `/` with Top 3 row, filter chips, cards, empty state, Follow along links, footer line; `/p/<repo>`; 404; placeholder image | 6 to 8, 13, 14 |
| 4 | `build/prove` | Playwright e2e, screenshots at 390 and 1280, contrast report, console and network log, Vercel Web Analytics added | 13, 16, evidence for all |
| 5 | `ship/preview` | Vercel project, env vars, preview URL (human steps below) | launch gate |

## Files to change (new repo, so all new)
```
README.md, LICENSE, CLAUDE.md
.github/workflows/ci.yml            lint, typecheck, test, build, e2e
.github/workflows/secret-scan.yml   gitleaks on every PR and push to main
next.config.ts                      images.remotePatterns: raw.githubusercontent.com, avatars.githubusercontent.com
src/app/layout.tsx, page.tsx        home (Top 3, filters, grid, footer)
src/app/p/[repo]/page.tsx           product page
src/app/not-found.tsx
src/components/                     product-card, top-three, type-filter, follow-links, site-footer (+ ui/ from shadcn)
src/services/catalog.ts             list, validate, sort, rank; pure functions plus one loader
src/integrations/github.ts          the only file that talks to GitHub
src/lib/manifest.ts                 zod schema and types
src/lib/env.ts                      zod-validated env
tests/unit/, tests/e2e/, tests/fixtures/
.factory/status.md, evidence/
```
Routes stay thin and call `src/services/catalog.ts`, per standards/code.md. There is no `src/integrations/email.ts` until Phase 2.

## Data model / migrations (owner)
None. There is no database in Phase 1 and the site stores nothing about visitors.
The catalog lives in Next.js's server fetch cache (`revalidate = 3600`). Owner of any later storage: Phase 2 or the views job, with their own plans.

## Contracts (APIs, events, third parties)
**GitHub REST API, read-only, server-side only.** Env var `GITHUB_TOKEN` (fine-grained, public repositories read-only, no write scopes). It never reaches the browser.
- `GET /users/DEV-Rutledge/repos?type=owner&per_page=100` returns every public repo with its `topics`, `fork`, `archived`, `stargazers_count` and `default_branch`. Keep repos whose topics include `rutledge-free` and that aren't forks or archived. This replaces topic search, which lags behind new topics and has a lower rate limit. The catalog repo itself never gets the topic. Paginate if the account passes 100 repos.
- `GET https://raw.githubusercontent.com/DEV-Rutledge/<repo>/<default_branch>/rutledge.json` for the manifest (not counted against the API limit).
- `GET /repos/DEV-Rutledge/<repo>/releases?per_page=100` gives the latest Release (newest `published_at`), its assets for the Download button, and the sum of every asset's `download_count` across releases for the Top 3. Ignore drafts and prereleases.
- Screenshot URL: `raw.githubusercontent.com/DEV-Rutledge/<repo>/<default_branch>/<manifest.screenshot>`, shown through `next/image`. Only accept `.png`, `.jpg` and `.webp` paths with no `..` or leading `/` or scheme.
- Download button href: the asset's `browser_download_url`, and only if it starts with `https://github.com/DEV-Rutledge/`.

**Request budget:** about 2 API calls per product plus 1 for the org list, once an hour. With a token that is far under 5,000 an hour.

**Caching and the stale fallback:** the loader throws when GitHub fails or the response doesn't validate. Next.js keeps serving the last successful cached render when a revalidation throws, which is exactly criterion 4. A per-repo failure (bad manifest, missing release data) is caught inside the loader, logged and skipped, so one repo can't take the page down (criterion 3). First request with an empty cache and GitHub down shows a plain "Catalog is taking a break, try again soon" page, never a stack trace.

**Ordering rules (criterion 17):**
- Grid: newest Release `published_at` first. A product with no Release sorts after those with one, by last push date, and shows View source only.
- Top 3: total downloads descending, then stars, then name. Needs at least 4 listed products, and zero-download products don't qualify.

**Filters:** `/?type=app` is a plain server-rendered query param, so it works with JavaScript off. Unknown `type` values fall back to All.

**Rendering safety:** `name`, `pitch` and `tags` are rendered only as React text nodes. There is no `dangerouslySetInnerHTML` anywhere (criterion 5). External links use `rel="noopener noreferrer"`.

**Analytics:** `@vercel/analytics` (cookieless), added in slice 4. No banner is needed. If Itz later adds anything that sets cookies, that changes.

**Follow along links:** GitHub org plus Rutledge Logic's social accounts. The exact URLs are a config constant that Itz confirms in the slice 3 PR.

## Human steps (Itz)
1. **Before slice 5:** create the read-only GitHub token. Fine-grained, Resource owner DEV-Rutledge, All public repositories, no permissions beyond the read-only metadata default. Add it as `GITHUB_TOKEN` in the Vercel project's env vars. Never paste it into chat or the repo.
2. **Slice 5:** approve creating the Vercel project, connected to this repo. Production deploys are Itz's.
3. **At launch:** add the DNS record for labs.rutledgelogic.com.
4. **Before launch:** at least one real product repo exists with the topic, a manifest and a Release. Seeded fixtures are used for screenshots only, never shipped in the site.
5. **Repo settings (suggested):** protect `main` (PR required, CI required), and turn on GitHub secret scanning and push protection for the repo.

## Risks and rollback
| Risk | Mitigation |
|---|---|
| Public repo leaks a secret | gitleaks CI, push protection, `.env*` gitignored, token only in Vercel, no private data in fixtures (D-073) |
| GitHub rate limit or outage | Token, hourly cache, stale fallback, per-repo isolation |
| A stranger tries to get listed | Owner is hard-coded to DEV-Rutledge, and only that org's repo list is read |
| Bad manifest breaks the page | zod validation and per-repo skip with a log line |
| Misleading download link | Hostname and path check, so the button only links to DEV-Rutledge assets |
| Empty catalog at launch looks dead | Honest empty state, plus the launch gate: list at least one real product first |
| Fake or inflated numbers | Counts come straight from GitHub and hide at zero |

Rollback: every slice is its own PR, so revert the PR. In production, use Vercel's instant rollback to the previous deployment. No data to migrate back.

## Evidence plan
Evidence lands in `.factory/evidence/` per slice, as listed in the spec's evidence table: unit test output, Playwright runs, screenshots at 390 and 1280 (including a card with and without a download, the Top 3 row, empty state, product page), a measured contrast report, the console and network log, and the green CI link.

## Standards check
- [x] code.md (Next.js, strict TS, zod at the boundary, service layer, Vitest and Playwright) 
- [x] security.md (no secrets in repo, no PII collected in Phase 1, nothing to isolate per tenant, so no RLS)
- [x] brand.md and voice.md (Prism light default, Space Grotesk self-hosted, first-person Ryan, no buzzwords)
- [x] qa.md definition of done is the gate for slice 4
- [x] no overlap with open PRs (this repo has only the spec PR)
- Note: standards/code.md says Supabase and multi-tenant `tenant_id`. Neither applies, since this is a single public site with no stored data. That is the intended exception, not an oversight.

## Open items for Itz
1. Confirm the Follow along links (GitHub org and which social accounts).
2. Slice 1 needs your okay on the CLAUDE.md I'll write for this repo (short, pointing at the workspace standards).
