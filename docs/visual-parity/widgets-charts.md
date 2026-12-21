# Visual parity — Widgets / charts

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Widget section padding | 24 | 24 | section p-6 | tokens | — | static | SOURCE-MATCH |
| Stats grid columns | default UNVERIFIED | spec inference | WIDGET-003 TODO | StatsOverviewWidget | — | none | OPEN |
| Chart.js defaults | version/tension/cutout UNVERIFIED | SVG renderer, same data shape | WIDGET-004 §13 | ChartWidget.tsx | — | none | BLOCKED-EVIDENCE |
| Account/FilamentInfo layout | blade copy TODO-VERIFY | implemented | WIDGET-014/015 | AccountWidget/FilamentInfoWidget | — | static | OPEN |
| Sparkline | per spec | SVG | WIDGET-003 | StatsOverviewWidget | — | static | SOURCE-MATCH |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
