/**
 * KeyValue — FORM-020-001
 *
 * Pinned source:
 * - packages/forms/src/Components/KeyValue.php (606 lines)
 * - packages/forms/resources/css/components/key-value.css
 * - packages/forms/resources/js/components/key-value.js
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Bordered InputWrapper-like shell > table w-full divide-y.
 * - thead th px-3 py-2 text-sm font-medium gray-700 (action th w-9).
 * - tbody rows divide-x gray-200/dark white/5 rtl:divide-x-reverse.
 * - td w-1/2 p-0 with font-mono inputs; action td px-3 py-2 with sortable handle.
 * - Add row action ctn flex justify-center px-3 py-2.
 *
 * Cursor contract:
 * - Reorder handle: cursor-move.
 * - Add row / delete row actions: cursor-pointer (disabled: cursor-default).
 *
 * INFERRED / TODO-VERIFY:
 * - Internal row id array preserves focus while editing keys.
 * - Duplicate-key and empty-row dehydration rules are TODO-VERIFY per spec §8 & §13.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton / Button) only. Tokens only.
 */

import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { Icon } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { Link } from '../primitives/Link';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface KeyValueProps extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled key -> value record */
  value: Record<string, string>;
  /** Change callback emitting updated record */
  onChange: (value: Record<string, string>) => void;
  /** Column header for key column (default 'Key') */
  keyLabel?: string;
  /** Column header for value column (default 'Value') */
  valueLabel?: string;
  /** Input placeholder for keys */
  keyPlaceholder?: string;
  /** Input placeholder for values */
  valuePlaceholder?: string;
  /** Allow editing keys (default true) */
  editableKeys?: boolean;
  /** Allow editing values (default true) */
  editableValues?: boolean;
  /** Allow adding rows (default true) */
  addable?: boolean;
  /** Allow deleting rows (default true) */
  deletable?: boolean;
  /** Allow drag-reordering rows (cursor-move, default false) */
  reorderable?: boolean;
  /** Label for the add row action (default 'Add row') */
  addActionLabel?: string;
  /** Accessible label for delete row action (default 'Delete row') */
  deleteActionLabel?: string;
  /** Accessible label for reorder handle (default 'Reorder row') */
  reorderActionLabel?: string;
}

interface InternalRow {
  rowId: number;
  key: string;
  val: string;
}

function rowsToRecord(rows: readonly InternalRow[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const row of rows) {
    if (row.key !== '') {
      result[row.key] = row.val;
    }
  }
  return result;
}

