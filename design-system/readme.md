# ISAD Design System

**ISAD** — *Internetowy System Administrowania Działkami* — is a modern, secure management system for **ROD associations** (rodzinne ogrody działkowe — Polish allotment-garden associations). It covers the association's whole record-keeping surface in modules: fiscal data and dues, plot and member registers, personal data, statistics and reporting. The tone it aims for is confident and institutional but light — a system a volunteer board treasurer trusts with sensitive data and can still use on a Tuesday evening.

The name is used two ways: **ISAD** alone as the product name in all UI, and the full expansion as a descriptor line under the wordmark on login, print and formal documents. Never translate the expansion; never abbreviate it further.

**Language: Polish** (confirmed by the client). All product copy, labels, statuses and reports are Polish; documentation and code identifiers are English.

## Sources this system was built from

Everything here derives from the material supplied by the user; nothing was imported from a codebase or Figma file.

- `uploads/unnamed.png` — the ISAD logo mark (200×200 PNG, opaque white background). Copied to `assets/logo-isad.png`.
- `uploads/Black_Ops_One,Sofia_Sans/` — Google Fonts download: **Black Ops One** (static TTF) and **Sofia Sans** (variable + static TTFs). The variable files are copied to `assets/fonts/` with their OFL licences.
- Written brief: "a modern and secure system for managing ROD associations. Modules ranging from fiscal data to statistics and personal information. The system evokes confidence and modernism while being light." Palette direction: "formal palette, based on shades of dark blue with complementary greens and earthly-oranges for accents."

**No product screens, codebase, or Figma file were provided.** The component inventory and the UI kit are therefore an authored interpretation of the brief, not a recreation of an existing interface. Treat them as a proposal to correct, not as ground truth.

## Brand assets

- `assets/logo-isad.png` — the mark **as originally supplied**: the letters I S A D set 2×2 in outlined (hairline) letterforms, alternating navy blue and green. The outline construction is the brand's single strongest visual idea: openness and precision rather than a solid block. Kept for reference.
- `assets/logo-isad-2026.svg` + `components/brand/LogoMark.jsx` — the **redrawn mark**: the same 2×2 layout and green/navy diagonal, now set in Black Ops One so the mark and the wordmark share one skeleton. Outline above 32px, solid below; `tone="light"` for the navy shell, `tone="dark"` for single-colour print. The SVG is text-based and needs the Black Ops One webfont — convert text to outlines before handing it to anything that cannot load fonts (favicon generators, print vendors).
- **Gap:** the original supplied mark exists only as an opaque-white raster, which is why the redraw exists. If the association has a canonical vector original, it should replace both.

## Content fundamentals

**Language.** The product UI is written in **Polish** — confirmed by the client, and the domain (ROD, działka, składka, uchwała) has no natural English equivalent. Documentation and code identifiers are English. All sample copy in this system is Polish.

**Register.** Formal but not bureaucratic. The system addresses the user with the impersonal/infinitive form rather than familiar *ty*: "Zaksięguj wpłatę", "Dodaj działkę", "Eksport CSV". It never says *my* ("we") on the user's behalf, and never uses the association's voice to editorialise.

**Casing.** Sentence case for everything readable — headings, labels, buttons, dialog titles ("Zaksięguj wpłatę", not "Zaksięguj Wpłatę"). UPPERCASE with wide tracking is reserved for two roles only: eyebrow labels above a section and status badges ("OPŁACONE", "ZALEGŁOŚĆ").

**Labels name things, buttons name actions.** A field label is a noun phrase — "Numer działki", "Powierzchnia", "Typ płatnika" — never an instruction ("Wpisz numer działki"). A button is a verb in the imperative — "Zatwierdź", "Zaksięguj", "Usuń".

**Numbers are the content.** Money and counts are always Polish-formatted: space as thousands separator, comma as decimal, unit after the figure — `184 320 zł`, `82,4%`, `312 m²`. Dates are `14.08.2026`; periods are `2026-Q3`. Figures are set in tabular numerals so columns align.

