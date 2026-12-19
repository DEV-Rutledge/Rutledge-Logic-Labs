# Rutledge Logic Labs

The catalog site for the free, open-source tools Ryan builds at [Rutledge Logic](https://rutledgelogic.com).
It lists tools automatically from public repos in the DEV-Rutledge GitHub organization, with a Download and a View source button on each.

Status: under construction. The catalog itself isn't built yet; this repo currently holds the app skeleton, CI and the approved spec and plan in [`.factory/`](.factory).

## How a tool gets listed
A repo shows up here when it is public, owned by DEV-Rutledge, has the `rutledge-free` topic and has a `rutledge.json` manifest at its root.
Downloads come from the repo's GitHub Releases. The full rules are in [`.factory/spec.md`](.factory/spec.md).

## Run it locally
```bash
npm install
cp .env.example .env.local   # optional: add a read-only GITHUB_TOKEN to lift GitHub's rate limit
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, strict |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright at 390px and 1280px (builds the app first) |
| `npm run build` | Production build |

## Safety
This repo is public. Never commit secrets: `.env*` is gitignored (except `.env.example`) and a gitleaks scan runs on every pull request and push to `main`.
The GitHub token, if you use one, should be fine-grained and read-only for public repositories.

## License
MIT. See [LICENSE](LICENSE).

Built by Ryan at [Rutledge Logic](https://rutledgelogic.com).
