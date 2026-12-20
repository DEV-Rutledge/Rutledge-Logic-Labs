# Itz's checklist (do these at the end, in one sitting)
Nothing here blocks building. Claude keeps this list current as slices land. Tick items off as you go.

## A. Before the site can go live (about 20 minutes)
- [x] **1. GitHub token.** github.com, Settings, Developer settings, Fine-grained tokens, Generate.
  Resource owner: DEV-Rutledge. Repository access: All public repositories. Permissions: none beyond the read-only defaults. Expiry: pick a date and put it in your calendar.
  Keep it out of chat and out of any file.
- [x] **2. Vercel project.** Add New Project, import DEV-Rutledge/Rutledge-Logic-Labs. Framework: Next.js (auto). Production branch: `main`.
- [x] **3. Env var.** In that Vercel project: Settings, Environment Variables, add `GITHUB_TOKEN` (Production and Preview) with the token from step 1.
- [x] **4. Web Analytics.** Vercel project, Analytics tab, Enable. (The site only loads the script on Vercel, and it uses no cookies.)
- [x] **5. Check the preview URL.** The home page should show "The first tools are on the way" until a real product exists.

## B. Repo settings on GitHub (about 5 minutes)
- [ ] **6. Protect `main`:** Settings, Rules, require a pull request and the `ci` and `secret-scan` checks.
- [ ] **7. Turn on** Secret scanning and Push protection (Settings, Code security).
- [ ] **8. Repo About box:** short description and the labs URL once it exists. Do not add the `rutledge-free` topic to this repo.

## C. At launch
- [ ] **9. First real product.** Follow `docs/product-repo-guide.md` (public repo, `rutledge-free` topic, `rutledge.json`, a Release with the download file). It appears on the site within an hour.
- [x] **10. DNS.** Vercel project, Settings, Domains, add `labs.rutledgelogic.com`, then add the DNS record Vercel shows you at your domain host.
- [ ] **11. Look at a real screenshot.** Once a product with a `screenshot` is listed, confirm it loads on the card. It's the one thing the sample products can't prove.
- [ ] **12. Announce** through Rutledge Logic's accounts (decided).

## D. Whenever you decide (none of these block launch)
- [ ] **13. Follow along links.** Once Rutledge Logic has social accounts, send the URLs. They go in `src/lib/site.ts`.
- [ ] **14. Wording.** The intro, empty-state and footer copy is Claude's draft in Ryan's voice. Edit when you like.
- [ ] **15. Error color.** The brand has none. A placeholder red (`#b3261e`) is defined but nothing uses it yet. Pick one if a form or alert ever needs it.
- [ ] **16. Lighthouse threshold.** `standards/qa.md` still says TODO(interview). Slice 4 did not run Lighthouse for that reason.
- [ ] **17. Install `gh`** (`winget install GitHub.cli`, then `gh auth login`) if you want Claude to open PRs for you.

## E. Phase 2 (email signup), only when you want it
- [ ] **18. Pick the email provider** (free tier, double opt-in, export, unsubscribe in every send, an API key you hold).
- [ ] **19. DNS records** for sending (SPF, DKIM, DMARC) at your domain host.
- [ ] **20. Contact address** for the privacy page, and a postal address for the email footer.
- [ ] **21. Provider API key** as an env var in Vercel.
- [ ] **22. Views job (optional).** GitHub only keeps 14 days of repo views and needs a push-access token. Say yes before Claude plans it.
