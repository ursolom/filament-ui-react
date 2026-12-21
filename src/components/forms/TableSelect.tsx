/**
 * TableSelect — FORM-028-001
 *
 * Pinned source:
 * - packages/forms/src/Components/TableSelect.php (528 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Inline embedded selectable table wrapped by FieldWrapper (no modal).
 * - Dedicated table CSS lives in packages/tables (not yet implemented).
 *
 * PLACEHOLDER CONTRACT (aligns with EmbeddedTable SCHEMA-013-001):
 * - Accepts an optional `renderTable` slot prop receiving controlled selection context.
 * - When `renderTable` is omitted, renders a documented Callout placeholder instead of
 *   inventing table filtering/sorting/pagination behavior.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Selection column UX and pagination interplay require the tables engine batch (spec §13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react & Badge/Callout primitives only. Tokens only.
 */

import { useId, type ReactNode } from 'react';
import { Badge } from '../primitives/Badge';
import { Callout } from '../primitives/Callout';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps, type FieldKey } from './types';

export interface TableSelectRenderContext {
  value: FieldKey | FieldKey[] | null;
  onChange: (next: FieldKey | FieldKey[] | null) => void;
  multiple: boolean;
  disabled: boolean;
  maxItems?: number;
}

export interface TableSelectProps extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled single key or array of selected keys */
  value: FieldKey | FieldKey[] | null;
  /** Change callback */
  onChange: (value: FieldKey | FieldKey[] | null) => void;
  /** Allow multi-row selection */
  multiple?: boolean;
  /** Optional max selection cap in multiple mode */
  maxItems?: number;
  /** Display labels mapped by record key */
  selectedLabels?: Record<FieldKey, string>;
  /** Optional table engine renderer (placeholder Callout shown when omitted) */
  renderTable?: (ctx: TableSelectRenderContext) => ReactNode;
  /** Optional table configuration identifier for placeholder messaging */
  tableName?: string;
}

export function TableSelect({
  id: providedId,
  name,
  value,
  onChange,
  multiple = false,
  maxItems,
  selectedLabels = {},
  renderTable,
  tableName,
  label,
  hiddenLabel,
  disableLabel,
  inlineLabel,
  helperText,
  hint,
  hintIcon,
  hintIconTooltip,
  hintColor,
  hintActions,
  required = false,
  markAsRequired,
  requiredDescription,
  disabled,
  disabledOn,
  error,
  showAllValidationMessages,
  aboveLabel,
  belowLabel,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  beforeContent,
  afterContent,
  aboveErrorMessage,
  belowErrorMessage,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  className = '',
}: TableSelectProps) {
  const autoId = useId();
  const id = providedId ?? `fi-table-select-${autoId}`;
  const schema = useSchema();

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const selectedKeys: FieldKey[] = Array.isArray(value)
    ? value
    : value !== null && value !== undefined
      ? [value]
      : [];

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      labelTag="span"
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      helperText={helperText}
      hint={hint}
      hintIcon={hintIcon}
      hintIconTooltip={hintIconTooltip}
      hintColor={hintColor}
      hintActions={hintActions}
      required={required}
      markAsRequired={markAsRequired}
      requiredDescription={requiredDescription}
      disabled={isDisabled}
      error={error}
      showAllValidationMessages={showAllValidationMessages}
      aboveLabel={aboveLabel}
      belowLabel={belowLabel}
      beforeLabel={beforeLabel}
      afterLabel={afterLabel}
      aboveContent={aboveContent}
      belowContent={belowContent}
      beforeContent={beforeContent}
      afterContent={afterContent}
      aboveErrorMessage={aboveErrorMessage}
      belowErrorMessage={belowErrorMessage}
      hidden={hidden}
      visible={visible}
      hiddenOn={hiddenOn}
      visibleOn={visibleOn}
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
      className={className}
    >
      <div
        id={id}
        aria-invalid={hasErrors ? true : undefined}
        aria-describedby={describedBy}
        className="grid gap-2"
      >
        {selectedKeys.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedKeys.map((key) => (
              <Badge
                key={String(key)}
                size="sm"
                color="primary"
                onDelete={
                  !isDisabled
                    ? () => {
                        if (multiple) {
                          onChange(selectedKeys.filter((k) => k !== key));
                        } else {
                          onChange(null);
                        }
                      }
                    : undefined
                }
                deleteLabel={`Remove ${selectedLabels[key] ?? String(key)}`}
              >
                {selectedLabels[key] ?? String(key)}
              </Badge>
            ))}
          </div>
        )}

        {renderTable ? (
          renderTable({ value, onChange, multiple, disabled: isDisabled, maxItems })
        ) : (
          <Callout
            color="warning"
            icon="o-table-cells"
            heading={
              tableName
                ? `TableSelect placeholder: "${tableName}"`
                : 'TableSelect placeholder contract'
            }
            description="Mount point only — tables engine is not implemented yet. Supply a renderTable slot prop to bind selectable rows (TODO-VERIFY selection UX & pagination interplay)."
          />
        )}
      </div>
    </FieldWrapper>
  );
}
