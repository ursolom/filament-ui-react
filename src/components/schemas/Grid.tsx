/**
 * Grid — SCHEMA-001-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Grid.php (51 lines)
 * - packages/schemas/resources/views/components/grid.blade.php (11 lines)
 * - packages/support/resources/css/components/grid.css (511 lines)
 * - packages/schemas/resources/css/schema.css (144 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Grid::make() defaults to 2 columns at lg only (1 column below lg);
 *   an integer columns value always means `lg: n` (HasColumns).
 * - gap-6 (24px), dense gap-3 (12px); gap/dense inherit from the
 *   container schema when unset (HasGap).
 * - Container queries (.fi-grid-ctn) drive @3xs..@7xl responsiveness; viewport sm..2xl fallbacks.
 * - Direction 'col' switches to CSS multi-column (columns-(--cols-*)).
 * - Zero visual chrome (no bg/border/padding).
 *
 * Verified against pinned 5a081a5:
 * - Verified (Grid.php toEmbeddedHtml): plain <div id extraAttributes> around child schema; grid classes come from the child schema renderer.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { useMemo } from 'react';
import { resolveDirectionColProps, resolveGridProps } from './gridUtils';
import {
  MaybeSchemaCol,
  deriveSchemaContext,
  resolveDisabled,
  resolveVisibility,
  SchemaCol,
  SchemaContext,
  useSchema,
} from './schema';
import type { ColumnsConfig, SchemaComponentBaseProps } from './types';

export interface GridProps extends SchemaComponentBaseProps {
  /** Column count (applies at lg, 1 column below) or breakpoint/container map (default 2) */
  columns?: ColumnsConfig;
  /** Row CSS grid (default) or CSS multi-column masonry ('col') */
  direction?: 'row' | 'col';
  /** Enable schema gap (default inherits container, root true = gap-6 / 24px) */
  gap?: boolean;
  /** Dense gap (gap-3 / 12px; default inherits container) */
  dense?: boolean;
}

export function Grid({
  id,
  className = '',
  columns = 2,
  direction = 'row',
  gap,
  dense,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  disabled,
  disabledOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  statePath,
  children,
}: GridProps) {
  const parent = useSchema();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities: parent.utilities,
  });

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: parent.disabled,
    utilities: parent.utilities,
  });

  const nextStatePath = statePath
    ? parent.statePath
      ? `${parent.statePath}.${statePath}`
      : statePath
    : parent.statePath;

  const effectiveGap = gap ?? parent.gap;
  const effectiveDense = dense ?? parent.dense;

  const childContext = useMemo(
    () =>
      deriveSchemaContext(parent, {
        statePath: nextStatePath,
        disabled: isDisabled,
        columns,
        gap: effectiveGap,
        dense: effectiveDense,
      }),
    [parent, nextStatePath, isDisabled, columns, effectiveGap, effectiveDense]
  );

  if (!isVisible) {
    return null;
  }

  const resolved =
    direction === 'col'
      ? resolveDirectionColProps(columns, 2)
      : resolveGridProps(columns, 2);

  const classes = [
    'fi-sc',
    'fi-grid',
    direction === 'col' ? 'fi-grid-direction-col' : '',
    effectiveGap ? 'fi-sc-has-gap' : '',
    effectiveDense ? 'fi-sc-dense' : '',
    resolved.className,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <MaybeSchemaCol
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
    >
      <div className="fi-grid-ctn">
        <div id={id} className={classes} style={resolved.style}>
          <SchemaContext.Provider value={childContext}>
            {children}
          </SchemaContext.Provider>
        </div>
      </div>
    </MaybeSchemaCol>
  );
}

export { SchemaCol as GridCol };
