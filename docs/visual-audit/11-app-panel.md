# 11 — App panel

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Topbar | height | 64 | 64 | 0 | — | tokens | fidelity batch | pending | pending | pending | PASS (source) |
| 2 | Sidebar | width | 320/72 | 320/72 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 3 | Tenant menu | anatomy | NAV-007 | same classes | 0 | — | TenantMenu.tsx | fidelity batch | pending | pending | pending | PASS (source) |
| 4 | Settings | body | empty | empty | 0 | — | DemoApp.tsx | — | pending | pending | pending | PASS (source) |
| 5 | Unknown route | handling | 404 | in-shell 404 | 0 | — | DemoApp.tsx | Phase 7 QA | pending | pending | pending | PASS (source) |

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
