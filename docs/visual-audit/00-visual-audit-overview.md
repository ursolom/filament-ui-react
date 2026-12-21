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
- TODO-VERIFY exact values (stat fonts, group label, striped shade,
  content-grid, icon/image entry defaults, auth copy) — cannot fix
  by guessing; need source/browser measurement.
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
