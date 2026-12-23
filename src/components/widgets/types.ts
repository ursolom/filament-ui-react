/**
 * Widgets — shared contracts
 * WIDGET-001 (overview/dashboard grid), WIDGET-002 (Widget base),
 * WIDGET-003 (StatsOverviewWidget + Stat), WIDGET-004 (ChartWidget base),
 * WIDGET-005..012 (line/bar/pie/doughnut/polarArea/radar/scatter/bubble),
 * WIDGET-013 (TableWidget), WIDGET-014 (AccountWidget),
 * WIDGET-015 (FilamentInfoWidget).
 *
 * Specs: 03-components/widgets/*.md. Original: PHP/Blade/Livewire widgets
 * (packages/widgets + panels built-ins) rendered with Chart.js.
 *
 * Charts render with real Chart.js (pinned ^4.4.7 in filament
 * package.json:81; legend position bottom, chart.js:24) via ChartJs.tsx,
 * with ChartSvg as the no-canvas fallback. Unknown Chart.js options pass
 * through (deep-merged over Filament defaults).
 */

import type { ReactNode } from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import type {
  ColumnSpan,
  ColumnStart,
  ColumnsConfig,
} from '../schemas/types';

export type { ColumnSpan, ColumnStart, ColumnsConfig };

/* ------------------------------------------------------------------ */
/* WIDGET-002 — Widget (base)                                          */
/* ------------------------------------------------------------------ */

/**
 * Base props every widget accepts (WIDGET-002 §10 React guidance:
 * `WidgetProps { columnSpan?, columnStart?, sort?, lazy? }`).
 * Defaults VERIFIED (WIDGET-001 §5): columnSpan 1 (StatsOverview 'full'),
 * sort -1 (Account -3, FilamentInfo -2), polling interval '5s' where used,
 * lazy placeholder keeps the same span.
 */
export interface WidgetProps {
  /** int | 'full' | responsive array (WIDGET-001 §4). Default 1. */
  columnSpan?: ColumnSpan;
  columnStart?: ColumnStart;
  /** static $sort; getSort() default -1 (WIDGET-001 §5 VERIFIED). */
  sort?: number;
  /** CanBeLazyLoaded: render placeholder (same span) until content ready. */
  lazy?: boolean;
  /** Show the lazy/loading placeholder instead of content. */
  isLoading?: boolean;
  /** canView() === false → widget omitted entirely (WIDGET-002 §7). */
  canView?: boolean;
  /**
   * CanPoll: refresh in place on an interval. Original default '5s'
   * (WIDGET-001 §5 VERIFIED) — pass `true` for 5000ms or an explicit ms.
   */
  pollingInterval?: boolean | number;
  /** Called on each poll tick (host refetches / updates data). */
  onPoll?: () => void;
  className?: string;
  children?: ReactNode;
}

/** CanPoll default interval '5s' (WIDGET-001 §5 VERIFIED). */
export const DEFAULT_POLLING_INTERVAL_MS = 5000;
/** Widget::getSort() default (WIDGET-001 §5 VERIFIED). */
export const DEFAULT_WIDGET_SORT = -1;
/** AccountWidget $sort (WIDGET-014 §5 VERIFIED). */
export const ACCOUNT_WIDGET_SORT = -3;
/** FilamentInfoWidget $sort (WIDGET-015 §5 VERIFIED). */
export const FILAMENT_INFO_WIDGET_SORT = -2;

/* ------------------------------------------------------------------ */
/* WIDGET-001 — Widget Overview / Dashboard Grid                       */
/* ------------------------------------------------------------------ */

/**
 * One registered widget in a dashboard grid (WIDGET-001 §10 React guidance:
 * widget registry { component, columnSpan, sort, lazy, pollInterval }).
 * `make(properties)` parameterized instances map to distinct registry rows.
 */
export interface WidgetDefinition {
  id: string;
  /** Rendered widget node (already composed by the host). */
  content: ReactNode;
  columnSpan?: ColumnSpan;
  columnStart?: ColumnStart;
  sort?: number;
  lazy?: boolean;
  isLoading?: boolean;
  /** canView() === false → omitted from the grid (WIDGET-001 §7). */
  canView?: boolean;
  pollingInterval?: boolean | number;
  onPoll?: () => void;
}

export interface WidgetGridProps {
  /**
   * Grid columns per page. Dashboard::getColumns() = 2
   * (panels Pages/Dashboard.php:72-75).
   */
  columns?: ColumnsConfig;
  /** Registry form: sorted by `sort`, canView-filtered, span-wrapped. */
  widgets?: WidgetDefinition[];
  /** Children form: host composes <Widget> wrappers itself. */
  children?: ReactNode;
  className?: string;
}

/* ------------------------------------------------------------------ */
/* WIDGET-003 — StatsOverviewWidget + Stat                             */
/* ------------------------------------------------------------------ */

/**
 * One KPI stat card (WIDGET-003 §9/§10:
 * `Stat::make(label, value)->description()->descriptionIcon()->color()
 * ->chart([...])->url()`).
 */
export interface StatDef {
  label: ReactNode;
  value: ReactNode;
  /** Label-row icon (gray-400/500, WIDGET-003 §5 VERIFIED). */
  icon?: IconName;
  description?: ReactNode;
  descriptionIcon?: IconName;
  /** descriptionIcon(position: before|after) (WIDGET-003 §6). Default before. */
  descriptionIconPosition?: 'before' | 'after';
  /**
   * Stat color: colours the description text/icon and, unless chartColor is
   * set, the sparkline (WIDGET-003 §5/§6). Default gray description.
   */
  color?: FilamentColor;
  /** Sparkline data pinned to the card bottom, h-6 (WIDGET-003 §5 VERIFIED). */
  chart?: number[];
  /** Sparkline colour override (chartColor, WIDGET-003 §6). */
  chartColor?: FilamentColor;
  /** url() makes the whole card a link (WIDGET-003 §6). */
  href?: string;
  openUrlInNewTab?: boolean;
  onClick?: () => void;
  /** Loading placeholder value (text-3xl font-medium gray, WIDGET-003 §7). */
  placeholder?: boolean;
  className?: string;
}

