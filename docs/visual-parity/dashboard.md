# Visual parity — Dashboard (Welcome / Shop / HR)

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Page heading font-size / line-height | 24/32, sm+ 30/36 | 24/32, sm+ 30/36 | page header text-2xl sm:text-3xl | src/layout/layout.css .fi-layout-header-heading | — | static CSS | SOURCE-MATCH |
| Content max-width | 1280 (max-w-7xl) | 1280 | Width::SevenExtraLarge | tokens --content-max-width 80rem | — | static | SOURCE-MATCH |
| Page padding inline | 16 / md 24 / lg 32 | 16/24/32 | px-4 md:px-6 lg:px-8 | tokens --page-padding-inline-* | — | static | SOURCE-MATCH |
| Page padding block | 32 (py-8) | 32 | py-8 | tokens --page-padding-block | — | static | SOURCE-MATCH |
| Widget grid gap | 24 (gap-6) | 24 | schema gap-6 | tokens --schema-gap | — | static | SOURCE-MATCH |
| Section padding | 24 (p-6), compact 16 | 24/16 | section p-6 | tokens --section-padding* | — | static | SOURCE-MATCH |
| Section radius | 12 (rounded-xl) | 12 | rounded-xl | tokens --radius-surface | — | static | SOURCE-MATCH |
| Stat value / label | per StatsOverview spec | same classes fi-wi-stats-overview-stat-* | widgets.css | src/components/widgets/widgets.css | — | static; exact font px TODO-VERIFY | OPEN |
| Chart palette/legend | Chart.js defaults UNVERIFIED | SVG, pale 50/500 mapping | spec WIDGET-004 §13 | ChartWidget.tsx | — | none | BLOCKED-EVIDENCE |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
