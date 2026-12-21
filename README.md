# nowewulpinskiewzgorze.org

Public site of **Stowarzyszenie ROD „Nowe Wulpińskie Wzgórze”**.
Astro static site, deployed hourly to GitHub Pages at the apex domain.

## Local development

Requires Node 20+ (CI uses Node 20). Node 18 works for a build (with warnings)
but is not supported upstream.

```sh
npm ci
npm run dev           # dev server at http://localhost:4321/
npm run build         # fetches FB posts (falls back silently), then builds
npm run build:offline # skips the fetch, uses whatever src/data/posts.json holds
```

Without `FB_PAGE_TOKEN` set locally, the fetch script falls back to the public
JSON on the live site, and then to `content/posts.sample.json`. This is only for
local dev. In CI the sample is never used: if the Graph fetch fails, the
build reuses the last published posts (and their images) and **fails the job**
so GitHub emails the maintainers. If no real posts are available at all, the
deploy is skipped and the live site stays as it was.

## Editing content

Everything the board changes lives in `content/*.json`. Commit a change to
`main` and the site rebuilds (or wait up to one hour for the hourly schedule).

| File | What it holds |
|---|---|
| `content/site.json`      | Association details, address, duty hours, bank details, ISAD panel copy |
| `content/board.json`     | Zarząd and Komisja Rewizyjna rosters |
| `content/documents.json` | Public documents — one `{ title, driveUrl, updated }` per file |
| `content/posts.sample.json` | Dev-only fallback for Facebook posts |

Placeholders in square brackets (`[KOD POCZTOWY]`, `[Imię i nazwisko]`,
`[LINK DO PLIKU NA DYSKU GOOGLE]`) render on the page as-is until replaced.
Documents with a placeholder `driveUrl` or `updated` render disabled with a
"Wkrótce" label. See `TODO.md` for the full open-items list.

### Facebook posts

`scripts/fetch-posts.mjs` runs before every `astro build` and writes
`src/data/posts.json` (consumed at build time) plus `public/data/posts.json`
(served publicly as the fallback for the next build).

Required secrets:
- `FB_PAGE_TOKEN` — repo **secret** (never a variable); long-lived Page access
  token for the association's Facebook Page.
- `FB_PAGE_ID` — repo **variable** (visible); currently `61567495885747`.

Graph API version is pinned in one constant (`GRAPH_VERSION` in the script).
Images on posts are downloaded at build time into `/data/posts/` so visitors'
browsers never hit Meta's CDN directly.

### Documents (Google Drive)

Paste any Drive share URL into `content/documents.json`. The build extracts
the file id and derives preview, open-in-tab, and download URLs. The Drive
iframe is **not** loaded on page load — visitors see a paper-style placeholder
with a "Pokaż podgląd" button that loads the iframe on click (Drive sets
cookies inside it). Without JavaScript, the list items are plain links to the
file on Drive.

## Deploy

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on:
- `push` to `main`
- `workflow_dispatch` (manual run)
- `schedule`: `23 * * * *` (hourly, off-the-hour)

> ⚠️ **60-day idle rule**: GitHub disables scheduled workflows after 60 days
> without repo activity. Any commit on `main` — a content edit counts — resets
> the clock. If the schedule has been paused, re-enable it in the Actions tab.

## Manual one-time steps

See the handoff `README.md` (now archived) for the full checklist. The
remaining ones are tracked in `TODO.md`:

1. Verify the domain for the GitHub organisation (adds a `_github-pages-challenge-…`
   `TXT` record at Squarespace).
2. Unhook Blogger from the custom domain.
3. Switch DNS at Squarespace to GitHub Pages (four `A` + four `AAAA` on `@`,
   `www` `CNAME` → `rod-nowe-wulpinskie-wzgorze.github.io`). Leave MX/SPF/DKIM/DMARC
   and the `panel` record alone.
4. Create the `FB_PAGE_TOKEN` secret and `FB_PAGE_ID` variable.
5. After DNS resolves, enable "Enforce HTTPS" in Pages settings.

## Repository layout

```
content/              editable JSON (board, documents, site, posts.sample)
public/               static assets served as-is (favicons, fonts, brand, CNAME)
scripts/              fetch-posts.mjs (runs before every build)
src/
  components/         Header, Footer, PostCard
  layouts/Base.astro  page shell (head, nav, footer)
  lib/                posts.ts, drive.ts — data helpers
  pages/              index, ogloszenia, dokumenty, zarzad, kontakt, systemy, 404
  styles/             tokens.css + global.css
.github/workflows/    deploy.yml
```

No analytics, no third-party scripts on initial load, no Meta SDK, no
embedded map. Fonts are self-hosted from `public/fonts/`.

## Do NOT touch

- `panel.nowewulpinskiewzgorze.org` — ISAD application lives there.
- Any MX/SPF/DKIM/DMARC records — Google Workspace mail depends on them.