export interface StatsOverviewWidgetProps extends WidgetProps {
  stats: StatDef[];
  heading?: ReactNode;
  description?: ReactNode;
  /**
   * Inner grid columns config. Default per StatsOverviewWidget::
   * getColumns(): @xl 3, or 4 when count >= 4 and count % 3 === 1.
   */
  columns?: ColumnsConfig;
}

/* ------------------------------------------------------------------ */
/* WIDGET-004..012 — ChartWidget + typed subclasses                    */
/* ------------------------------------------------------------------ */

/** Chart.js type strings fixed by each subclass getType() (VERIFIED). */
export type ChartType =
  | 'line' // WIDGET-005
  | 'bar' // WIDGET-006
  | 'pie' // WIDGET-007
  | 'doughnut' // WIDGET-008
  | 'polarArea' // WIDGET-009
  | 'radar' // WIDGET-010
  | 'scatter' // WIDGET-011
  | 'bubble'; // WIDGET-012

/** XY point for scatter/bubble datasets (Chart.js data shape, WIDGET-011/012 §8). */
export interface ChartPoint {
  x: number;
  y: number;
  /** Bubble radius in px (Chart.js bubble r). */
  r?: number;
}

export interface ChartDataset {
  label?: string;
  /** Category values (line/bar/pie/doughnut/polarArea/radar) or XY points. */
  data: (number | ChartPoint)[];
  /**
   * Dataset colour name. Original: bg color-50 / dark color-400/10, border
   * color-500 / dark color-400 (WIDGET-004 §5 VERIFIED); widget-level
   * `color` defaults to 'primary' (§6). Per-slice colours for pie-like
   * charts may pass an array.
   * When no colour is given, semantic ramps cycle primary-first
   * (widget color, then success/info/warning/danger/gray).
   */
  color?: FilamentColor | FilamentColor[];
  /** Line area fill (filled variant via dataset fill, WIDGET-005 §3). */
  fill?: boolean;
  /** Dashed stroke (e.g. prior-period comparison series), SVG dash array. */
  borderDash?: number[];
  hidden?: boolean;
  /** Extra Chart.js dataset options (tension, pointRadius, …) pass
   *  through and win over renderer defaults. */
  [key: string]: unknown;
}

/** getData(): { datasets, labels } (WIDGET-004 §9 VERIFIED). */
export interface ChartData {
  labels?: string[];
  datasets: ChartDataset[];
}

/**
 * Chart.js options: known keys are typed; every other key passes
 * through to Chart.js deep-merged over the Filament defaults
 * (options() passthrough, WIDGET-004 §6). The SVG fallback honours
 * indexAxis/cutout/stacked/legend/legendPosition.
 */
export interface ChartOptions {
  /** Bar horizontal mode (WIDGET-006 §3 indexAxis option). */
  indexAxis?: 'x' | 'y';
  /** Doughnut cutout, e.g. '50%' (Chart.js doughnut default). */
  cutout?: string;
  stacked?: boolean;
  legend?: boolean;
  /** Legend placement; official demo charts put it below the plot. */
  legendPosition?: 'top' | 'bottom';
  [key: string]: unknown;
}

export interface ChartFilterOption {
  value: string;
  label: string;
}

export interface ChartEmptyState {
  heading?: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  actions?: ReactNode;
}

export interface ChartWidgetProps extends WidgetProps {
  type: ChartType;
  data: ChartData;
  options?: ChartOptions;
  heading?: ReactNode;
  description?: ReactNode;
  /** Default dataset colour; original $color = 'primary' (WIDGET-004 §6). */
  color?: FilamentColor;
  /** maxHeight caps the frame (WIDGET-004 §6), CSS length e.g. '300px'. */
  maxHeight?: string;
  isCollapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** getFilters() select; change redraws data (WIDGET-004 §6/§7). */
  filters?: ChartFilterOption[];
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  filterLabel?: string;
  /**
   * filtersForm(Schema) alternative: host-rendered form node shown in
   * the header. With hasDeferredFilters, edits stay in the host's
   * draft state until Apply (applyFilters) / Reset (resetFilters) —
   * HasFiltersForm.php. Without it the form is live.
   */
  filtersForm?: ReactNode;
  /** Deferred filters (hasDeferredFilters): show Apply/Reset actions. */
  hasDeferredFilters?: boolean;
  /** applyFilters(): commit the draft filter state. */
  onFiltersApply?: () => void;
  /** resetFilters(): restore default filter state (and apply if deferred). */
  onFiltersReset?: () => void;
  /** Empty-data state (HasEmptyState, WIDGET-004 §7). */
  emptyState?: ChartEmptyState;
  /**
   * Screen-reader content (getChartAssistiveContent, WIDGET-004 §8).
   * Defaults to an sr-only table generated from labels/datasets.
   */
  assistiveContent?: ReactNode;
  onDataPointClick?: (info: {
    datasetIndex: number;
    index: number;
    label?: string;
    value: number | ChartPoint;
  }) => void;
}

/** Typed subclass props: type is fixed by the subclass (WIDGET-005..012). */
export type TypedChartWidgetProps = Omit<ChartWidgetProps, 'type'>;
