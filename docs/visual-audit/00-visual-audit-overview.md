# 00 — Visual audit overview (Pixel-Perfect Reconstruction)

Official: https://demo.filamentphp.com · Ours:
https://filament-ui-react.vercel.app/admin (+ /gallery/forms).
Pinned source: filament `5a081a5`, demo `c2e4808`.

| File | Area | Rows | PASS (source) | OPEN | FAIL |
|---|---|---|---|---|---|
| 01-dashboard.md | Dashboard | 9 | 6 | 1 | 2 |
| 02-sidebar-navigation.md | Sidebar/nav | 8 | 6 | 2 | 0 |
| 03-page-layouts.md | Page layouts | 6 | 5 | 1 | 0 |
| 04-resource-tables.md | Resource tables | 9 | 7 | 2 | 0 |
| 05-resource-forms.md | Resource forms | 10 | 10 | 0 | 0 |
| 06-infolists.md | Infolists | 5 | 2 | 3 | 0 |
| 07-modals-dialogs.md | Modals | 6 | 5 | 1 | 0 |
| 08-dropdowns-actions.md | Dropdowns/actions | 6 | 6 | 0 | 0 |
| 09-widgets-charts.md | Widgets/charts | 5 | 2 | 2 | 1 |
| 10-authentication.md | Auth | 6 | 5 | 1 | 0 |
| 11-app-panel.md | App panel | 5 | 5 | 0 | 0 |
| 12-responsive-behavior.md | Responsive | 6 | 3 | 2 | 1 |
| 13-interaction-states.md | Interaction | 8 | 8 | 0 | 0 |

Total 89 rows: 70 PASS (source-measured values equal), 15 OPEN,
4 FAIL (brand logo asset, Chart.js renderer x2, responsive screenshot
set). **100% pixel-perfect is NOT claimed**: browser-measured rows
(computed CSS + bounding boxes + screenshots both sides, same
viewport/DPR/state) still need to land from the parent browser
comparison / local headless run; each such finding updates its row
with measured px, delta, fix, after-screenshot ref, then PASS (browser).

Known remaining diffs with cause/impact:
- Brand logo: text mark vs official SVG — visible identity diff.
- Charts: SVG vs Chart.js (version/defaults UNVERIFIED in spec) —
  palette/legend/tension may differ; data shape kept for swap.
- Former TODO-VERIFY values resolved against pinned source; see
  `docs/todo-verify-resolution.md` (0 occurrences left in src/).
- Seed data differs (counts/names) — data, not shape; badge counts
  and rows will differ in screenshots by design.

## Browser comparison findings (parent, 1600x1009, estimates ±2-4px)

Baseline matches: sidebar 320, no topbar, content x352 pad32 w1216,
nav item h36 icon20 font14/20 r8, H1 30/36 700, button h36 px16 r8,
input h36-40 px12 r8, card r12 pad24 gap24, palettes match.

P0: Products images broken, missing 3 stat cards ~389x104, breadcrumb
missing, sidebar groups collapsed + ~92px spacing + double active, no
nav badges, visibility icon colors, Brand label, double-chevron sort,
US$ vs $, New product icon, filter badge 0, toolbar bands. Customers
row h210 vs 57, duplicate stacked actions, column-search placeholders.
Form grid rail 800+384 gap24, action bar sticky/reversed, date fields,
asterisks. Dropdown duplicates 7 vs 5 w224 h36, Adjust price modal
invisible vs 448x330.
P1: widget stats/charts/top-products/segments/scatter/flagged orders,
Welcome 32 vs 61 features + version, filters dropdown ~320 + Reset,
infolist dates/labels, relation tabs/badges/typo.
P2: auth gate (fixed Phase 7, undeployed at capture), user menu extras,
edit top offset 24-30, pagination text spacing.
Fix loop in progress; rows flip only after re-verify.

## Fix loop outcome (2026-12-21, awaiting browser re-capture)

