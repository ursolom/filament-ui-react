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

## Round-2 recapture fixes (1600x1009)
Status: FIXED-PENDING-RECAPTURE unless noted. Font root cause: `--font-sans` only in Tailwind `@theme inline` (not emitted) so body fell back to system/Inter; now emitted in `:root` + body uses `--font-family` (Albert Sans on demo). Sidebar/home: 102x26 dotted-i wordmark, no header collapse chevron (footer affordance), plain platform META+K, nav icons 24px/1.5, group label 14/500 gray chevron-up expanded, badges min 26x24 pale blue, Product Categories, Demo User/DU 36px black avatar (legacy Admin migrated), warm border token. Data: list page keyed by slug (stale rows across resources was root cause of product names/em-dashes), grouped dropdown href anchors, header dedupe, picsum thumbnails + v2 migration. Widgets: real sparkline path, Last/Prior period, green Customer Growth, y labels, single-blue Top Products, VIP green. Filters: Products above-content-collapsible query-builder (live official wins over earlier dropdown spec), Customers column-search restored, flagged-orders chip removed. Welcome: exact 61 features from demo source, no outer inset, 68px pitch. Latency: skeleton first paint, min 100ms, fake-timer test. Login measured: card 514x448 p48 content418 logo122x28 inside heading24 gaps28/25 eye46/20, title 'Login - Filament Demo', dark #09090b/#18181b. Remaining FAIL: Chart.js renderer UNVERIFIED (SVG), brand logo asset text/SVG approximation, exact Adjust-modal copy, a11y queue in 13.

> 2026-12-22 all-pages round: see 00-visual-audit-overview.md table (FIXED-PENDING-RECAPTURE unless noted).
