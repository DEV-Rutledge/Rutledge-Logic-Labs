# Rutledge Logic Labs

The catalog site for the free, open-source tools Ryan builds at [Rutledge Logic](https://rutledgelogic.com).
It lists tools automatically from public repos in the DEV-Rutledge GitHub organization, with a Download and a View source button on each.

Status: the catalog is built and being proved; it isn't live yet. The approved spec and plan are in [`.factory/`](.factory). To add a tool, see [docs/product-repo-guide.md](docs/product-repo-guide.md).

## How a tool gets listed
A repo shows up here when it is public, owned by DEV-Rutledge, has the `rutledge-free` topic and has a `rutledge.json` manifest at its root.
Downloads come from the repo's GitHub Releases. The full rules are in [`.factory/spec.md`](.factory/spec.md).

The site also has an Indiana vendor guide (`/indiana-vendor-guide`), FAQs (`/indiana-vendor-faq`), a "Do I qualify?" checker on `/tools` above Tool Finder, an Indiana label maker (`/indiana-label-maker`), and a privacy page (`/privacy`). Checker results work without an email. Optional lead capture needs Neon and `DATABASE_URL`; see [docs/vendor-leads.md](docs/vendor-leads.md).

## Run it locally
```bash
npm install
cp .env.example .env.local   # optional: GITHUB_TOKEN for the catalog; DATABASE_URL for lead capture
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
