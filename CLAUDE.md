# Brief: new website for Stowarzyszenie ROD „Nowe Wulpińskie Wzgórze”

You are building and deploying the association's public website. Every decision below was
made with the owner (Kacper, the association's IT administrator). Do not re-open decided
points; ask Kacper before deviating. Anything marked `[…]` is a placeholder that stays in the
content files until he fills it in (see `TODO.md`).

- **Repo:** https://github.com/ROD-Nowe-Wulpinskie-Wzgorze/main-website
- **Domain:** `nowewulpinskiewzgorze.org` (apex) + `www.` — registered at Squarespace, DNS stays there
- **Do NOT touch:** `panel.nowewulpinskiewzgorze.org` (the ISAD app), any MX / SPF / DKIM / DMARC records (Google Workspace mail)

## Decisions (final)

| Topic | Decision |
|---|---|
| Stack | **Astro** (static output), no UI framework, near-zero client JS |
| Hosting | **GitHub Pages**, deployed by GitHub Actions from `main` |
| DNS | Stays at Squarespace; Kacper adds the records himself (see README) |
| Language | **Polish only** (`<html lang="pl">`) |
| Look | **ISAD design system** (`design-system/`), light only, top navigation (not the ISAD sidebar) |
| Brand | Association logo in `brand/`; ISAD logo only on the Systems page |
| Photos | One garden photo on the home page only (slot until Kacper supplies it) |
| Announcements | **Facebook Page posts**, fetched at build time via Graph API (token in Actions secret); old posts stay on Blogger (archive link only, no import) |
| Documents | **Google Drive share links**, listed manually in `content/documents.json`, shown inline with Drive's preview frame |
| Open items | Ship with placeholders + `TODO.md`; nothing blocks the first deploy |

## Pages (match the mockup)

Reference: `design/mockup/*.dc.html` (inline-styled HTML; ignore the `<x-dc>`, `<sc-for>`,
`<sc-if>`, `<dc-import>` wrapper syntax and the `*Mobile.dc.html` wrappers — they only render
the same page at 390 px) and `design/screenshots/`. Port the layout, spacing, colours and copy
faithfully, but use design-system tokens (CSS custom properties), not hard-coded hex.

| Route | Source | Notes |
|---|---|---|
| `/` | `Main.dc.html` | Badge (`rod-nww-odznaka.svg`), eyebrow, h1, description, 2 CTAs, photo slot, 3 shortcut cards, 3 latest posts, bank-transfer card, duty-hours card |
| `/ogloszenia/` | `Ogloszenia.dc.html` | All fetched posts (paginate at 10: "Starsze ogłoszenia"), sidebar: follow-on-Facebook + archive link |
| `/dokumenty/` | `Dokumenty.dc.html` | List + preview pane (see Documents) |
| `/zarzad/` | `Zarzad.dc.html` | From `content/board.json` |
| `/kontakt/` | `Kontakt.dc.html` | From `content/site.json`; Google Maps embed loaded on click only ("Pokaż mapę", `site.json.mapsEmbedUrl`), plus "Otwórz w Mapach Google" and "Wyznacz trasę" link-outs |
| `/systemy/` | `Systemy.dc.html` | ISAD panel card + login steps from `site.json.panel` + screenshot slot |
| `404` | — | Simple Polish 404 in the same layout |

Shared: `Header` (logo mark 40 px + name, nav with active state = 3 px green bottom bar,
green "Panel ISAD" button) and `Footer` (white horizontal logo, contact, shortcuts, ©).
Below ~900 px the nav collapses to a menu button (`aria-expanded`, works without JS via
`<details>` or with a tiny inline script — your choice, must be keyboard-accessible).

## Design system rules (from `design-system/readme.md` — read it)

- Fonts: **Sofia Sans** (all text), **Black Ops One** only for the ISAD wordmark/letters.
  **Self-host** both from `design-system/fonts/` (subset to Latin + Latin Ext, woff2).
  No Google Fonts CDN (GDPR).
- Tokens: import `design-system/tokens/*.css`; use the semantic variables.
- No gradients, no emoji, no exclamation marks, Polish number/date formats (`26.08.2025`,
  `900 zł`, `0,45 zł`), tabular numerals for figures.
- Icons: Lucide, inlined SVG (only the handful the mockup uses).
- Corners 5/8/12 px, navy-tinted shadows, focus ring always visible.

## Announcements (Facebook)

- `scripts/fetch-posts.mjs` runs before `astro build`:
  `GET https://graph.facebook.com/<version>/<PAGE_ID>/posts?fields=message,created_time,permalink_url,full_picture&limit=50`
  with `FB_PAGE_TOKEN` (Actions secret) and `FB_PAGE_ID` (Actions variable; page id
  `61567495885747` — verify it is the Page id the API accepts). Use the current Graph API
  version (check Meta docs) and pin it in one constant.
- Writes `src/data/posts.json`. Skip posts with no `message`. Title = first line of the
  message; body = the rest, newlines preserved. Show date, a "Facebook" badge, body,
  "Zobacz wpis na Facebooku" → `permalink_url`. If `full_picture` exists, download it at
  build time into the build output (never hot-link Meta's CDN from visitors' browsers).
- **Fallback:** if the token is missing or the call fails, reuse the last published data from
  `https://nowewulpinskiewzgorze.org/data/posts.json` (the build must also emit that file);
  if that also fails, use `content/posts.sample.json` **only for local dev**. In CI, a failed
  fetch must still deploy (with the fallback) **and then fail the job** so GitHub emails
  the maintainers.
- Never log or commit the token. No Meta SDK, pixel, plugin or cookie on the site.

## Documents (Google Drive links)

- `content/documents.json`: `{ title, driveUrl, updated }`. Accept any Drive share URL
  form; extract the file id; derive
  `preview = https://drive.google.com/file/d/<id>/preview`,
  `open = https://drive.google.com/file/d/<id>/view`,
  `download = https://drive.google.com/uc?export=download&id=<id>`.
- Desktop: list on the left, preview pane on the right. Phone: list, then preview below.
- **Privacy:** do not load the Drive iframe on page load. Show the paper-style placeholder
  from the mockup with a "Pokaż podgląd" button; load the iframe on click (Google sets
  cookies inside it). One small script, progressive enhancement: without JS the list items
  are plain links to `open`.
- A placeholder `driveUrl` (`[…]`) renders the item disabled with "Wkrótce".

## GitHub Actions

`.github/workflows/deploy.yml`: triggers `push` to `main`, `workflow_dispatch`, and
`schedule` hourly (pick a non-zero minute, e.g. `23 * * * *`). Steps: checkout → setup Node
LTS → `npm ci` → fetch posts → `astro build` → `actions/upload-pages-artifact` →
`actions/deploy-pages`. Permissions: `pages: write`, `id-token: write`, `contents: read`.
Concurrency group `pages`, cancel-in-progress false.
Note: GitHub disables scheduled workflows after 60 days without repo activity — add a
README note for Kacper.

## SEO / meta / quality

- Favicons from `brand/favicon/` exactly as `brand/CZYTAJ.txt` says, plus `site.webmanifest`.
- `<title>` per page (`Dokumenty · ROD Nowe Wulpińskie Wzgórze`), meta description, Open
  Graph image (render a 1200×630 PNG from the horizontal logo on `--surface-page`).
- `sitemap.xml`, `robots.txt`. No analytics.
- Acceptance: Lighthouse ≥ 95 in all four categories on `/` and `/ogloszenia/` (mobile);
  no horizontal scroll at 360 px; zero third-party requests on initial load of any page;
  valid HTML; all text contrast ≥ 4.5:1; every interactive element reachable by keyboard.

## Repository layout (suggested)

```
content/            ← site.json, board.json, documents.json (editable by Kacper)
public/             ← favicons, fonts, logo SVGs, CNAME (nowewulpinskiewzgorze.org)
scripts/fetch-posts.mjs
src/components/     ← Header, Footer, PostCard, Card, Icon…
src/layouts/Base.astro
src/pages/          ← index, ogloszenia, dokumenty, zarzad, kontakt, systemy, 404
src/styles/         ← tokens (copied from design-system/tokens), global.css
.github/workflows/deploy.yml
README.md           ← how to edit content, secrets, DNS, the 60-day schedule caveat
```

## Order of work

1. Scaffold Astro, copy tokens/fonts/brand, build Header/Footer/Base layout.
2. Build all pages against `content/*.json` + `posts.sample.json`; compare with screenshots
   at 1280 px and 390 px.
3. Write `fetch-posts.mjs` with fallback; Drive link parsing; preview-on-click.
4. Workflow + Pages config (`gh api` to set Pages source = GitHub Actions and custom domain).
5. Push to a branch, open a PR, let Kacper review the preview build, then merge.
6. After Kacper confirms DNS is in place: enable "Enforce HTTPS", verify both apex and
   `www` serve the site over HTTPS, `www` redirects to the apex.

Ask Kacper before: creating secrets/variables (he pastes the token himself), changing any
org-level setting, merging to `main`, or anything involving DNS.
