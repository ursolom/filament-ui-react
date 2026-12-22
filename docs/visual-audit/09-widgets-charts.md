# 09 — Widgets / charts

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Widget section | padding | 24 | 24 | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 2 | Stats grid | columns | UNVERIFIED default | inferred | ? | spec gap | StatsOverviewWidget | none | pending | pending | pending | OPEN |
| 3 | Charts | renderer | Chart.js | SVG | — | version UNVERIFIED | ChartWidget.tsx | none | pending | pending | pending | FAIL (blocked evidence) |
| 4 | Account/FilamentInfo | layout/copy | TODO-VERIFY | implemented | ? | spec gap | widgets | none | pending | pending | pending | OPEN |
| 5 | Loading | placeholder | lazy placeholder | LoadingSection + 100ms latency | 0 | — | dashboards.tsx | Phase 7 latency | pending | pending | pending | PASS (source) |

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

> 2026-12-22 all-pages round: see 00-visual-audit-overview.md table (FIXED-PENDING-RECAPTURE unless noted).