Fixed in shared components/engine (tsc + 37 vitest + build green):
search inset x12/w296, wordmark logo, Demo User/DU seed, groups expanded
(storage key v2), single active nav, live badges, form rail 50fr/24fr
gap24, action bar inline left order, pagination spacing, user menu trim,
page py-8, action dedupe (products dropdown exactly Edit/Hide/Adjust
price/Adjust stock/Delete; customers Send email/Edit), Adjust price/stock
modal hosted outside dropdown (448px, amber, description, Save), inline
text record actions (~57px rows), image error tile, stat cards 104px,
breadcrumb, visibility green/red, Brand label, single sort chevron,
en-US $ formatting, no New icon, filter badge 0, filters dropdown 320 +
Reset, column-search blank placeholders, absolute Created/Last modified,
relation badges removed, New address singularize, Attach label, stat
descriptions/icons/sparklines, filled+dashed charts, legend bottom,
horizontal solid Top Products, solid multicolor segments, scatter r3
filled, flagged orders search/sort/pagination/ORD-, native filled date
range, Welcome 61 features, v5.12.3, plain FilamentInfo links, account
subline, panels.css cursor scoping, Badge keyboard activation.
Not reproduced/blocked: Price range filter (absent in src), toolbar
two-band (breadcrumb+stats bands restored only), exact Adjust modal copy,
exact Welcome row copy/order, ORD numbering/total seed values, palette
vs inline search (spec deviation recorded), required asterisks per-resource.
Status: FIXED-PENDING-RECAPTURE — not PASS (browser) until parent re-shoots.

## Round-2 recapture fixes (1600x1009)
Status: FIXED-PENDING-RECAPTURE unless noted. Font root cause: `--font-sans` only in Tailwind `@theme inline` (not emitted) so body fell back to system/Inter; now emitted in `:root` + body uses `--font-family` (Albert Sans on demo). Sidebar/home: 102x26 dotted-i wordmark, no header collapse chevron (footer affordance), plain platform META+K, nav icons 24px/1.5, group label 14/500 gray chevron-up expanded, badges min 26x24 pale blue, Product Categories, Demo User/DU 36px black avatar (legacy Admin migrated), warm border token. Data: list page keyed by slug (stale rows across resources was root cause of product names/em-dashes), grouped dropdown href anchors, header dedupe, picsum thumbnails + v2 migration. Widgets: real sparkline path, Last/Prior period, green Customer Growth, y labels, single-blue Top Products, VIP green. Filters: Products above-content-collapsible query-builder (live official wins over earlier dropdown spec), Customers column-search restored, flagged-orders chip removed. Welcome: exact 61 features from demo source, no outer inset, 68px pitch. Latency: skeleton first paint, min 100ms, fake-timer test. Login measured: card 514x448 p48 content418 logo122x28 inside heading24 gaps28/25 eye46/20, title 'Login - Filament Demo', dark #09090b/#18181b. Remaining FAIL: Chart.js renderer UNVERIFIED (SVG), brand logo asset text/SVG approximation, exact Adjust-modal copy, a11y queue in 13.

## Round-3 fixes (layout skeleton confirmed 100%: sidebar 320, container 1200, cards exact — root/container untouched)
Status: FIXED-PENDING-RECAPTURE. Logo pinned 120x27 (preflight max-width shrink in logo slot was cause), amber/orange gradient dark, dark-olive light, dotted-i; login logo same. H1 sm+ 32/700 explicit Albert Sans (source fi-header-heading text-2xl sm:text-3xl; user-perceived larger titles), Bunny Albert 400-700 verified + preload. Sidebar item 15/600, dark near-white #f9fafb; collapsed group chevron down. Search h36 literal META+K plain. Footer Collapse row removed (toggle in header), DU plain dark circle both modes, notifications badge data-driven. Login flex-basis card fix verified in code (514/p48), auth inputs/button h40. Sparkline degenerate series now wavy cubic path; skeleton min-100ms high-contrast bars first paint; filters above-toolbar compact bar Reset top-right text, no And/Or/Add-group; table search magnifier+placeholder; feature chips dark gray, Filters purple / Page pink accents; product thumb square; lazy fallback skeleton (no blank black edit paint). Data: headers bare relation (Customer/Department/...), budget $ formatted, progress bar, order date Dec 20 2026, tab badges from filtered set, employees nowrap rows. Tests: 58 vitest.

