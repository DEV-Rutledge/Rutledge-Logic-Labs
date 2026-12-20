# Status: Rutledge Logic Labs catalog site
stage: launch
updated: 2026-12-20
summary: Catalog live with Market Day. Tool Finder pages merged (PR #10). Slice 3 adds the agent routine and the first 6 entries (self-serve stand payments).
next_action: When honorstand.rutledgelogic.com is live, set `live` to true for Honor Stand in content/jobs.json.
blocker: none

## History
- 2026-12-19 intake: brief and D-071 to D-076 agreed with Itz
- 2026-12-19 spec: draft written in the local repo (branch spec/catalog-site)
- 2026-12-19 spec: approved by Itz; email signup split into Phase 2
- 2026-12-19 plan: draft written
- 2026-12-19 build: slice 1 scaffold complete, PR opened

- 2026-12-19 build: slice 1 merged, CI green
- 2026-12-19 build: slice 2 catalog core complete, PR opened

- 2026-12-19 build: slice 2 merged
- 2026-12-19 build: slice 3 catalog UI complete, PR opened
- 2026-12-19 build: slice 3 merged
- 2026-12-19 prove: slice 4 complete (screenshots, contrast report, analytics), PR opened
- 2026-12-19 build: users-endpoint fix merged (PR #7)
- 2026-12-20 deploy: slice 5 confirmed. Vercel project, GITHUB_TOKEN (production and preview) and production deploy of main are in place
- 2026-12-20 launch: labs.rutledgelogic.com verified in Vercel (DNS at Hostinger); Web Analytics on
- 2026-12-20 launch: Market Day v1.0.0 released with topic rutledge-free; Open app button and CI check names merged (PR #8)
- 2026-12-20 directory: spec drafted (.factory/directory/spec.md)
- 2026-12-20 directory: slices 1 and 2 merged (PR #10)
- 2026-12-20 directory: slice 3, routine + queue + first 6 entries; slice 4, weekly Monday research run scheduled
- 2026-12-20 directory: covers only questions Ryan's tools answer; his tool shows on each page it fits; 5 track-sales entries added
