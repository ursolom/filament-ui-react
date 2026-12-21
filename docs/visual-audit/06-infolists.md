# 06 — Infolists

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Section | padding | 24 | 24 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 2 | Entry | font | 14 | 14 | 0 | — | infolists.css | — | pending | pending | pending | PASS (source) |
| 3 | Grid | gap | 24 INFERRED | 24 | ? | inferred | tokens | none | pending | pending | pending | OPEN |
| 4 | Icon entry | size | UNVERIFIED | 12-32 tokens | ? | spec gap | IconEntry | none | pending | pending | pending | OPEN |
| 5 | Image entry | default size | UNVERIFIED | 40 | ? | spec gap | ImageEntry | none | pending | pending | pending | OPEN |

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
