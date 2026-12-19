# Slice 4 evidence: prove
Run 2026-12-19 on Node 24, build/prove worktree.

| Check | Result |
|---|---|
| npm run lint, typecheck, build | pass |
| npm test | 54 of 54 pass |
| npm run test:e2e | 42 of 42 pass with EVIDENCE=1 (30 pass and 12 evidence-only tests skip without it), at 390px and 1280px |

| Criterion | Evidence |
|---|---|
| 13 layout and contrast | screenshots/ (home, filtered, product with and without download, not found, empty, each at 390 and 1280); contrast-report.md (157 measured text runs on 5 pages, lowest ratio 6.10, every run passes AA); no-sideways-scroll and 44px tap-target tests |
| 14 empty state | screenshots/empty-390.png, empty-1280.png |
| 16 console and network | smoke.spec.ts and catalog.spec.ts assert zero console errors and no request leaving localhost. Found and fixed in this slice: the analytics script 404s off Vercel, so it only renders when VERCEL is set. |
| 15 CI | runs on the PR (lint, typecheck, unit, build, e2e, gitleaks) |
| Image allowlist | images.spec.ts: the optimizer refuses other hosts and other GitHub owners |

Analytics: @vercel/analytics, cookieless, Vercel only. Needs Web Analytics switched on in the Vercel project (checklist item 4).

Not provable without a real product: a screenshot loading from a real repo through next/image (checklist item 11). Lighthouse: no threshold set in standards/qa.md, so not run.
