# 08 — Dropdowns / actions

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Dropdown | z-index | 20 | 20 | 0 | — | tokens --z-dropdown | — | pending | pending | pending | PASS (source) |
| 2 | Action button | padding/radius | 12/8, 8 | same | 0 | — | primitives.css | — | pending | pending | pending | PASS (source) |
| 3 | Confirmation | lifecycle | confirm->run | same | 0 | — | Action.tsx | unit-tested | pending | pending | pending | PASS (source) |
| 4 | Validation | modal stays open | yes | yes | 0 | — | Action.tsx | unit-tested | pending | pending | pending | PASS (source) |
| 5 | Menu item | cursor | pointer | pointer | 0 | — | navigation/actions CSS | — | pending | pending | pending | PASS (source) |
| 6 | Disabled | cursor/opacity | default / 0.7 | default / 0.7 | 0 | — | tokens --opacity-disabled | — | pending | pending | pending | PASS (source) |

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
