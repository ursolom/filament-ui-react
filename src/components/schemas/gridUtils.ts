/**
 * Schema Grid CSS Custom Property & Class Helpers — SCHEMA-001-001 / SCHEMA-OVERVIEW §4
 *
 * Emits --cols-*, --col-span-*, --col-start-*, --col-order-* CSS custom properties
 * and matching viewport/container-query classes backed by schemas.css.
 * Zero JS breakpoint measurement — CSS @container & @media drive responsiveness.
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

export function resolveGridProps(
  columns: ColumnsConfig | undefined,
  defaultColumns = 1
): { className: string; style: GridCSSVars } {
  const classes: string[] = [];
  const style: GridCSSVars = {};

  if (typeof columns === 'number') {
    style['--cols-default'] = `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`;
    return { className: '', style };
  }

  if (!columns) {
    style['--cols-default'] = `repeat(${Math.max(1, defaultColumns)}, minmax(0, 1fr))`;
    return { className: '', style };
  }

  const entries = Object.entries(columns) as [SchemaBreakpoint, number | null | undefined][];
  let hasDefault = false;

  for (const [bp, value] of entries) {
    if (value === null || value === undefined) continue;
    const count = Math.max(1, value);
    const suffix = normalizeBreakpointSuffix(bp);
    if (bp === 'default') {
      hasDefault = true;
      style['--cols-default'] = `repeat(${count}, minmax(0, 1fr))`;
    } else {
      style[`--cols-${suffix}`] = `repeat(${count}, minmax(0, 1fr))`;
      classes.push(`fi-grid-cols-${suffix}`);
    }
  }

  if (!hasDefault) {
    style['--cols-default'] = `repeat(${Math.max(1, defaultColumns)}, minmax(0, 1fr))`;
  }

  return { className: classes.join(' '), style };
}

export function resolveDirectionColProps(
  columns: ColumnsConfig | undefined,
  defaultColumns = 1
): { className: string; style: GridCSSVars } {
  const classes: string[] = [];
  const style: GridCSSVars = {};

  if (typeof columns === 'number') {
    style['--cols-default'] = String(Math.max(1, columns));
    return { className: '', style };
  }

  if (!columns) {
    style['--cols-default'] = String(Math.max(1, defaultColumns));
    return { className: '', style };
  }

  const entries = Object.entries(columns) as [SchemaBreakpoint, number | null | undefined][];
  let hasDefault = false;

  for (const [bp, value] of entries) {
    if (value === null || value === undefined) continue;
    const count = String(Math.max(1, value));
    const suffix = normalizeBreakpointSuffix(bp);
    if (bp === 'default') {
      hasDefault = true;
      style['--cols-default'] = count;
    } else {
      style[`--cols-${suffix}`] = count;
      classes.push(`fi-grid-cols-${suffix}`);
    }
  }

  if (!hasDefault) {
    style['--cols-default'] = String(Math.max(1, defaultColumns));
  }

  return { className: classes.join(' '), style };
}

function formatSpanValue(val: number | 'full'): string {
  if (val === 'full') {
    return '1 / -1';
  }
  return `span ${Math.max(1, val)} / span ${Math.max(1, val)}`;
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

  const effectiveSpan: ColumnSpan | undefined = options.columnSpanFull
    ? 'full'
    : options.columnSpan;

  if (effectiveSpan !== undefined) {
    hasGridPlacement = true;
    if (typeof effectiveSpan === 'number' || effectiveSpan === 'full') {
      style['--col-span-default'] = formatSpanValue(effectiveSpan);
    } else {
      const entries = Object.entries(effectiveSpan) as [
        SchemaBreakpoint,
        number | 'full' | null | undefined,
      ][];
      for (const [bp, val] of entries) {
        if (val === null || val === undefined) continue;
        const suffix = normalizeBreakpointSuffix(bp);
        if (bp === 'default') {
          style['--col-span-default'] = formatSpanValue(val);
        } else {
          style[`--col-span-${suffix}`] = formatSpanValue(val);
          classes.push(`fi-col-span-${suffix}`);
        }
      }
    }
  }

  if (options.columnStart !== undefined) {
    hasGridPlacement = true;
    if (typeof options.columnStart === 'number') {
      style['--col-start-default'] = String(options.columnStart);
      classes.push('fi-col-start-default');
    } else {
      const entries = Object.entries(options.columnStart) as [
        SchemaBreakpoint,
        number | null | undefined,
      ][];
      for (const [bp, val] of entries) {
        if (val === null || val === undefined) continue;
        const suffix = normalizeBreakpointSuffix(bp);
        style[`--col-start-${suffix}`] = String(val);
        classes.push(`fi-col-start-${suffix}`);
      }
    }
  }

  if (options.columnOrder !== undefined) {
    hasGridPlacement = true;
    if (typeof options.columnOrder === 'number') {
      style['--col-order-default'] = String(options.columnOrder);
      classes.push('fi-col-order-default');
    } else {
      const entries = Object.entries(options.columnOrder) as [
        SchemaBreakpoint,
        number | null | undefined,
      ][];
      for (const [bp, val] of entries) {
        if (val === null || val === undefined) continue;
        const suffix = normalizeBreakpointSuffix(bp);
        style[`--col-order-${suffix}`] = String(val);
        classes.push(`fi-col-order-${suffix}`);
      }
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
