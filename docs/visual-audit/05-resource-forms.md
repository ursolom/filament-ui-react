# 05 — Resource forms

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Input | padding/font | 12/6, 14/24 | same | 0 | — | primitives.css .fi-input | — | pending | pending | pending | PASS (source) |
| 2 | Input | radius | 8 | 8 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 3 | Field | gap | 8 | 8 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 4 | Schema | gap | 24 / dense 12 | same | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 5 | Button | padding/radius/font/gap | 12/8, 8, 14, 6 | same | 0 | — | primitives.css .fi-btn | — | pending | pending | pending | PASS (source) |
| 6 | Focus | ring | single | single | 0 | — | forms CSS | fidelity batch | pending | pending | pending | PASS (source) |
| 7 | ColorPicker | SV area | 200 | 200 | 0 | — | ColorPicker.tsx | fidelity batch | pending | pending | pending | PASS (source) |
| 8 | Slider vertical | tooltip/cursor | left/grab | left/grab | 0 | — | Slider.tsx | fidelity batch | pending | pending | pending | PASS (source) |
| 9 | FileUpload | card layout | FilePond | FilePond | 0 | — | FileUpload.tsx | fidelity batch | pending | pending | pending | PASS (source) |
| 10 | Rich/Markdown | toolbar | TipTap/EasyMDE sets | same libs | 0 | — | editors | fidelity batch | pending | pending | pending | PASS (source) |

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
