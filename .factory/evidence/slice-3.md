# Slice 3 evidence: catalog UI
Run 2026-12-19 on Node 24, build/catalog-ui worktree. Fixtures: tests/fixtures/products.json (five sample products), empty.json.

| Check | Result |
|---|---|
| npm run lint, typecheck, build | pass |
| npm test | 54 of 54 pass (adds catalog-source cache and stale fallback) |
| npm run test:e2e | 26 of 26 pass at 390px and 1280px |

| Criterion | e2e test |
|---|---|
| 1, 17 listing, Top 3, newest-first grid | shows Top 3, then the grid newest Release first |
| 5 HTML stays text | pitch HTML is shown as text and nothing runs |
| 6, 7 buttons | Download only where there is a release asset; View source always |
| 8 filter without JS | type filter is a plain link and works without JavaScript; unknown type falls back to All |
| 13 (part) no sideways scroll, 44px targets | tap targets are at least 44px; overflow check on home, product, empty |
| 14 empty state | empty catalog shows the first-tools message and Follow along links |
| 4 stale fallback | unit: catalog-source.test.ts (last good copy, once per hour, one shared refresh) |
| 16 (part) no console errors, no external requests | smoke.spec.ts, catalog.spec.ts |

Not yet proven (slice 4): screenshots at 390 and 1280, measured contrast report, analytics, a real remote screenshot through next/image (fixtures have none).
