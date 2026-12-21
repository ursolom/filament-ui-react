# 10 — Authentication

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Simple layout | max-width | 512 | 512 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 2 | Heading | font | 24/32 bold center | same | 0 | — | layout.css | — | pending | pending | pending | PASS (source) |
| 3 | Input | padding/font | 12/6, 14/24 | same | 0 | — | primitives.css | focus fix | pending | pending | pending | PASS (source) |
| 4 | Reveal icon | size | 20 | 20 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 5 | Copy/cooldown | text | TODO-VERIFY | implemented | ? | spec gap | AuthPages.tsx | none | pending | pending | pending | OPEN |
| 6 | Auth guard | deep link | login + return | login + returnTo | 0 | — | DemoApp.tsx | Phase 7 QA | pending | pending | pending | PASS (source) |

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
