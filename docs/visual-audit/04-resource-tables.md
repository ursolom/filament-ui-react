# 04 — Resource tables

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Header cell | padding | 8/12, edges 16, sm+ 24 | same | 0 | — | tables.css | — | pending | pending | pending | PASS (source) |
| 2 | Header cell | font | 14/20 w500 | same | 0 | — | tables.css | — | pending | pending | pending | PASS (source) |
| 3 | Cell | font | 14/24 | 14/24 | 0 | — | tables.css | — | pending | pending | pending | PASS (source) |
| 4 | Search | debounce | 500ms | 500ms | 0 | — | DataTable.tsx | — | pending | pending | pending | PASS (source) |
| 5 | Striped row | shade | UNVERIFIED | hover-fill | ? | spec gap | tables.css | none | pending | pending | pending | OPEN |
| 6 | Content grid | metrics | UNVERIFIED | inferred | ? | spec gap | tables.css | none | pending | pending | pending | OPEN |
| 7 | Sort header | cursor | pointer | pointer | 0 | — | tables.css | — | pending | pending | pending | PASS (source) |
| 8 | Reorder handle | cursor | move | move | 0 | — | tables.css | — | pending | pending | pending | PASS (source) |
| 9 | Loading | skeleton | table skeleton | skeleton + 100ms simulated latency | 0 | — | engine.tsx + latency.ts | Phase 7 latency | pending | pending | pending | PASS (source) |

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

## Browser findings 2026-12-21 (1600x1009)
Products: images broken; 3 stat cards missing; breadcrumb missing;
visibility icons; Brand name->Brand; double-chevron; US$->$; New
product icon; filter badge 0; toolbar two-band. Customers row 210 vs
57; duplicate stacked actions vs inline Send email/Edit; column-search
placeholders vs blank. Filters inline full-width vs dropdown ~320;
extra Price range; Clear all vs Reset. Status: FIXING.
