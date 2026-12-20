# Adding a tool to Rutledge Logic Labs

A tool shows up in the catalog on its own, within an hour, when its repo meets all of these:

1. It is a **new, public repo** in the DEV-Rutledge organization. Never make an existing private repo public: its history may hold private data.
2. It is not a fork and not archived.
3. It has the GitHub topic `rutledge-free`.
4. It has a `rutledge.json` file at the root of the default branch (below).
5. For a Download button: it has a published GitHub Release with the file attached, and the file's name matches `download` in the manifest.

A repo that fails any of these is left out. A bad manifest is skipped and logged without affecting the other tools.

## rutledge.json

```json
{
  "name": "Order Board Widget",
  "type": "widget",
  "pitch": "An order board you can drop on any page.",
  "screenshot": "docs/screenshot.png",
  "download": "order-board-widget.zip",
  "app_url": "https://orderboard.rutledgelogic.com",
  "tags": ["orders", "widget"]
}
```

| Field | Rule |
|---|---|
| `name` | 1 to 60 characters |
| `type` | `app`, `workflow`, `widget`, `template` or `plugin` |
| `pitch` | 1 to 160 characters, plain text (HTML is shown as text, never run) |
| `screenshot` | Optional. A path inside the repo ending in `.png`, `.jpg` or `.webp`. No `..`, no leading `/`, no URLs. |
| `download` | Optional. The exact name of a file on the **latest** Release, or leave it out for a source-only tool |
| `app_url` | Optional. Where a hosted copy runs. Must be `https://` on `rutledgelogic.com` or a subdomain. Adds an **Open app** button, shown first, because phones can't use a zip. |
| `tags` | Optional. Up to 5, lowercase, 1 to 24 characters each |

## Every product repo should also have
- An MIT `LICENSE`.
- A README with screenshots and a short Rutledge Logic footer.
- The secret-scan workflow from this repo (`.github/workflows/secret-scan.yml`). Nothing ships before it passes.
- Releases for downloads. Pre-releases and drafts are ignored by the catalog.

## How the Top 3 works
The Top 3 row ranks tools by total downloads across all their published Releases (ties by stars). It appears once at least four tools are listed and three of them have downloads.
