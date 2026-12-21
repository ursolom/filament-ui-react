/**
 * Form — SCHEMA-014-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Form.php (129 lines)
 * - packages/schemas/resources/css/components/form.css (7 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Semantic <form class="fi-sc-form [fi-dense]">.
 * - flex flex-col gap-6 (24px); dense gap-3 (12px). Zero card/border chrome.
 * - Enter-to-submit triggers configured onSubmit handler.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact header/footer rendering order and wrapper markup (§13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { useMemo, type FormEvent, type ReactNode } from 'react';
import { resolveGridProps } from './gridUtils';
import {
  MaybeSchemaCol,
  resolveDisabled,
  resolveVisibility,
  SchemaContext,
  useSchema,
} from './schema';
import type { ColumnsConfig, SchemaComponentBaseProps } from './types';

export interface SchemaFormProps extends SchemaComponentBaseProps {
  /** Submit handler (prevents default browser navigation) */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** Optional header content slot */
  header?: ReactNode;
  /** Optional footer content slot */
  footer?: ReactNode;
  /** Dense vertical gap 12px instead of 24px */
  dense?: boolean;
  /** Optional column grid for direct children */
  columns?: ColumnsConfig;
  /** Disable native browser validation popups when routing to custom validation */
  noValidate?: boolean;
}

export function Form({
  id,
  className = '',
  onSubmit,
  header,
  footer,
  dense = false,
  columns,
  noValidate = true,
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
}: SchemaFormProps) {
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

  const childContext = useMemo(
    () => ({
      ...parent,
      statePath: nextStatePath,
      disabled: isDisabled,
      columns: columns ?? parent.columns,
      dense,
    }),
    [parent, nextStatePath, isDisabled, columns, dense]
  );

  if (!isVisible) {
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(event);
  };

  const gridConfig = columns !== undefined ? resolveGridProps(columns, 1) : null;

  const classes = [
    'fi-sc',
    'fi-sc-form',
    dense ? 'fi-dense' : '',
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
      <form
        id={id}
        className={classes}
        onSubmit={handleSubmit}
        noValidate={noValidate}
      >
        <SchemaContext.Provider value={childContext}>
          {header}
          {gridConfig ? (
            <div className="fi-grid-ctn">
              <div
                className={`fi-sc fi-grid fi-sc-has-gap ${dense ? 'fi-sc-dense' : ''} ${gridConfig.className}`.trim()}
                style={gridConfig.style}
              >
                {children}
              </div>
            </div>
          ) : (
            children
          )}
          {footer}
        </SchemaContext.Provider>
      </form>
    </MaybeSchemaCol>
  );
}
