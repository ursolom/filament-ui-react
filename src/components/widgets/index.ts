/**
 * Widgets barrel — 15/15 specs
 * WIDGET-001 Widget Overview / Dashboard Grid (WidgetGrid, sortWidgets)
 * WIDGET-002 Widget (base) (Widget, WidgetProps, useWidgetPolling)
 * WIDGET-003 StatsOverviewWidget + Stat
 * WIDGET-004 ChartWidget (base)
 * WIDGET-005 LineChartWidget
 * WIDGET-006 BarChartWidget
 * WIDGET-007 PieChartWidget
 * WIDGET-008 DoughnutChartWidget
 * WIDGET-009 PolarAreaChartWidget
 * WIDGET-010 RadarChartWidget
 * WIDGET-011 ScatterChartWidget
 * WIDGET-012 BubbleChartWidget
 * WIDGET-013 TableWidget
 * WIDGET-014 AccountWidget
 * WIDGET-015 FilamentInfoWidget
 *
 * Charts render with real Chart.js (^4.4.7 pinned upstream) via ChartJs,
 * SVG fallback when canvas is unavailable.
 * Parent integration: import './components/widgets/widgets.css' in
 * src/index.css and route /gallery/widgets → WidgetsGalleryPage.
 */

export { AccountWidget, type AccountWidgetProps, type AccountWidgetUser } from './AccountWidget';
export {
  BarChartWidget,
  BubbleChartWidget,
  ChartWidget,
  DoughnutChartWidget,
  LineChartWidget,
  PieChartWidget,
  PolarAreaChartWidget,
  RadarChartWidget,
  ScatterChartWidget,
} from './ChartWidget';
export { ChartSvg, type ChartSvgProps } from './ChartSvg';
export {
  FilamentInfoWidget,
  type FilamentInfoLink,
  type FilamentInfoWidgetProps,
} from './FilamentInfoWidget';
export { Stat, StatsOverviewWidget, AnimatedStatValue, chartColorVars, statsDefaultColumns } from './StatsOverviewWidget';
export { ChartJs, mergeChartOptions, withAlpha } from './ChartJs';
export { TableWidget, type TableWidgetProps } from './TableWidget';
export { Widget, WidgetGrid, sortWidgets, useWidgetPolling } from './Widget';
export * from './types';
