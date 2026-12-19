# Slice 2 evidence: catalog core
Run 2026-12-19 on Node 24, build/catalog-core worktree.

| Check | Result |
|---|---|
| npm test | 50 of 50 pass (manifest schema, GitHub client, catalog service) |
| npm run typecheck, lint, build | pass |

| Criterion | Where proven |
|---|---|
| 1, 2 listing and skip rules | catalog.test.ts: isListable, loadCatalog |
| 3 bad manifest skipped, others render, no stack trace in the log | catalog.test.ts: parseManifest, loadCatalog |
| 4 GitHub failure keeps last good catalog | loadCatalog throws on org-list and transient per-repo failures, so Next.js keeps its cached render. Wired to the page in slice 3. |
| 5 HTML stays inert text | manifest.test.ts, catalog.test.ts (rendered as text in slice 3 e2e) |
| 6 download link rules | catalog.test.ts: summarizeReleases (latest Release only, host check, drafts and prereleases ignored) |
| 17 ordering and Top 3 | catalog.test.ts: sortGrid, topThree |

Not in this slice: any UI (slice 3), the e2e and screenshots (slice 4). No secrets: the token is read from env only and is sent only to api.github.com (tested).
