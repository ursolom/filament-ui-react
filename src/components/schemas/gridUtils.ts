/**
 * Schema Grid CSS Custom Property & Class Helpers — SCHEMA-001-001 / SCHEMA-OVERVIEW §4
 *
 * Emits --cols-*, --col-span-*, --col-start-*, --col-order-* CSS custom properties
 * and matching viewport/container-query classes backed by schemas.css.
 * Zero JS breakpoint measurement — CSS @container & @media drive responsiveness.
 *
 * VERIFIED — SOURCE CONFIRMED semantics (filament 5.x @ 5a081a5ee544):
 * - HasColumns::columns(): an integer means `lg: n` only; the schema default
 *   is `default: 1` (sm/md/lg/xl/2xl null). Grid::make() defaults to 2,
 *   i.e. 1 column below lg (1024px), 2 columns at/above lg.
 *   (packages/schemas/src/Concerns/HasColumns.php; Components/Grid.php make(2))
 * - ComponentAttributeBag::grid(): int => ['lg' => n], `default ??= 1`,
 *   falsy values filtered; row vars are `repeat(n, minmax(0, 1fr))`,
 *   direction-col vars are the bare count.
 *   (packages/support/src/View/ComponentAttributeBag.php grid())
 * - CanSpanColumns::columnSpan(): a scalar means `{ default: 1, lg: span }`;
 *   columnSpanFull() means `{ default: 'full' }` — a different thing.
 *   columnStart() scalar means `{ lg: start }`.
 *   (packages/support/src/Concerns/CanSpanColumns.php)
 * - CanOrderColumns::columnOrder(): a scalar means `{ lg: order }`
 *   (order 0 is kept; span/start 0 are filtered out upstream).
 *   (packages/support/src/Concerns/CanOrderColumns.php)
 * - gridColumn(): span 'hidden' at `default` adds fi-hidden.
 */

import type { CSSProperties } from 'react';
import type {
  ColumnOrder,
  ColumnsConfig,
  ColumnSpan,
  ColumnStart,
  SchemaBreakpoint,
  SchemaWidth,
} from './types';

export type GridCSSVars = CSSProperties & {
  [key: `--${string}`]: string | number;
};

function normalizeBreakpointSuffix(bp: SchemaBreakpoint): string {
  if (bp.startsWith('@')) {
    return `c-${bp.slice(1)}`;
  }
  return bp;
}

/**
 * Normalizes a columns config the way HasColumns + grid() do:
 * int => { default: 1, lg: int }; map => { default: 1, ...map };
 * undefined => the caller's integer default (Grid/Fieldset pass 2).
 * Null/0/negative entries are dropped (upstream array_filter).
 */
function normalizeColumns(
  columns: ColumnsConfig | undefined,
  defaultColumns: number
): Partial<Record<SchemaBreakpoint, number>> {
  if (typeof columns === 'number') {
    return columns > 0 ? { default: 1, lg: columns } : { default: 1 };
  }
  if (!columns) {
    return defaultColumns > 1
      ? { default: 1, lg: defaultColumns }
      : { default: 1 };
  }
  const map: Partial<Record<SchemaBreakpoint, number>> = { default: 1 };
  for (const [bp, value] of Object.entries(columns) as [
    SchemaBreakpoint,
    number | null | undefined,
  ][]) {
    if (value === null || value === undefined || value <= 0) continue;
    map[bp] = value;
  }
  return map;
}

function resolveColumns(
  columns: ColumnsConfig | undefined,
  defaultColumns: number,
  format: (count: number) => string
): { className: string; style: GridCSSVars } {
  const classes: string[] = [];
  const style: GridCSSVars = {};
  const map = normalizeColumns(columns, defaultColumns);

  for (const [bp, count] of Object.entries(map) as [SchemaBreakpoint, number][]) {
    const suffix = normalizeBreakpointSuffix(bp);
    style[`--cols-${suffix}`] = format(count);
    if (bp !== 'default') {
      classes.push(`fi-grid-cols-${suffix}`);
    }
  }

  return { className: classes.join(' '), style };
}

export function resolveGridProps(
  columns: ColumnsConfig | undefined,
  defaultColumns = 1
): { className: string; style: GridCSSVars } {
  return resolveColumns(
    columns,
    defaultColumns,
    (count) => `repeat(${count}, minmax(0, 1fr))`
  );
}

export function resolveDirectionColProps(
  columns: ColumnsConfig | undefined,
  defaultColumns = 1
): { className: string; style: GridCSSVars } {
  return resolveColumns(columns, defaultColumns, (count) => String(count));
}

function formatSpanValue(val: number | 'full'): string {
  if (val === 'full') {
    return '1 / -1';
  }
  return `span ${val} / span ${val}`;
}

type SpanMap = Partial<Record<SchemaBreakpoint, number | 'full' | 'hidden'>>;

