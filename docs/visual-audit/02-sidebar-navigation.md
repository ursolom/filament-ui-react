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
