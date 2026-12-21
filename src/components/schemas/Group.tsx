/**
 * Group — SCHEMA-003-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Group.php (53 lines)
 * - packages/schemas/resources/css/schema.css (144 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Visually transparent grouping container (zero chrome of its own).
 * - Schema container classes: .fi-sc, gap-6 when fi-sc-has-gap, dense gap-3.
 * - Propagates disabled, columns, and statePath prefix (singular relationship entanglement).
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact rendered wrapper classes emitted by PHP renderer.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { useMemo } from 'react';
import { resolveGridProps } from './gridUtils';
import {
  MaybeSchemaCol,
  resolveDisabled,
  resolveVisibility,
  SchemaContext,
  useSchema,
} from './schema';
import type { ColumnsConfig, SchemaComponentBaseProps } from './types';

export interface GroupProps extends SchemaComponentBaseProps {
  /** Optional column grid config; if omitted, stacks vertically in .fi-sc */
  columns?: ColumnsConfig;
  /** Enable schema gap (default inherits from parent schema, usually true) */
  gap?: boolean;
  /** Dense gap 12px instead of 24px */
  dense?: boolean;
  /** Optional singular relationship name (maps to nested statePath segment) */
  relationship?: string;
}

export function Group({
  id,
  className = '',
  columns,
  gap,
  dense,
  relationship,
  statePath,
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
  children,
}: GroupProps) {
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

  const effectiveGap = gap ?? parent.gap;
  const effectiveDense = dense ?? parent.dense;
  const pathSegment = statePath ?? relationship;
  const nextStatePath = pathSegment
    ? parent.statePath
      ? `${parent.statePath}.${pathSegment}`
      : pathSegment
    : parent.statePath;

  const childContext = useMemo(
    () => ({
      ...parent,
      statePath: nextStatePath,
      disabled: isDisabled,
      columns: columns ?? parent.columns,
      gap: effectiveGap,
      dense: effectiveDense,
    }),
    [parent, nextStatePath, isDisabled, columns, effectiveGap, effectiveDense]
  );

  if (!isVisible) {
    return null;
  }

  const gridConfig = columns !== undefined ? resolveGridProps(columns, 1) : null;

  const classes = [
    'fi-sc',
    effectiveGap ? 'fi-sc-has-gap' : '',
    effectiveDense ? 'fi-sc-dense' : '',
    gridConfig ? `fi-grid ${gridConfig.className}` : 'flex flex-col',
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
      {gridConfig ? (
        <div className="fi-grid-ctn">
          <div id={id} className={classes} style={gridConfig.style}>
            <SchemaContext.Provider value={childContext}>
              {children}
            </SchemaContext.Provider>
          </div>
        </div>
      ) : (
        <div id={id} className={classes}>
          <SchemaContext.Provider value={childContext}>
            {children}
          </SchemaContext.Provider>
        </div>
      )}
    </MaybeSchemaCol>
  );
}