/**
 * Normalizes columnSpan/columnSpanFull the way CanSpanColumns does:
 * scalar span => { default: 1, lg: span }; map passes through;
 * columnSpanFull => { default: 'full' } merged over the span map.
 */
function normalizeSpan(
  columnSpan: ColumnSpan | undefined,
  columnSpanFull: boolean | undefined
): SpanMap | undefined {
  let map: SpanMap | undefined;
  if (typeof columnSpan === 'number' || typeof columnSpan === 'string') {
    map = { default: 1, lg: columnSpan };
  } else if (columnSpan) {
    map = {};
    for (const [bp, val] of Object.entries(columnSpan) as [
      SchemaBreakpoint,
      number | 'full' | 'hidden' | null | undefined,
    ][]) {
      if (val === null || val === undefined || val === 0) continue;
      map[bp] = val;
    }
  }
  if (columnSpanFull) {
    map = { ...map, default: 'full' };
  }
  return map;
}

function normalizeStartOrOrder(
  value: ColumnStart | ColumnOrder | undefined,
  keepZero: boolean
): Partial<Record<SchemaBreakpoint, number>> | undefined {
  if (value === undefined) return undefined;
  if (typeof value === 'number') {
    return keepZero || value !== 0 ? { lg: value } : {};
  }
  const map: Partial<Record<SchemaBreakpoint, number>> = {};
  for (const [bp, val] of Object.entries(value) as [
    SchemaBreakpoint,
    number | null | undefined,
  ][]) {
    if (val === null || val === undefined) continue;
    if (!keepZero && val === 0) continue;
    map[bp] = val;
  }
  return map;
}

export function resolveGridColProps(options: {
  columnSpan?: ColumnSpan;
  columnSpanFull?: boolean;
  columnStart?: ColumnStart;
  columnOrder?: ColumnOrder;
  maxWidth?: SchemaWidth;
  growable?: boolean;
  liberatedFromContainerGrid?: boolean;
  hidden?: boolean;
}): { className: string; style: GridCSSVars; hasGridPlacement: boolean } {
  const classes: string[] = [];
  const style: GridCSSVars = {};
  let hasGridPlacement = false;

  const spanMap = normalizeSpan(options.columnSpan, options.columnSpanFull);
  if (spanMap && Object.keys(spanMap).length > 0) {
    hasGridPlacement = true;
    const hasHiddenSpan = Object.values(spanMap).includes('hidden');
    for (const [bp, val] of Object.entries(spanMap) as [
      SchemaBreakpoint,
      number | 'full' | 'hidden',
    ][]) {
      const suffix = normalizeBreakpointSuffix(bp);
      if (val === 'hidden') {
        // Upstream: default 'hidden' => fi-hidden. Per-breakpoint hidden is
        // expressed with fi-col-hidden-* so a larger breakpoint can restore
        // the cell (fi-col-visible-*) instead of hiding at every width.
        classes.push(
          bp === 'default' && !hasVisibleSpanAbove(spanMap)
            ? 'fi-hidden'
            : `fi-col-hidden-${suffix}`
        );
        continue;
      }
      style[`--col-span-${suffix}`] = formatSpanValue(val);
      if (bp !== 'default') {
        classes.push(`fi-col-span-${suffix}`);
        if (hasHiddenSpan) {
          classes.push(`fi-col-visible-${suffix}`);
        }
      }
    }
  }

  const startMap = normalizeStartOrOrder(options.columnStart, false);
  if (startMap && Object.keys(startMap).length > 0) {
    hasGridPlacement = true;
    for (const [bp, val] of Object.entries(startMap) as [SchemaBreakpoint, number][]) {
      const suffix = normalizeBreakpointSuffix(bp);
      style[`--col-start-${suffix}`] = String(val);
      classes.push(`fi-col-start-${suffix}`);
    }
  }

  const orderMap = normalizeStartOrOrder(options.columnOrder, true);
  if (orderMap && Object.keys(orderMap).length > 0) {
    hasGridPlacement = true;
    for (const [bp, val] of Object.entries(orderMap) as [SchemaBreakpoint, number][]) {
      const suffix = normalizeBreakpointSuffix(bp);
      style[`--col-order-${suffix}`] = String(val);
      classes.push(`fi-col-order-${suffix}`);
    }
  }

  if (options.maxWidth) {
    classes.push(`fi-width-${options.maxWidth}`);
  }
  if (options.growable) {
    classes.push('fi-growable');
  }
  if (options.liberatedFromContainerGrid) {
    classes.push('fi-sc-liberated');
  }
  if (options.hidden) {
    classes.push('fi-hidden');
  }

  return { className: classes.join(' '), style, hasGridPlacement };
}

function hasVisibleSpanAbove(spanMap: SpanMap): boolean {
  return Object.entries(spanMap).some(
    ([bp, val]) => bp !== 'default' && val !== 'hidden'
  );
}
