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

## Round-2 recapture fixes (1600x1009)
Status: FIXED-PENDING-RECAPTURE unless noted. Font root cause: `--font-sans` only in Tailwind `@theme inline` (not emitted) so body fell back to system/Inter; now emitted in `:root` + body uses `--font-family` (Albert Sans on demo). Sidebar/home: 102x26 dotted-i wordmark, no header collapse chevron (footer affordance), plain platform META+K, nav icons 24px/1.5, group label 14/500 gray chevron-up expanded, badges min 26x24 pale blue, Product Categories, Demo User/DU 36px black avatar (legacy Admin migrated), warm border token. Data: list page keyed by slug (stale rows across resources was root cause of product names/em-dashes), grouped dropdown href anchors, header dedupe, picsum thumbnails + v2 migration. Widgets: real sparkline path, Last/Prior period, green Customer Growth, y labels, single-blue Top Products, VIP green. Filters: Products above-content-collapsible query-builder (live official wins over earlier dropdown spec), Customers column-search restored, flagged-orders chip removed. Welcome: exact 61 features from demo source, no outer inset, 68px pitch. Latency: skeleton first paint, min 100ms, fake-timer test. Login measured: card 514x448 p48 content418 logo122x28 inside heading24 gaps28/25 eye46/20, title 'Login - Filament Demo', dark #09090b/#18181b. Remaining FAIL: Chart.js renderer UNVERIFIED (SVG), brand logo asset text/SVG approximation, exact Adjust-modal copy, a11y queue in 13.

## Round-4 login card root cause
Measured ours 297px/p24 vs official 514/p48. Two causes: padding
media query before base shorthand (cascade loss) and flex
shrink-wrap of the layout inside .fi-demo-auth. Fixed as in
00 overview round-4; regression test asserts CSS order + pinned
514 width. Status FIXED-PENDING-RECAPTURE.

## Round-5 fixes
Measured ours card height 498 vs official 449: card padding-block
48->40, card gap 24->16, auth form gap 28->24, label 13/20
(-50 total, target ~448). Auth logo 106x22 -> 117x29 box, dark
gradient saturated #fbbf24/#f97316 -> pale muted gold
#fde68a/#fcd34d flat (sidebar stops + dot same). Required red
asterisk restored on Email address/Password (requiredDescription
removed on login), email autofocus, password eye icon in hidden
state (eye-slash when revealed). Status FIXED-PENDING-RECAPTURE.

## Round-6 fixes
Card width/side padding/labels/H1 PASS. Height 442 vs 449: padding-block 40->43.5 (+3.5 top/bottom). Logo pale/saturated yellow -> muted orange #fb923c->#f97316, auth glyph 108x27 -> ~111x30 (font 35, box 117x30). Autofocus ring missing: unlayered auth box-shadow overrode layered primitives focus-within ring; auth focus-within 2px primary-600/500 restored (danger when invalid). Eye outline 15x11 -> solid eye 20px gray. Status FIXED-PENDING-RECAPTURE.

> 2026-12-22 all-pages round: see 00-visual-audit-overview.md table (FIXED-PENDING-RECAPTURE unless noted).
