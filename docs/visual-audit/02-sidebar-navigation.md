# 02 — Sidebar navigation

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Sidebar | width | 320 | 320 | 0 | — | tokens --sidebar-width | — | pending | pending | pending | PASS (source) |
| 2 | Sidebar collapsed | width | 72 | 72 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 3 | Admin topbar | height | absent | absent | 0 | — | src/layout | — | pending | pending | pending | PASS (source) |
| 4 | Nav icon | size | 20 | 20 | 0 | — | tokens --icon-size-md | — | pending | pending | pending | PASS (source) |
| 5 | Nav item | font-size | 14 | 14 | 0 | — | navigation.css | — | pending | pending | pending | PASS (source) |
| 6 | Group label | font-size | ? | 13 | ? | exact TODO-VERIFY | layout.css | none | pending | pending | pending | OPEN |
| 7 | Mobile drawer | breakpoint | 1024 lg | 1024 | 0 | — | layout.css | — | pending | pending | pending | PASS (source) |
| 8 | Notifications badge | count | 8 (official seed) | live store count | data | seed differs by design | DemoApp chromeData | none — data, not shape | pending | pending | pending | OPEN |

## Capture protocol

Same viewport/zoom/DPR/state/scroll, fonts loaded, both sides:
official `https://demo.filamentphp.com` vs ours
`https://filament-ui-react.vercel.app/admin` (+ `/gallery/forms`).
Loop: Capture -> Compare -> Measure (DOM/computed CSS/bounding boxes,
screenshot overlay/pixel diff when tooling available) -> Identify ->
Fix (shared components/tokens only) -> Capture Again -> Verify.

## Honesty note

Rows marked `PASS (source)` were measured from pinned official source
CSS/PHP (`5a081a5`, file/class cited in the parity docs) vs this repo's
CSS values — equal values, but not yet browser-pixel-measured.
`PASS (browser)` requires an actual computed-style/bounding-box
measurement from the parent browser comparison or local headless run.
No row is marked Verified without one of those measurements.

## Browser findings 2026-12-21
Search x8 w312 vs x12 w296; Ctrl K vs META+K; palette vs inline;
logo blue F vs wordmark ~120x28; avatar Admin/A vs Demo User/DU;
groups collapsed + 92px spacing + double active; badges missing
(Products2 Orders157 Leave89 Expenses76 Projects5 Tasks35 Notif8).
Status: FIXING.

## Round-2 recapture fixes (1600x1009)
Status: FIXED-PENDING-RECAPTURE unless noted. Font root cause: `--font-sans` only in Tailwind `@theme inline` (not emitted) so body fell back to system/Inter; now emitted in `:root` + body uses `--font-family` (Albert Sans on demo). Sidebar/home: 102x26 dotted-i wordmark, no header collapse chevron (footer affordance), plain platform META+K, nav icons 24px/1.5, group label 14/500 gray chevron-up expanded, badges min 26x24 pale blue, Product Categories, Demo User/DU 36px black avatar (legacy Admin migrated), warm border token. Data: list page keyed by slug (stale rows across resources was root cause of product names/em-dashes), grouped dropdown href anchors, header dedupe, picsum thumbnails + v2 migration. Widgets: real sparkline path, Last/Prior period, green Customer Growth, y labels, single-blue Top Products, VIP green. Filters: Products above-content-collapsible query-builder (live official wins over earlier dropdown spec), Customers column-search restored, flagged-orders chip removed. Welcome: exact 61 features from demo source, no outer inset, 68px pitch. Latency: skeleton first paint, min 100ms, fake-timer test. Login measured: card 514x448 p48 content418 logo122x28 inside heading24 gaps28/25 eye46/20, title 'Login - Filament Demo', dark #09090b/#18181b. Remaining FAIL: Chart.js renderer UNVERIFIED (SVG), brand logo asset text/SVG approximation, exact Adjust-modal copy, a11y queue in 13.

### Sidebar size px table (source sidebar.css/icon.css vs ours after fix)
| Element | Official source | Ours |
|---|---|---|
| Sidebar width | --sidebar-width 320 | 320 |
| Header | h-16 (64) px-4, logo ms-3 | 64, px16, ms12 |
| Search | mx-3 mt-3 (x12 w296) | x12 w296 |
| Nav | px-6 py-8 gap-y-7, scrollbar-gutter stable | 24/32/28 stable |
| Groups | -mx-2 (item inset 16) | -8 (inset 16) |
| Group btn | p-2 gap-x-3, label 14/24 500 gray-500, h40 | same |
| Item btn | p-2 gap-x-3 rounded-lg, label 14/20 500 gray-700, h36 | same |
| Icon | size-5 (20) gray-400 | 20 |
| Badge | min 26x24 12px pale (measured) | same |
| Footer | mx-4 mb-3 pt-3 gap-y-3 border-t gray-950/5 | same |
Root scale bug was font fallback + item padding 6/12 + icon 24 + nav top 21; all corrected to source.

## Round-5 fixes
Sidebar logo glyph 126 -> textLength 111 in 120 box (target ~119);
dark logo stops pale gold #fde68a/#fcd34d. Dark inactive item
near-white semibold -> gray-400/500 (label inherits 14/500, was
15/600 override); dark group label gray-400 -> gray-300 (was
dimmer than official). Page H1 32px/459 wide -> 30px (~430,
official 429). Status FIXED-PENDING-RECAPTURE.

## Round-6 fixes
Home logo orange #fb923c->#f97316 stops/dot, glyph textLength 111->105 (~105 wide), brand inset ms 12->7 (glyph x33->x27), -2px block shift. Dark tones were inverted vs official: inactive item gray-400/500 -> gray-200/600 (near-white semibold), group label gray-300 -> gray-400 muted; light item gray-600 -> gray-700, group gray-500. Status FIXED-PENDING-RECAPTURE.

> 2026-12-22 all-pages round: see 00-visual-audit-overview.md table (FIXED-PENDING-RECAPTURE unless noted).