## Round-4 fixes
Status: FIXED-PENDING-RECAPTURE. Login card still 297/p24 measured:
root causes (1) >=640 `.fi-simple-card{padding-inline:3rem}` media
query sat BEFORE base `padding:3rem 1.5rem` shorthand in panels.css,
so shorthand won cascade -> p24; (2) `.fi-demo-auth` flex row made
`.fi-simple-layout` shrink-wrap as flex item and inner `flex:0 1
32.125rem` shrank to content. Fix: media query moved after base
rule; `.fi-simple-layout{inline-size:100%;flex:1 1 auto}`;
inner `width:min(514px,calc(100vw - 32px));flex:none`; CSS-order
assertion test (tests/round4-parity.test.tsx). Logo green
rgb(60,93,18)/glyph 117x19 -> light gradient #44403c->#78350f
(olive-brown/amber-900), dark amber/orange kept, glyph font 27
(cap ~24 in 27 box; auth logo 2rem). H1 32 -> 30/700 (text-3xl
source). Sidebar item 15/600 gray-800 -> 14/500 gray-600 light /
gray-300 dark (source label classes; lighter per user). Search
inset x12/w296 -> x10/w300. Dashboard loading spinner cards ->
gray skeleton bars unified with table skeleton. Filters bar:
label left, funnel+badge+chevron right end.

## Overnight (2026-12-21/22)
- Round-7 browser verify: login card/logo/focus ring/sidebar PASS; eye icon fixed (s- prefix parsing).
- Popups portal to top floating layer (8b1d450): select/date/color/dropdown no longer clipped under cards.
- Charts: real Chart.js renderer (ChartJs.tsx), SVG fallback only — closes Chart.js FAIL rows pending recapture.
- Next.js 16.5 shell + Go route.go API + Prisma schema; classic/smooth preserved; docs SSG/ISR.
Status: FIXED-PENDING-RECAPTURE for visual rows; never 100% claimed without browser evidence.

## All-pages browser comparison round (2026-12-22)

Root cause found first: Tailwind v4 automatic content detection skips
`node_modules`, and the demo CSS had no `@source` for the package, so
utility classes used inside package components were never generated in
the demo (80px product images, unstyled Split/Stack, compressed
geometry). Demo `src/index.css` now has
`@source "../node_modules/filament-ui-react/dist"` and the package
README documents it as required. Critical table geometry also moved
into shipped `tables.css` so it does not depend on utilities alone.
Demo primary Blue remains the documented override (not switched to
amber). All rows below are FIXED-PENDING-RECAPTURE unless noted;
100% parity is NOT claimed.

