# 07 — Modals / dialogs

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Modal | z-index | 40/50 | 40/50 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 2 | Modal | motion | 300ms | 300ms | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 3 | Modal | widths | Width scale | fi-width-* | 0 | — | Modal.tsx | fidelity batch | pending | pending | pending | PASS (source) |
| 4 | Slide-over | height | 100dvh | 100dvh | 0 | — | primitives.css | fidelity batch | pending | pending | pending | PASS (source) |
| 5 | Footer button | padding/radius | 12/8, 8 | same | 0 | — | primitives.css | — | pending | pending | pending | PASS (source) |
| 6 | Focus trap | behavior | trapped, return focus | implemented | — | — | Modal.tsx | — | pending | pending | pending | OPEN |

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
