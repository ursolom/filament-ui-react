# 01 — Dashboard

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Page heading | font-size/line-height | 24/32, sm+ 30/36 | 24/32, sm+ 30/36 | 0 | — | src/layout/layout.css | — | pending | pending | pending | PASS (source) |
| 2 | Content | max-width | 1280 | 1280 | 0 | — | src/tokens/tokens.css | — | pending | pending | pending | PASS (source) |
| 3 | Page | padding inline | 16/24/32 | 16/24/32 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 4 | Page | padding block | 32 | 32 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 5 | Widget grid | gap | 24 | 24 | 0 | — | tokens --schema-gap | — | pending | pending | pending | PASS (source) |
| 6 | Section | padding/radius | 24 / 12 | 24 / 12 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 7 | Stat widget | font sizes | spec | spec classes | ? | exact px TODO-VERIFY | widgets.css | none | pending | pending | pending | OPEN |
| 8 | Charts | palette/legend/tension | Chart.js UNVERIFIED | SVG | ? | upstream version unknown | ChartWidget.tsx | none | pending | pending | pending | FAIL (blocked evidence) |
| 9 | Brand logo | asset | SVG logo | text mark | — | logo files absent | DemoApp.tsx | none | pending | pending | pending | FAIL |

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
Stats missing description/icon/sparkline; charts outline vs filled+
dashed prior, legend position, axis labels; Top Products orientation;
Segments/Distribution solid multicolor; scatter filled small; Flagged
orders search/pagination/ORD-/Total; Welcome 32 vs 61 features,
v5.x vs v5.12.3, Demo User subline. Status: FIXING.
