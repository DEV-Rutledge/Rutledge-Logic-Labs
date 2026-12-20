# Plan: Tool Finder
spec: .factory/directory/spec.md (approved 2026-12-20)
delivery: one PR for slices 1 to 3 (code, routine files, first research batch), then slice 4 (schedule) after merge.

## Layout
```
content/
  tools/<slug>.json          entries (agent writes these)
  jobs.json                  jobs and question phrasing (Ryan edits)
  agent/ROUTINE.md           the weekly instructions the scheduled session follows
  agent/queue.md             what to research next
  agent/banned-words.json    hype words the tests reject
src/lib/directory-schema.ts  zod schema, audiences, categories
src/services/directory.ts    load + validate + quality rules + question pages (no React)
src/app/tools/...            /tools, /tools/[slug]
src/app/ask/...              /ask, /ask/[slug]
src/app/sitemap.ts, robots.ts
tests/unit/directory*.test.ts, tests/fixtures/directory/, tests/e2e/directory.spec.ts
```

## Slices
| # | Slice | Done when |
|---|---|---|
| 1 | Content model: schema, quality rules, question threshold, content tests, CI guard for `directory/*` branches | unit tests for every rule; real content passes |
| 2 | Pages: Tool Finder list with filters, entry page, question pages, JSON-LD, sitemap, robots, home link | e2e at 390 and 1280; no sideways scroll; 44px targets |
| 3 | Routine files and the first research batch (self-serve stand payments) | entries pass every check; sources listed in the PR |
| 4 | Weekly scheduled session (Monday) | first scheduled run opens a passing PR |

## Notes
- Content is read from disk at build and request time; `outputFileTracingIncludes` ships `content/` with the server functions.
- Question pages are static (`generateStaticParams`), so they only exist at 5+ entries.
- The answer paragraph on question pages is generated from entry data (counts, cheapest published price, free plans), never free-written, so it can't drift from the facts.
