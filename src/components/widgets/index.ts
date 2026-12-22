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
 * Charts render as client-side SVG (no chart library): the spec names
 * Chart.js but its version/option defaults are UNVERIFIED — see types.ts.
 * Parent integration: import './components/widgets/widgets.css' in
 * src/index.css and route /gallery/widgets → WidgetsGalleryPage.
 */

// Register this category's Heroicons (tree-shakeable named imports).
import './icon-registry';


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
export { Stat, StatsOverviewWidget, AnimatedStatValue, chartColorVars } from './StatsOverviewWidget';
export { TableWidget, type TableWidgetProps } from './TableWidget';
export { Widget, WidgetGrid, sortWidgets, useWidgetPolling } from './Widget';
export * from './types';
