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
 * TODO-VERIFY: the spec names Chart.js (react-chartjs-2 or direct canvas in
 * WIDGET-004 §10) but no Chart.js version or JS-renderer option defaults were
 * extracted (§13 of every widget spec: "Chart.js option defaults in JS
 * renderer not fully extracted"; type-specific scales UNVERIFIED). Per task
 * rule, charts are therefore rendered client-side as SVG with the same data
 * shape ({ datasets, labels }) and the verified colour/aspect rules; swap in
 * Chart.js once its version + defaults are verified against source.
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
   * Grid columns per page (dashboard getColumns, WIDGET-001 §6).
   * TODO-VERIFY: dashboard default column count is not in the spec;
   * defaults to 1 column, 2 from lg — pass `columns` to override.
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
   * Inner grid columns config (WIDGET-003 §6 `columns(int|array)`).
   * TODO-VERIFY: original default column count not in spec; defaults to
   * 1 / sm:2 / lg:one per stat.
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
  /** Bubble radius dimension (WIDGET-012 §3). TODO-VERIFY: Chart.js treats r as px radius. */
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
   * TODO-VERIFY: default multi-dataset/slice palette order (Chart.js
   * defaults not extracted) — semantic ramps cycle in FILAMENT_COLORS order
   * minus gray when no colour is given.
   */
  color?: FilamentColor | FilamentColor[];
  /** Line area fill (filled variant via dataset fill, WIDGET-005 §3). */
  fill?: boolean;
  /** Dashed stroke (e.g. prior-period comparison series), SVG dash array. */
  borderDash?: number[];
  hidden?: boolean;
}

/** getData(): { datasets, labels } (WIDGET-004 §9 VERIFIED). */
export interface ChartData {
  labels?: string[];
  datasets: ChartDataset[];
}

/**
 * Subset of Chart.js options the SVG renderer honours.
 * TODO-VERIFY: full options(array|RawJs) passthrough (WIDGET-004 §6) and
 * Chart.js option defaults were not extracted — unknown keys are accepted
 * and ignored until the Chart.js renderer is verified.
 */
export interface ChartOptions {
  /** Bar horizontal mode (WIDGET-006 §3 indexAxis option). */
  indexAxis?: 'x' | 'y';
  /** Doughnut cutout, e.g. '50%'. TODO-VERIFY Chart.js default cutout. */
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
   * filtersForm(Schema) alternative (WIDGET-004 §6): host-rendered form node
   * shown in the header. TODO-VERIFY: dropdown chrome + deferred
   * apply/reset behaviour (filter dropdown content grid gap-y-4 p-6,
   * actions flex gap-3 — §5 VERIFIED measurements, container unverified).
   */
  filtersForm?: ReactNode;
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
