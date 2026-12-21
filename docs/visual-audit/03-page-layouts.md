# 03 — Page layouts

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Content | max-width | 1280 | 1280 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 2 | Simple layout | max-width | 512 | 512 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 3 | Heading | font | 24/32 -> 30/36 bold -0.025em | same | 0 | — | layout.css | — | pending | pending | pending | PASS (source) |
| 4 | Subheading | font/margin/max-w | 18/28, mt 8, 672 | same | 0 | — | layout.css | — | pending | pending | pending | PASS (source) |
| 5 | Breadcrumbs | visibility | hidden <640 | hidden <640 | 0 | — | layout.css | — | pending | pending | pending | PASS (source) |
| 6 | Page header CSS | exact metrics | UNVERIFIED §5 | implemented | ? | spec gap | layout.css | none | pending | pending | pending | OPEN |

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