| Area | Finding | Status |
|---|---|---|
| Tables (04) | Compression instead of min-width + horizontal scroll; badge truncation; wrapping; date stacking | Fixed: table `min-width:max-content`, cells nowrap (wrap/layout opt-out), badge label no ellipsis, dates `Dec 22, 2026` single line, no auto calendar icon |
| Tables (04) | Product images 80px / rows 112 vs 40px / 64 | Fixed: shipped CSS pins image cell to 2.5rem; @source root cause |
| Tables (04) | Filters header bar vs funnel only | Fixed: above-content-collapsible collapsed = funnel trigger only; panel above content when open |
| Tables (04) | Column search blank | Fixed: individual search inputs placeholder "Search" |
| Tables (04) | Sort chevrons on every column | Fixed: chevron only on sorted column |
| Tables (04) | Row actions icon+text colored vs icon-only gray | Fixed: manage resources honour grouped ellipsis (Authors/Blog Categories/Departments); Brands toggle/edit gray icon buttons |
| Tables (04) | Authors card list vs table | Fixed: layout-only tables render no thead; Split/Stack shipped CSS; name weight medium (new ColumnDef.weight) |
| Tables (04) | Shortened headings/labels | Pending recapture: no shortened label text found in definitions; truncation root cause fixed above |
| Forms (05) | Simple create forms narrow | Fixed: hidden edit-only rail no longer reserves grid space |
| Forms (05) | Post create missing rail | Fixed per live browser (Image rail span 1); NOTE spec blog-posts.md §3.1 says single column — spec conflict, pending recapture |
| Forms (05) | Employee skills grid + inner section | Fixed: CheckboxList columns(5); tab fields render bare, no inner Section |
| Forms (05) | Segmented date inputs | Fixed: single `Dec 22, 2026` display, right calendar icon |
| Forms (05) | Order form column wraps | Fixed: city/state/zip one Grid(3) row via 6-column section |
| Forms (05) | Product edit upload compact row | Fixed pending recapture: preview img overlay (below); compact layout was already default |
| Forms (05) | Save before comments | Fixed: relation managers in slot after form footer |
| Dashboard (01/09) | Filter 2x2 | Fixed: container-query md:2 / xl:4 (2x2 at 1216px content) |
| Dashboard (09) | Stat wrap / icon alignment | Fixed: label/value/description nowrap, description icon centered shrink-0 |
| Dashboard (09) | HR chart series / Project Health | Fixed: per-bar fill colours for array datasets; headings/types/order already matched spec |
| Notifications (07) | Drawer style / relative time | Fixed: slide-over flush full-height; relative time weeks/months/years (Carbon-style) |
| Auth (10) | Login logo "filamer" | Text was already correct; glyphs were squeezed (textLength/font-size) — unsqueezed, pending recapture |
| Sidebar (02) | META+K vs ⌘K | Fixed to ⌘K (spec NAV-006 + live); earlier META+K rounds superseded |
| Sidebar (02) | Footer weights / collapse chevron | Fixed: notifications + user-menu 14px/500, collapse chevron lg (spacing was fixed by a460260) |
| Loading | Skeleton everywhere | Already fixed by a460260 + route-scoped loading: heading/filters immediate, skeleton only in data region; verified in code, pending recapture |
| Shared | OTP Ctrl/Cmd+A select-all | Fixed + tests: select-all highlight, Delete/Backspace clears all, typing replaces, paste full code, Delete/Home/End, positional digits |
| Shared | FileUpload PNG no thumbnail (dark-green panel) | Fixed pending browser recapture: undefined aspect-ratio options no longer passed to FilePond; real preview img overlays panel covering it; DOM test in tests/parity-fixes.test.tsx (FilePond add pipeline does not run under jsdom) |

Commits (local, not pushed): 3be4adf tables, f3d73b8 forms/upload,
b93dc0d shared/OTP. Demo definitions mirrored to
filament-ui-react-demo; tarball refreshed.

## Per-component matrix (2026-12-23)

`component-matrix.md` / `component-matrix.json` + `components/*.png`:
all 187 components screenshotted (189 at capture time; Livewire/LivewireField since removed — React-only product decision) (Playwright, 1440x900, light,
production tokens) from their curated docs-example fixtures, with
axe-core (wcag2a/aa + wcag21a/aa) and computed-style/geometry
assertions (tokens present, Inter, font on token scale, no
horizontal overflow, non-zero bbox). Regression pixel-diff vs the
previous run is recorded per component in the JSON; there is no
per-component PHP reference render in this repo, so no
ours-vs-official per-component diff is claimed. Reproduce:
`CHROMIUM_PATH=<chromium> node scripts/visual/component-matrix.mjs`.
Remaining axe nodes are enumerated in the matrix; color-contrast
leftovers are upstream palette parity surfaces (gray-400
placeholder, gray-500 notification body, primary-600 active topbar
label) documented in `docs/todo-verify-resolution.md`.