**Messages state fact, then consequence.** "Termin składek za 12 dni. Zaległości mają 34 działki." Two short sentences beat one long one. Errors say what is wrong and what shape is expected: "Nieprawidłowy format NIP." Empty states say what is missing and what will fill it: "Uchwały pojawią się tutaj po zatwierdzeniu przez zarząd."

**No emoji.** Not in UI, not in notifications, not in reports. The system holds personal and financial records; emoji undercut that. No exclamation marks either.

## Visual foundations

**Palette.** Three families over cool neutrals. **Navy** (`--navy-500 #2455A6` action, `--navy-900 #0B1B3A` shell) is the institutional core: the app shell, primary buttons, headings, links, the first data series. **Garden green** (`--green-600 #2E7D46`) is the complement and carries positive meaning — settled dues, approvals, the active-nav marker, switch-on, positive deltas. **Clay** (`--clay-600 #C4712F`) is the earthy accent: deadlines, attention states, the third data series; it is never a primary action. Red (`--red-600`) exists only for destructive actions and overdue records. Neutrals are navy-tinted throughout — there is no pure grey and no pure black anywhere in the system.

**Type.** Two faces. **Sofia Sans** does all the work: a compact humanist grotesque that stays legible at 13–14px in dense tables and still has authority at 32px. **Black Ops One** is restricted to the ISAD wordmark and the occasional oversized year numeral — it is a display face and would read as aggressive in running text. Scale is a 1.25 ratio off 16px, rounded to whole px (13/14/16/18/21/26/32/40/52/68). Body line-height 1.5; headings 1.25; prose capped at 68ch.

**Backgrounds.** Flat colour only. The page is a faintly tinted `#F7F9FC`, cards are white, the shell is navy 900. **No gradients, no photography, no illustration, no texture, no pattern.** Where a page needs air it gets whitespace, not decoration. The only large colour field in the product is the navy sidebar.

**Cards.** White, 1px `--border-subtle` hairline, 8px radius, and a shadow so shallow it reads as a lift rather than a float (`--shadow-xs`). Headers are separated by a hairline, footers by a hairline over a sunken `#EDF1F7` strip. Cards never nest with the same treatment — an inner panel goes flat.

**Corners.** Restrained and differentiated by role: 3px on tags, 5px on controls, 8px on cards, 12px on modals. Pills are reserved for status badges and switch tracks, so a pill shape always means "state", never "button".

**Elevation.** Four steps, all built from navy-tinted rgba (`rgb(11 27 58 / …)`) — never black. Low and wide: cards `xs`, dropdowns/hover `md`, modals and toasts `lg`. Pressing a raised control removes its shadow.

**Interaction states.** Hover darkens by one ramp step (navy 500 → 600) on filled controls, and tints the background on quiet ones (ghost → `--navy-100`, table row → `--ink-50`). Press darkens one further step and drops the shadow — **nothing scales, nothing translates on press.** Focus is a 3px navy halo (`--shadow-focus`) plus a 1.5px brand border on inputs; focus is never removed. Disabled is 45% opacity with `not-allowed`.

**Motion.** Short and functional. 140ms for control states, 220ms for dialogs/toasts/drawers (an 8px rise plus fade), 360ms for progress fills and chart draw-in. Easing is `cubic-bezier(.2,0,.2,1)`. There is no bounce, no spring, no looping animation, no skeleton shimmer — a system holding financial records should not appear playful while it waits.

**Transparency and blur.** Used twice only: the modal overlay (navy at 55% with a 2px blur behind it) and the sticky topbar when content scrolls under it. Never on cards, never on text backgrounds.

**Layout.** Fixed 248px navy sidebar, 60px sticky topbar, fluid content area with 32px gutters and a 1240px max content width. Tables run full width of their card. Density: 32/38/46px row heights, 12×16px table cells, 20px card padding, all on a 4px grid.