export function KeyValue({
  id: providedId,
  name,
  value,
  onChange,
  keyLabel = 'Key',
  valueLabel = 'Value',
  keyPlaceholder = '',
  valuePlaceholder = '',
  editableKeys = true,
  editableValues = true,
  addable = true,
  deletable = true,
  reorderable = false,
  addActionLabel = 'Add row',
  deleteActionLabel = 'Delete row',
  reorderActionLabel = 'Reorder row',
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
  readOnly = false,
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
}: KeyValueProps) {
  const autoId = useId();
  const id = providedId ?? `fi-kv-${autoId}`;
  const schema = useSchema();
  const nextIdRef = useRef(1);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [rows, setRows] = useState<InternalRow[]>(() =>
    Object.entries(value).map(([k, v]) => ({ rowId: nextIdRef.current++, key: k, val: v }))
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const lastEmittedRef = useRef<string>(JSON.stringify(value));

  useEffect(() => {
    const serialized = JSON.stringify(value);
    if (serialized !== lastEmittedRef.current) {
      lastEmittedRef.current = serialized;
      setRows(
        Object.entries(value).map(([k, v]) => ({
          rowId: nextIdRef.current++,
          key: k,
          val: v,
        }))
      );
    }
  }, [value]);

  const commitRows = (nextRows: InternalRow[]) => {
    setRows(nextRows);
    const record = rowsToRecord(nextRows);
    lastEmittedRef.current = JSON.stringify(record);
    onChange(record);
  };

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const showReorderCol = reorderable && !isDisabled && !readOnly;
  const showDeleteCol = deletable && !isDisabled && !readOnly;

  const handleAddRow = () => {
    if (isDisabled || readOnly || !addable) return;
    setRows((prev) => [...prev, { rowId: nextIdRef.current++, key: '', val: '' }]);
  };

  const handleUpdateRow = (rowId: number, field: 'key' | 'val', nextVal: string) => {
    const nextRows = rows.map((row) =>
      row.rowId === rowId ? { ...row, [field]: nextVal } : row
    );
    commitRows(nextRows);
  };

  const handleDeleteRow = (rowId: number) => {
    if (isDisabled || readOnly || !deletable) return;
    commitRows(rows.filter((row) => row.rowId !== rowId));
  };

  const handleDrop = (targetIndex: number, event: DragEvent<HTMLTableRowElement>) => {
    event.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex || !showReorderCol) {
      setDragIndex(null);
      return;
    }
    const next = [...rows];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    commitRows(next);
    setDragIndex(null);
  };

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
        className={[
          'fi-fo-key-value',
          isDisabled ? 'fi-disabled' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <table className="fi-fo-key-value-table">
          <thead>
            <tr>
              {showReorderCol && (
                <th className="fi-fo-key-value-table-action-header">
                  <span className="sr-only">{reorderActionLabel}</span>
                </th>
              )}
              <th className="fi-fo-key-value-table-header">{keyLabel}</th>
              <th className="fi-fo-key-value-table-header">{valueLabel}</th>
              {showDeleteCol && (
                <th className="fi-fo-key-value-table-action-header">
                  <span className="sr-only">{deleteActionLabel}</span>
                </th>
              )}
            </tr>
          </thead>

          <tbody className="fi-fo-key-value-table-body">
            {rows.map((row, index) => (
              <tr
                key={row.rowId}
                draggable={showReorderCol}
                onDragStart={() => showReorderCol && setDragIndex(index)}
                onDragOver={(event) => showReorderCol && event.preventDefault()}
                onDrop={(event) => handleDrop(index, event)}
                onDragEnd={() => setDragIndex(null)}
                className={`fi-fo-key-value-table-row ${dragIndex === index ? 'fi-dragging' : ''}`.trim()}
              >
                {showReorderCol && (
                  <td className="fi-fo-key-value-table-action-cell">
                    <span
                      className="fi-fo-key-value-reorder-handle"
                      aria-label={reorderActionLabel}
                      title={reorderActionLabel}
                    >
                      <Icon name="o-arrows-up-down" size="sm" />
                    </span>
                  </td>
                )}

                <td className="fi-fo-key-value-table-cell">
                  <input
                    type="text"
                    value={row.key}
                    placeholder={keyPlaceholder}
                    disabled={isDisabled || !editableKeys}
                    readOnly={readOnly}
                    aria-label={`${keyLabel} ${index + 1}`}
                    onChange={(event) => handleUpdateRow(row.rowId, 'key', event.target.value)}
                    className="fi-fo-key-value-input"
                  />
                </td>

                <td className="fi-fo-key-value-table-cell">
                  <input
                    type="text"
                    value={row.val}
                    placeholder={valuePlaceholder}
                    disabled={isDisabled || !editableValues}
                    readOnly={readOnly}
                    aria-label={`${valueLabel} ${index + 1}`}
                    onChange={(event) => handleUpdateRow(row.rowId, 'val', event.target.value)}
                    className="fi-fo-key-value-input"
                  />
                </td>

                {showDeleteCol && (
                  <td className="fi-fo-key-value-table-action-cell">
                    <IconButton
                      icon="o-trash"
                      color="danger"
                      size="sm"
                      label={deleteActionLabel}
                      onClick={() => handleDeleteRow(row.rowId)}
                    />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {addable && !isDisabled && !readOnly && (
          <div className="fi-fo-key-value-add-action-ctn">
            <Link
              tag="button"
              color="primary"
              size="sm"
              icon="o-plus"
              onClick={handleAddRow}
            >
              {addActionLabel}
            </Link>
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
