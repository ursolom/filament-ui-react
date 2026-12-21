# 12 — Responsive behavior

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Sidebar drawer | breakpoint | 1024 | 1024 | 0 | — | layout.css | — | pending | pending | pending | PASS (source) |
| 2 | Page padding | inline | 16/24/32 | same | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 3 | Heading | font step | 24 -> 30 @640 | same | 0 | — | layout.css | — | pending | pending | pending | PASS (source) |
| 4 | Table | stacked/scroll | internal scroll | implemented | — | — | tables.css | — | pending | pending | pending | OPEN |
| 5 | Screenshots 360/768/1280 | set | required | not captured | — | browser comparison pending | — | none | pending | pending | pending | FAIL |
| 6 | Touch targets | min size | 40+ checklist | not measured | ? | no evidence | components | none | pending | pending | pending | OPEN |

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