**Accents, not borders-as-decoration.** A 3px bar means state and only state: the active sidebar item and the tone bar on a toast/alert. Coloured left borders are never applied to cards for decoration.

## Iconography

**Lucide**, 16px default, 1.5–2px stroke, no fill. This is a **substitution and needs confirming** — no icon set was supplied with the brief. Lucide was chosen because its thin, open, geometric strokes are the closest widely available match to the outlined construction of the ISAD mark.

- Icons are consumed through one component, `Icon`, which masks the official Lucide SVG with `currentColor` (`components/core/Icon.jsx`) — so an icon always inherits its context's colour and is never hand-drawn or re-pathed.
- Delivery is CDN (`unpkg.com/lucide-static@0.544.0/icons/<name>.svg`). For an offline or production build, vendor the used subset into `assets/icons/`.
- Sizes in use: 14 (dense tables), 16 (default — buttons, nav, inline), 18–20 (page headers), 22–24 (empty states).
- Module glyphs: `layout-dashboard` Pulpit · `map` Działki · `users` Użytkownicy · `id-card` Dane osobowe · `wallet` Składki · `chart-column` Statystyki · `file-text` Uchwały · `settings` Ustawienia.
- No emoji, no Unicode symbols standing in for icons (the one exception is `×` inside a removable Tag). No PNG icons, no icon font.

## Index

Root files:

- `styles.css` — the single entry point consumers link; `@import` lines only.
- `tokens/` — `fonts.css` (@font-face), `colors.css`, `typography.css`, `space.css`, `shape.css` (radius, stroke, elevation, motion, z-index), `base.css` (element resets).
- `components/isad-components.css` — the presentation classes the React components apply.
- `thumbnail.html` — homepage tile. `SKILL.md` — portable skill wrapper.
- `assets/` — `logo-isad.png` (original), `logo-isad-2026.svg` (redraw), `fonts/` (Black Ops One + Sofia Sans variable TTFs and OFL licences).
- `guidelines/` — 20 foundation specimen cards (Colors, Type, Spacing, Brand).
- `apps-script/` — handoff package for reconciling the existing Google Apps Script app with this system: `IsadStyles.html` (the whole system as one HtmlService include) and `README.md` (the reconcile procedure, plain-HTML markup crib, and the rules no stylesheet can enforce). **Start here for Claude Code.**
- `ui_kits/isad-app/` — click-through recreation of the ISAD application (login, pulpit, działki, składki, statystyki). See its own `README.md`.

### Components

Every component is `<Name>.jsx` + `<Name>.d.ts` + `<Name>.prompt.md`, with one `@dsCard` HTML per directory.

- `components/core/` — **Button**, **IconButton**, **Icon**, **Card** (with **CardHeader**, **CardBody**), **Badge**, **Tag**, **Metric**, **ProgressBar**
- `components/brand/` — **LogoMark**, **LogoLockup**
- `components/forms/` — **Input**, **Textarea**, **Select**, **Checkbox**, **Radio**, **Switch**
- `components/data/` — **DataTable**, **Pagination**
- `components/feedback/` — **Alert**, **Toast**, **Dialog**, **Tooltip**, **EmptyState**
- `components/navigation/` — **SidebarNav**, **Tabs**, **Breadcrumbs**

Because no source defined an inventory, this is an authored standard set sized to a records-and-figures product: registers (DataTable, Pagination), figures (Metric, ProgressBar), record status (Badge), data entry (the forms group), and the module shell (SidebarNav, Tabs, Breadcrumbs). **Intentional addition:** `Icon`, a thin wrapper over the Lucide set, so no screen ever inlines its own SVG.

### Not yet built

- Modules with no designed screens: Użytkownicy, Dane osobowe, Uchwały, Ustawienia. The UI kit shows an explicit empty state for these rather than inventing layouts.
- No slide template was supplied, so no sample slides exist.
