# Rutledge Logic Labs (catalog site)

Public repo. Never put prospect, client, pricing or secret data in it, including in `.factory/` and commit messages.

The company constitution and standards live in the private workspace (`rutledge-logic/factory/`) and apply here.
Where this file or the README disagrees with the workspace standards on stack, this repo wins:
Next.js App Router, strict TypeScript, Tailwind, shadcn/ui, npm, deployed on Vercel. No database and no tenants in Phase 1.

- Spec: `.factory/spec.md` (approved). Plan: `.factory/plan.md`. Status: `.factory/status.md`.
- Routes stay thin. Business logic in `src/services/`, third-party calls only in `src/integrations/`, zod at every external boundary.
- Brand: Rutledge Prism, light by default, Space Grotesk self-hosted, tap targets at least 44px, no sideways scroll at 360/390px.
- Voice: first-person Ryan, plain and honest. No buzzwords, fake urgency or invented stats.
- Change flow: worktree, build, prove (lint, typecheck, test, build, e2e, screenshots at 390 and 1280), PR. Never commit to `main`. Itz merges.
