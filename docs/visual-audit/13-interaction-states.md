# 13 — Interaction states

| # | Element / area | Property | Official (px) | Ours (px) | Delta | Root cause | Responsible file/component | Fix applied | Official screenshot | Ours screenshot | After screenshot | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Button hover/focus | ring/bg | primary ring 2px | same classes | 0 | — | primitives.css .fi-btn | — | pending | pending | pending | PASS (source) |
| 2 | Disabled | opacity/cursor | 0.7/default | 0.7/default | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 3 | Processing | cursor | wait | wait | 0 | — | actions/forms CSS | — | pending | pending | pending | PASS (source) |
| 4 | Input | cursor | text | text | 0 | — | forms CSS | — | pending | pending | pending | PASS (source) |
| 5 | Rich select disabled | cursor | not-allowed | not-allowed | 0 | — | forms.css | — | pending | pending | pending | PASS (source) |
| 6 | Motion | duration | 75ms controls, 300 overlay | same | 0 | — | tokens | — | pending | pending | pending | PASS (source) |
| 7 | Reduced motion | media query | 0.01ms durations | same | 0 | — | tokens.css:418 | — | pending | pending | pending | PASS (source) |
| 8 | Cursor global rule | none | none | none (33 scoped pointer rules) | 0 | — | all CSS | grep audit Phase 7 | pending | pending | pending | PASS (source) |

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

## Static a11y/cursor audit (Phase 7 child audit)
S1: closed mobile drawer tabbable; GlobalSearch aria-modal without trap/restore.
S2: panels.css broad cursor rule overrides processing/disabled; drawer focus
restore; modal background not inert; dropdown menu keyboard pattern; Badge
span role=button mouse-only; clickable rows mouse-only; white-on-semantic
button contrast (success 3.22, warning 3.19, prod amber 3.19, dark-hover
blue 2.64); badge tint text contrast; stacked table header loss; touch
targets <40px coarse. Contrast passes: body 19.9/17.7, muted 4.83/6.74,
nav 10.5/14, error 4.76/6.13. Fix queue after browser-findings batch.

## Round-2 recapture fixes (1600x1009)
Status: FIXED-PENDING-RECAPTURE unless noted. Font root cause: `--font-sans` only in Tailwind `@theme inline` (not emitted) so body fell back to system/Inter; now emitted in `:root` + body uses `--font-family` (Albert Sans on demo). Sidebar/home: 102x26 dotted-i wordmark, no header collapse chevron (footer affordance), plain platform META+K, nav icons 24px/1.5, group label 14/500 gray chevron-up expanded, badges min 26x24 pale blue, Product Categories, Demo User/DU 36px black avatar (legacy Admin migrated), warm border token. Data: list page keyed by slug (stale rows across resources was root cause of product names/em-dashes), grouped dropdown href anchors, header dedupe, picsum thumbnails + v2 migration. Widgets: real sparkline path, Last/Prior period, green Customer Growth, y labels, single-blue Top Products, VIP green. Filters: Products above-content-collapsible query-builder (live official wins over earlier dropdown spec), Customers column-search restored, flagged-orders chip removed. Welcome: exact 61 features from demo source, no outer inset, 68px pitch. Latency: skeleton first paint, min 100ms, fake-timer test. Login measured: card 514x448 p48 content418 logo122x28 inside heading24 gaps28/25 eye46/20, title 'Login - Filament Demo', dark #09090b/#18181b. Remaining FAIL: Chart.js renderer UNVERIFIED (SVG), brand logo asset text/SVG approximation, exact Adjust-modal copy, a11y queue in 13.
