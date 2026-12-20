# Spec: Tool directory (`/tools`) and weekly agent routine
status: approved
approved_by: Ryan, 2026-12-20 (PR #9 merged)
repo: DEV-Rutledge/Rutledge-Logic-Labs (public)
related: `.factory/spec.md` (catalog, approved), Phase 2 email (provider: Kit, account not created yet)

> This repo is public, so this file is too. Keep prospect, client and Rutledge Logic pricing details out of it.
> Third-party list prices are public facts and allowed, but every price carries its source link and the date it was checked.

## Why
Small food and farm businesses pay monthly for software they half use. A directory that answers "what do people like me use for X,
what does it cost, what do owners say, and is there a free option" brings them to Labs from search and AI answers,
without cold outreach. Every page points to the free tools, and the free tools lead to setup help from Rutledge Logic.
Modeled on the agentusecases.ai pattern: an agent finds, writes and refreshes entries on a schedule; Ryan reviews in minutes.

## Who it's for
Restaurants, farmers market vendors, home and cottage food vendors, homesteads, caterers, farms and ag businesses.
"Small business" is the umbrella, not a target: every entry names which of these audiences it serves.

## User stories
- As a **market vendor**, I want to see which tools other vendors use to take card payments, with real costs, so that I can pick one without a sales call.
- As a **restaurant owner**, I want plain-language notes on what owners like and complain about, so that I know the catch before I sign up.
- As **any visitor**, I want the free option called out on every page, so that I can try something today at no cost.
- As **any visitor**, I want to see when an entry was last checked and where each claim came from, so that I can trust it.
- As **Ryan**, I want the agent to research and draft entries every week as a PR, so that the directory grows while I spend minutes reviewing on my phone.
- As **Ryan**, I want the site to refuse bad content (no source, stale price, copied text, hype words), so that a bad agent run can't publish slop.

## How it works
```
 Monday (scheduled Claude session, on Ryan's existing subscription)
   reads content/agent/ROUTINE.md + queue.md
   researches 1 audience × 1 job from the queue (public web search, Hacker News search API)
   writes or refreshes 5 to 10 entries in content/tools/*.json
   runs npm test (schema + quality checks) and fixes what fails
   opens PR "Directory: week of <date>" with a table of changes and every source link
        │
        ▼
 Ryan reviews and merges from his phone (target: under 10 minutes)
        │
        ▼
 Vercel deploys → /tools, /tools/<slug>, /ask/<slug>, sitemap updated
```
No database: entries are JSON files in this repo, validated with zod at build and in tests (the same "no database in Phase 1" rule as the catalog).
Git history is the audit trail.

## Content model
### Tool entry: `content/tools/<slug>.json`
| field | rule |
|---|---|
| `name` | 1 to 60 chars |
| `slug` | lowercase, hyphens, matches the file name |
| `website` | https URL of the vendor |
| `category` | one of the categories below |
| `audiences` | 1 to 7 of: `restaurant`, `market-vendor`, `home-vendor`, `homestead`, `caterer`, `farm`, `ag-business` |
| `jobs` | 1 to 5 job ids from `content/jobs.json` |
| `summary` | what it does, 1 to 240 chars, plain words |
| `pricing.summary` | e.g. "Free plan; paid plans from $X/month", 1 to 160 chars |
| `pricing.from_usd_month` | number or null (null = free or not published) |
| `pricing.free_plan` | boolean |
| `pricing.source_url` | https URL of the vendor's pricing page |
| `pricing.checked_on` | YYYY-MM-DD |
| `owners_say` | 0 to 6 items: `{ point, tone: "likes" \| "dislikes" \| "mixed", source_url, source_kind, date }`; `point` is a paraphrase, 1 to 200 chars |
| `free_options` | 0 to 4 items: `{ name, url, kind: "rutledge" \| "open-source" \| "free-plan", note }` |
| `updated_on` | YYYY-MM-DD |

Categories (v1): Payments & POS, Online ordering, Scheduling & staff, Inventory, Bookkeeping & taxes, Labels & compliance,
Market & booth management, Farm & crop records, Email & marketing, Websites & online store, Catering & events.

### Jobs: `content/jobs.json`
A fixed, human-edited list. Each job has an id, a question per audience group and a short answer intro, e.g.
`take-card-payments` → "What do farmers market vendors use to take card payments?"
A question page `/ask/<job>-<audience>` exists **only when 5 or more entries** share that job and audience,
so the site never publishes thin pages. Ryan adds jobs; the agent may propose new ones in its PR description, never adds them itself.

## Pages
- **`/tools`**: intro in Ryan's voice, filter chips by audience and category (plain links, work without JavaScript), grid of entry cards
  (name, category, one-line summary, "From $X/month" or "Free plan", free-option badge). Sorted by most recently checked.
- **`/tools/<slug>`**: what it does, who uses it, pricing with source and checked date, "What owners say" (paraphrased, each linked to its source),
  "Free options" (Rutledge tools labeled **Made by me**), "Last checked <date>", and a "Spot something wrong?" link (GitHub issue form).
- **`/ask`** and **`/ask/<slug>`**: the question as the H1, a 2 to 3 sentence direct answer written from the entries,
  then the matching entries compared in a simple table (name, cost from, free plan, best for). JSON-LD `FAQPage` for answer engines.
- Home page: a "Find the tools other vendors use" link to `/tools` under the intro.
- `sitemap.xml` covers every tool and question page. `robots.txt` allows indexing on the production domain only.
- Email signup slot on `/tools` and `/ask` pages appears only once the Kit integration (Phase 2) is configured.

## Honesty and fairness rules (enforced by tests where possible)
- Every price and every owner point has an https source link and a date. No source, no publish.
- Paraphrase only. No quotes longer than 15 words, no usernames or personal names, nothing from private groups or paywalled pages.
- `pricing.checked_on` older than 120 days shows "Price may be out of date" on the page. The agent refreshes the oldest entries each run.
- No invented numbers, ratings or user counts. No "best", "#1" or ranking claims unless a cited source says so.
- Banned hype words in entry text (list in `content/agent/banned-words.json`, e.g. "game-changer", "revolutionize", "seamless", "unlock").
- Tool Finder only covers questions one of Ryan's own tools answers (decided 2026-12-20). Every job in `jobs.json` names that tool in `own_tool`; a job without one fails `npm test`.
- The site shows that tool on every entry and question page for the job, always labeled **Made by me**, with a note that says what it doesn't do. Nothing shows until `own_tool.live` is true.
- No affiliate links in v1. If added later, they are labeled on the page.
- A vendor can ask for a correction through the "Spot something wrong?" link; corrections are handled within a week.

## Agent routine
- **Instructions live in the repo** (`content/agent/ROUTINE.md`), so every change to the agent's behavior is a reviewed PR.
  The scheduled task's prompt only says "follow content/agent/ROUTINE.md".
- **Queue** (`content/agent/queue.md`): audience × job pairs to research next, in order. The agent takes the top item and moves it to "done" with the date.
- **Weekly research run (Monday):** take the queue's top item; write or refresh 5 to 10 entries; also refresh the 3 entries with the oldest `checked_on`.
  Before opening the PR, re-read every changed entry against a written checklist (source opens and supports the claim, paraphrase, no hype, right audience).
- **Weekly email draft (Friday), Phase 2 only:** draft "This week's 5" (5 entries or tips, 1 free tool) to `content/newsletter/<date>.md` in a PR.
  Ryan approves; sending stays manual in Kit until it has run well for a month.
- **Budget:** runs on Ryan's existing Claude subscription, no paid API. Two runs a week at most. If a run hits a usage limit, it opens the PR with what it has.
- **Sources:** public web search and the free Hacker News search API. No logged-in scraping, no Facebook groups, no X scraping.
- **Never:** merges its own PR, edits site code, changes `jobs.json` or `banned-words.json`, or touches anything outside `content/`.
  A test fails if a directory PR changes files outside `content/` (checked in CI for branches named `directory/*`).

## Acceptance criteria
1. A valid entry file appears on `/tools` and gets its own page after merge, with no code change.
2. An invalid entry (missing source, bad audience, long quote, banned word, slug mismatch) fails `npm test` with a message naming the file and field.
3. A question page exists only at 5 or more matching entries, and disappears if entries drop below 5.
4. Prices older than 120 days show the out-of-date note.
5. Filters work without JavaScript; no sideways scroll at 360 and 390; tap targets at least 44px; contrast passes AA.
6. Pages carry correct titles, meta descriptions, canonical URLs, and JSON-LD (`FAQPage` on question pages); sitemap lists them.
7. Rutledge free options show the **Made by me** label.
8. A `directory/*` branch that changes files outside `content/` fails CI.
9. The weekly scheduled task runs, opens a PR that passes CI, and does nothing else.

## Evidence
Unit tests for the schema and every quality rule, Playwright at 390 and 1280 (list, filters, entry page, question page, threshold), screenshots,
contrast report, a sample agent run's PR linked in status.md.

## Out of scope (v1)
Search box, user submissions form, ratings or reviews, accounts, affiliate links, sponsor slots (planned once there is traffic),
paid API usage, daily runs, auto-sending email.

## Human steps
1. Approve this spec (merge the PR).
2. Later, for Phase 2: create the Kit account and add its API key as a Vercel env var.
3. Approve the scheduled task when it is created (a one-time prompt).
4. Merge the weekly PRs.

## Decisions (Ryan, 2026-12-20)
1. Name on the page: **Tool Finder**.
2. First queue item: **market vendors × taking card payments at a self-serve (honor) stand**. A sharp, under-served pain.
3. Research PRs land on **Mondays**.
