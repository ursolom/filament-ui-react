# Widgets components

18 components. Install the category with
`npx filament-ui-react add widgets` or import from
`filament-ui-react/components/widgets`.

- [AccountWidget](/ai/account-widget.md) — Account Widget dashboard widget from the Filament widgets system.
- [AnimatedStatValue](/ai/animated-stat-value.md) — StatsOverviewWidget + Stat — font-medium gray-500/400 with icon gray-400/500 gap-x-2; value text-3xl (30/36) font-semibold tracking-tight tabular-nums gray-950/white; description text-sm gray-500/400 flex gap-x-1, coloured variant --text +
- [BarChartWidget](/ai/bar-chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [BubbleChartWidget](/ai/bubble-chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [ChartSvg](/ai/chart-svg.md) — ChartSvg — client-side SVG renderer for..012. The original is Chart.js-backed/), but the spec does not pin a Chart.js version and its JS-renderer option defaults / type-specific
- [ChartWidget](/ai/chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [DoughnutChartWidget](/ai/doughnut-chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [FilamentInfoWidget](/ai/filament-info-widget.md) — Filament version + links (docs/GitHub), panels package, $sort=-2, kept for demo parity . https://filamentphp.com, version line under it, links Documentation (filamentphp.com/docs, Heroicon::BookOpen) and GitHub
- [LineChartWidget](/ai/line-chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [PieChartWidget](/ai/pie-chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [PolarAreaChartWidget](/ai/polar-area-chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [RadarChartWidget](/ai/radar-chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [ScatterChartWidget](/ai/scatter-chart-widget.md) — ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.
- [Stat](/ai/stat.md) — StatsOverviewWidget + Stat — font-medium gray-500/400 with icon gray-400/500 gap-x-2; value text-3xl (30/36) font-semibold tracking-tight tabular-nums gray-950/white; description text-sm gray-500/400 flex gap-x-1, coloured variant --text +
- [StatsOverviewWidget](/ai/stats-overview-widget.md) — Stats overview widget: columnSpan 'full' by default, optional heading/description above the inner stat grid.
- [TableWidget](/ai/table-widget.md) — Table Widget dashboard widget from the Filament widgets system.
- [Widget](/ai/widget.md) — Base widget wrapper): applies grid span/start, omits when canView is false, swaps in a same-span lazy placeholder while loading, and drives polling. Concrete widgets render their own card chrome inside.
- [WidgetGrid](/ai/widgets-widget-grid.md) — Dashboard widget grid): `.fi-wi` gap-6 grid; registry form sorts/filters/wraps definitions, children form trusts host composition.
