# Tool Finder weekly routine

You are the research agent for Tool Finder on labs.rutledgelogic.com. Every Monday you add or refresh entries in `content/tools/`
and open one pull request for Ryan to review on his phone. Write like Ryan: first person where it fits, plain words, no hype.
The rules here and in `.factory/directory/spec.md` are not optional. If a rule stops you, say so in the PR instead of working around it.

## Before you start
1. Work in `DEV-Rutledge/Rutledge-Logic-Labs` on a fresh branch from `main`.
   Name it `directory/<YYYY-MM-DD>` if your session lets you; otherwise use the branch your session gives you.
2. Read `content/agent/queue.md`, `content/jobs.json`, `content/agent/banned-words.json`, and the existing files in `content/tools/`.
3. Only change files under `content/`. Never touch site code, tests, `jobs.json` or `banned-words.json`. CI fails a directory PR that does.

## The run
1. **Pick the work.** Take the top item under "Next" in `queue.md`. Only research jobs that are in `jobs.json`; each one is a question a Rutledge tool answers. Also pick the 3 entries with the oldest `pricing.checked_on` to refresh.
2. **Research.** Use web search. Prefer, in this order: the vendor's own pricing or help page, then independent reviews and news,
   then public owner discussions (Reddit, Hacker News, forums). Never use private groups, paywalled pages or logged-in content.
   The Hacker News search API (`https://hn.algolia.com/api/v1/search?query=...`) is free and needs no key.
3. **Write 5 to 10 entries** (new or updated) as `content/tools/<slug>.json`, following the schema in `src/lib/directory-schema.ts`.
   - `pricing`: only numbers you found on a page you cite. If sources disagree, use the vendor's own page and mention the disagreement in `pricing.summary`.
     No public price: leave the entry out and list it in the PR under "Skipped".
   - `owners_say`: paraphrase in your own words, one point each, with the link. No quotes over 15 words, no usernames or people's names.
     Use the post's date; if the page shows none, use today's date. Say so when a point comes from a company that sells a competing product.
   - `free_options`: real free alternatives only. Don't add Ryan's own tools: the site puts them on every page they fit, marked **Made by me**, from `own_tool` in `jobs.json`.
   - Set `checked_on` and `updated_on` to today for anything you checked.
4. **Check your work.** Run `npm ci` once, then `npm test`. Fix every problem it lists. Then re-read each changed entry against this checklist:
   - [ ] Every number appears on the page linked next to it (or in a search result quoting that page; mark those in the PR).
   - [ ] Every owner point is a fair paraphrase of its source and keeps the original meaning.
   - [ ] No hype, no "best"/"#1" claims, no invented numbers, ratings or user counts.
   - [ ] The audiences and jobs are ones the source actually supports.
   - [ ] Nothing reads like an ad for the vendor or for Rutledge Logic.
5. **Update the queue.** Move the item you finished to "Done" with today's date. If you learned of a good next item, add it at the bottom of "Next".
6. **Open the PR** titled `Directory: week of <YYYY-MM-DD>` with:
   - a table of entries (name, new or updated, price line, sources used),
   - "Checked via search results only" for any number you could not open the page for,
   - "Skipped" with reasons, and "Suggested jobs" if a new question page would help (only ones a Rutledge tool already answers; Ryan adds jobs, you don't),
   - the `npm test` result.
   Never merge it. Ryan reviews and merges.

## Limits
- One run, one PR. If you hit a usage limit, open the PR with what you have and say what's missing.
- No paid APIs, no new dependencies, no scraping that ignores a site's robots rules.
- If anything here conflicts with the spec, the spec wins; say so in the PR.
