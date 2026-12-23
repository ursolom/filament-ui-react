/**
 * Fieldset — SCHEMA-005-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Fieldset.php (76 lines)
 * - packages/schemas/resources/views/components/fieldset.blade.php (24 lines)
 * - packages/support/resources/css/components/fieldset.css (23 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes primitive Fieldset (PRIM-011-001) directly — zero duplicated CSS.
 * - Adds .fi-sc-fieldset class and renders child schema grid inside.
 * - Supports contained/not-contained, labelHidden, required mark, columns, relationship statePath.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { useMemo, type ReactNode } from 'react';
import { Fieldset as PrimitiveFieldset } from '../primitives/Fieldset';
import { resolveGridProps } from './gridUtils';
import {
  MaybeSchemaCol,
  deriveSchemaContext,
  resolveDisabled,
  resolveVisibility,
  SchemaContext,
  useSchema,
} from './schema';
import type { ColumnsConfig, SchemaComponentBaseProps } from './types';

export interface SchemaFieldsetProps extends SchemaComponentBaseProps {
  /** Legend label text/node */
  label?: ReactNode;
  /** Visually hides legend while keeping it accessible */
  labelHidden?: boolean;
  /** Bordered container chrome (default true) */
  contained?: boolean;
  /** Displays danger-colored required asterisk on legend */
  required?: boolean;
  /** Child schema grid columns (default 2) */
  columns?: ColumnsConfig;
  /** Enable schema gap (default true) */
  gap?: boolean;
  /** Dense gap 12px instead of 24px */
  dense?: boolean;
  /** Optional singular relationship name (maps to nested statePath segment) */
  relationship?: string;
}

export function Fieldset({
  id,
  className = '',
  label,
  labelHidden = false,
  contained = true,
  required = false,
  columns = 2,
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
}: SchemaFieldsetProps) {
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

  const pathSegment = statePath ?? relationship;
  const nextStatePath = pathSegment
    ? parent.statePath
      ? `${parent.statePath}.${pathSegment}`
      : pathSegment
    : parent.statePath;

  const childContext = useMemo(
    () =>
      deriveSchemaContext(parent, {
        statePath: nextStatePath,
        disabled: isDisabled,
        columns,
        gap: gap ?? parent.gap,
        dense: dense ?? parent.dense,
      }),
    [parent, nextStatePath, isDisabled, columns, gap, dense]
  );

  if (!isVisible) {
    return null;
  }

  const gridConfig = resolveGridProps(columns, 2);

  const innerClasses = [
    'fi-sc',
    'fi-grid',
    (gap ?? parent.gap) ? 'fi-sc-has-gap' : '',
    (dense ?? parent.dense) ? 'fi-sc-dense' : '',
    gridConfig.className,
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
      <PrimitiveFieldset
        id={id}
        label={label}
        labelHidden={labelHidden}
        contained={contained}
        required={required}
        disabled={isDisabled}
        className={`fi-sc-fieldset ${className}`.trim()}
      >
        <div className="fi-grid-ctn">
          <div className={innerClasses} style={gridConfig.style}>
            <SchemaContext.Provider value={childContext}>
              {children}
            </SchemaContext.Provider>
          </div>
        </div>
      </PrimitiveFieldset>
    </MaybeSchemaCol>
  );
}
