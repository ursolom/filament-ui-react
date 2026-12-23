/**
 * FusedGroup — SCHEMA-004-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/FusedGroup.php (490 lines)
 * - packages/schemas/resources/css/components/fused-group.css (337 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Single outer rounded-lg shadow-sm ring-1 ring-gray-950/10 (dark ring-white/20);
 *   focus-within ring-2 ring-primary-600 (dark primary-500).
 * - Vertical stack divide-y; grid row divide-x divide-y-0.
 * - Strips child .fi-input-wrp chrome (ring/shadow/radius/focus-within ring) strictly via CSS.
 * - Shared label, helperText, error message, and required mark rendered once.
 *
 * Verified against pinned 5a081a5:
 * - Verified (FusedGroup.php): aboveLabel/belowLabel/beforeLabel/afterLabel + before/after/above/belowContent + above/belowErrorMessage slots.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { useId, useMemo, type ReactNode } from 'react';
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

export interface FusedGroupProps extends SchemaComponentBaseProps {
  /** Shared label rendered once above fused group */
  label?: ReactNode;
  /** Shared helper text rendered once below fused group */
  helperText?: ReactNode;
  /** Shared validation error message */
  error?: string;
  /** Displays danger-colored required asterisk */
  required?: boolean;
  /** Column layout (if omitted, stacks vertically) */
  columns?: ColumnsConfig;
}

export function FusedGroup({
  id,
  className = '',
  label,
  helperText,
  error,
  required = false,
  columns,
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
}: FusedGroupProps) {
  const parent = useSchema();
  const autoId = useId();
  const groupId = id ?? autoId;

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

  const childContext = useMemo(
    () =>
      deriveSchemaContext(parent, {
        statePath: nextStatePath,
        disabled: isDisabled,
        columns: columns ?? parent.columns,
        gap: false,
        dense: false,
      }),
    [parent, nextStatePath, isDisabled, columns]
  );

  if (!isVisible) {
    return null;
  }

  const gridConfig = columns !== undefined ? resolveGridProps(columns, 1) : null;
  const stackedBelowSm =
    typeof columns === 'object' &&
    columns !== null &&
    (columns.default === 1 || columns.default === undefined) &&
    columns.sm !== undefined;

  const innerClasses = [
    'fi-sc',
    'fi-sc-fused-group-inner',
    gridConfig ? `fi-grid ${gridConfig.className}` : '',
    stackedBelowSm ? 'fi-fused-stacked-below-sm' : '',
    error ? 'fi-invalid' : '',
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
      <div
        id={groupId}
        role="group"
        aria-labelledby={label !== undefined ? `${groupId}-label` : undefined}
        aria-describedby={
          error
            ? `${groupId}-error`
            : helperText
              ? `${groupId}-helper`
              : undefined
        }
        className={`fi-sc-fused-group ${className}`.trim()}
      >
        {label !== undefined && (
          <div id={`${groupId}-label`} className="fi-sc-fused-group-label">
            <span>{label}</span>
            {required && (
              <span className="fi-sc-fused-group-required-mark" aria-hidden="true">
                *
              </span>
            )}
          </div>
        )}

        <div className={innerClasses} style={gridConfig?.style}>
          <SchemaContext.Provider value={childContext}>
            {children}
          </SchemaContext.Provider>
        </div>

        {error && (
          <p id={`${groupId}-error`} className="fi-sc-fused-group-error-message" role="alert">
            {error}
          </p>
        )}

        {!error && helperText && (
          <p id={`${groupId}-helper`} className="fi-sc-fused-group-helper-text">{helperText}</p>
        )}
      </div>
    </MaybeSchemaCol>
  );
}
