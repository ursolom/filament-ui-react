/**
 * Repeater — FORM-017-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Repeater.php (2437 lines)
 * - packages/forms/resources/css/components/repeater.css (401 lines)
 * - packages/forms/resources/js/components/repeater.js
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Items grid gap-y-4; item card rounded-xl bg-white/dark white/5 shadow-xs ring-1 gray-950/5.
 * - Header flex items-center gap-x-3 px-4 py-3 (label text-sm font-medium, actions ms-auto).
 * - Content border-t gray-100 p-4 (compact variant p-3).
 * - Collapsed: header only; chevron -rotate-180 transition; hidden actions pointer-events-none opacity-0.
 * - Between-items label row: rule lines + px-1 text-sm font-medium gray-500.
 * - Add action row flex w-full justify-center; table mode with TableColumn headers + rows.
 *
 * Cursor contract:
 * - Collapsible item headers: cursor-pointer.
 * - Drag reorder handles: cursor-move.
 * - Enabled action buttons: cursor-pointer; disabled: cursor-default opacity-70.
 *
 * INFERRED / TODO-VERIFY:
 * - Exact table-mode cell CSS and inset/compact exact values are TODO-VERIFY per spec §5 & §13.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton / Button / Link) only. Tokens only.
 */

import { useId, useState, type DragEvent, type ReactNode } from 'react';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { Link } from '../primitives/Link';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface RepeaterTableColumn {
  key: string;
  label: string;
  widthClass?: string;
}

export interface RepeaterItemRecord {
  id: string;
  [key: string]: unknown;
}

export interface RepeaterProps<T extends RepeaterItemRecord = RepeaterItemRecord>
  extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled array of repeater items (each requires a stable `id`) */
  value: T[];
  /** Change callback */
  onChange: (value: T[]) => void;
  /** Factory for newly created items */
  createItem: () => T;
  /** Item renderer (called with item, index, and item-level updater) */
  renderItem: (
    item: T,
    index: number,
    updateItem: (patch: Partial<T>) => void
  ) => ReactNode;
  /** Optional table mode columns (switches card layout to table layout) */
  tableColumns?: readonly RepeaterTableColumn[];
  /** Optional cell renderer when tableColumns is provided */
  renderTableCell?: (
    item: T,
    index: number,
    column: RepeaterTableColumn,
    updateItem: (patch: Partial<T>) => void
  ) => ReactNode;
  /** Allow adding new items (default true) */
  addable?: boolean;
  /** Allow deleting items (default true) */
  deletable?: boolean;
  /** Allow cloning items (default false) */
  cloneable?: boolean;
  /** Reorder strategy (default 'drag') */
  reorderable?: 'drag' | 'buttons' | 'both' | false;
  /** Allow collapsing items (default false) */
  collapsible?: boolean;
  /** Start items collapsed when collapsible is true */
  defaultCollapsed?: boolean;
  /** Dynamic header label per item */
  itemLabel?: (item: T, index: number) => ReactNode;
  /** Append numeric index to header label */
  itemNumbers?: boolean;
  /** Show card header row (default true) */
  itemHeaders?: boolean;
  /** Truncate long item labels */
  truncateItemLabel?: boolean;
  /** Allow inserting items between existing items */
  addBetween?: boolean;
  /** Rule divider label rendered between items */
  labelBetweenItems?: string;
  /** Label for the add button (default 'Add item') */
  addActionLabel?: string;
  /** Horizontal alignment of the add button (default 'center') */
  addActionAlignment?: 'start' | 'center' | 'end';
  /** Minimum number of items (disables delete at min) */
  minItems?: number;
  /** Maximum number of items (disables add/clone at max) */
  maxItems?: number;
  /** Inset card chrome variant (TODO-VERIFY exact values) */
  inset?: boolean;
  /** Compact content padding variant (TODO-VERIFY exact values) */
  compact?: boolean;
  /** Optional grid column count for item cards (default 1) */
  gridColumns?: 1 | 2;
  /** Relationship metadata marker (frontend-only) */
  relationship?: string;
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rep-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function Repeater<T extends RepeaterItemRecord = RepeaterItemRecord>({
  id: providedId,
  name,
  value,
  onChange,
  createItem,
  renderItem,
  tableColumns,
  renderTableCell,
  addable = true,
  deletable = true,
  cloneable = false,
  reorderable = 'drag',
  collapsible = false,
  defaultCollapsed = false,
  itemLabel,
  itemNumbers = false,
  itemHeaders = true,
  truncateItemLabel = false,
  addBetween = false,
  labelBetweenItems,
  addActionLabel = 'Add item',
  addActionAlignment = 'center',
  minItems,
  maxItems,
  inset = false,
  compact = false,
  gridColumns = 1,
  relationship,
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
}: RepeaterProps<T>) {
  const autoId = useId();
  const id = providedId ?? `fi-repeater-${autoId}`;
  const schema = useSchema();

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const canAdd = addable && !isDisabled && (maxItems === undefined || value.length < maxItems);
  const canDelete =
    deletable && !isDisabled && (minItems === undefined || value.length > minItems);
  const canClone =
    cloneable && !isDisabled && (maxItems === undefined || value.length < maxItems);
  const showDrag = !isDisabled && (reorderable === 'drag' || reorderable === 'both');
  const showMoveButtons = !isDisabled && (reorderable === 'buttons' || reorderable === 'both');

  const isItemCollapsed = (itemId: string): boolean =>
    collapsible && (collapsedMap[itemId] ?? defaultCollapsed);

  const toggleCollapse = (itemId: string) => {
    if (!collapsible) return;
    setCollapsedMap((prev) => ({
      ...prev,
      [itemId]: !(prev[itemId] ?? defaultCollapsed),
    }));
  };

  const setAllCollapsed = (nextState: boolean) => {
    const next: Record<string, boolean> = {};
    for (const item of value) {
      next[item.id] = nextState;
    }
    setCollapsedMap(next);
  };

  const handleAdd = (insertIndex?: number) => {
    if (!canAdd) return;
    const nextItem = createItem();
    if (insertIndex === undefined) {
      onChange([...value, nextItem]);
      return;
    }
    const next = [...value];
    next.splice(insertIndex, 0, nextItem);
    onChange(next);
  };

  const handleUpdate = (index: number, patch: Partial<T>) => {
    if (isDisabled) return;
    onChange(value.map((entry, idx) => (idx === index ? { ...entry, ...patch } : entry)));
  };

  const handleDelete = (index: number) => {
    if (!canDelete) return;
    onChange(value.filter((_, idx) => idx !== index));
  };

  const handleClone = (index: number) => {
    if (!canClone) return;
    const source = value[index];
    const cloned = { ...source, id: generateUuid() } as T;
    const next = [...value];
    next.splice(index + 1, 0, cloned);
    onChange(next);
  };

  const handleMove = (fromIndex: number, toIndex: number) => {
    if (isDisabled || toIndex < 0 || toIndex >= value.length || fromIndex === toIndex) return;
    const next = [...value];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onChange(next);
  };

  const handleDrop = (targetIndex: number, event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (!showDrag || dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    handleMove(dragIndex, targetIndex);
    setDragIndex(null);
  };

  const addAlignClass =
    addActionAlignment === 'start'
      ? 'fi-align-start'
      : addActionAlignment === 'end'
        ? 'fi-align-end'
        : '';

  const isTableMode = Boolean(tableColumns && tableColumns.length > 0 && renderTableCell);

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
        data-relationship={relationship}
        aria-invalid={hasErrors ? true : undefined}
        aria-describedby={describedBy}
        className="fi-fo-repeater"
      >
        {collapsible && !isTableMode && value.length > 1 && (
          <div className="flex items-center justify-end gap-x-3">
            <Link
              tag="button"
              size="sm"
              color="gray"
              onClick={() => setAllCollapsed(true)}
            >
              Collapse all
            </Link>
            <Link
              tag="button"
              size="sm"
              color="gray"
              onClick={() => setAllCollapsed(false)}
            >
              Expand all
            </Link>
          </div>
        )}

        {value.length > 0 && isTableMode && tableColumns && renderTableCell ? (
          <div className="fi-fo-repeater-table-shell">
            <table className="fi-fo-repeater-table">
              <thead>
                <tr>
                  {(showDrag || showMoveButtons) && (
                    <th className="fi-fo-repeater-table-header w-10">
                      <span className="sr-only">Order</span>
                    </th>
                  )}
                  {tableColumns.map((col) => (
                    <th
                      key={col.key}
                      className={`fi-fo-repeater-table-header ${col.widthClass ?? ''}`.trim()}
                    >
                      {col.label}
                    </th>
                  ))}
                  {(canClone || canDelete) && (
                    <th className="fi-fo-repeater-table-header w-20 text-end">
                      <span className="sr-only">Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/5">
                {value.map((item, idx) => (
                  <tr
                    key={item.id}
                    draggable={showDrag}
                    onDragStart={() => showDrag && setDragIndex(idx)}
                    onDragOver={(e) => showDrag && e.preventDefault()}
                    onDrop={(e) => handleDrop(idx, e)}
                    onDragEnd={() => setDragIndex(null)}
                    className={dragIndex === idx ? 'opacity-60' : undefined}
                  >
                    {(showDrag || showMoveButtons) && (
                      <td className="fi-fo-repeater-table-cell">
                        {showDrag && (
                          <span
                            className="fi-fo-repeater-item-reorder-handle"
                            aria-label="Reorder item"
                            title="Reorder item"
                          >
                            <Icon name="o-arrows-up-down" size="sm" />
                          </span>
                        )}
                      </td>
                    )}
                    {tableColumns.map((col) => (
                      <td key={col.key} className="fi-fo-repeater-table-cell">
                        {renderTableCell(item, idx, col, (patch) => handleUpdate(idx, patch))}
                      </td>
                    ))}
                    {(canClone || canDelete) && (
                      <td className="fi-fo-repeater-table-cell">
                        <div className="flex items-center justify-end gap-x-1">
                          {canClone && (
                            <IconButton
                              icon="o-square-2-stack"
                              size="sm"
                              color="gray"
                              label={`Clone item ${idx + 1}`}
                              onClick={() => handleClone(idx)}
                            />
                          )}
                          {canDelete && (
                            <IconButton
                              icon="o-trash"
                              size="sm"
                              color="danger"
                              label={`Delete item ${idx + 1}`}
                              onClick={() => handleDelete(idx)}
                            />
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : value.length > 0 ? (
          <ul
            className={`fi-fo-repeater-items ${gridColumns === 2 ? 'grid-cols-1 md:grid-cols-2' : ''}`.trim()}
          >
            {value.map((item, idx) => {
              const collapsed = isItemCollapsed(item.id);
              const computedLabel = itemLabel ? itemLabel(item, idx) : null;
              const hasLabel = computedLabel !== null && computedLabel !== undefined && computedLabel !== '';
              const showHeader =
                itemHeaders &&
                (hasLabel || itemNumbers || showDrag || showMoveButtons || canClone || canDelete || collapsible);

              return (
                <li
                  key={item.id}
                  draggable={showDrag}
                  onDragStart={() => showDrag && setDragIndex(idx)}
                  onDragOver={(e) => showDrag && e.preventDefault()}
                  onDrop={(e) => handleDrop(idx, e)}
                  onDragEnd={() => setDragIndex(null)}
                  className="grid gap-y-3"
                >
                  <div
                    className={[
                      'fi-fo-repeater-item',
                      inset ? 'fi-fo-repeater-item-inset' : '',
                      dragIndex === idx ? 'fi-dragging' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {showHeader && (
                      <div
                        className={`fi-fo-repeater-item-header ${collapsible ? 'fi-collapsible' : ''}`.trim()}
                        onClick={() => collapsible && toggleCollapse(item.id)}
                      >
                        <div className="fi-fo-repeater-item-header-start-actions">
                          {showDrag && (
                            <span
                              className="fi-fo-repeater-item-reorder-handle"
                              aria-label="Reorder item"
                              title="Reorder item"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Icon name="o-arrows-up-down" size="sm" />
                            </span>
                          )}
                          {showMoveButtons && (
                            <>
                              <IconButton
                                icon="o-chevron-up"
                                size="xs"
                                color="gray"
                                label="Move up"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMove(idx, idx - 1);
                                }}
                              />
                              <IconButton
                                icon="o-chevron-down"
                                size="xs"
                                color="gray"
                                label="Move down"
                                disabled={idx === value.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMove(idx, idx + 1);
                                }}
                              />
                            </>
                          )}
                        </div>

                        {(hasLabel || itemNumbers) && (
                          <span
                            className={`fi-fo-repeater-item-header-label ${truncateItemLabel ? 'fi-truncated' : ''}`.trim()}
                          >
                            {itemNumbers && <span className="me-1 text-gray-400">{idx + 1}.</span>}
                            {computedLabel}
                          </span>
                        )}

                        <div
                          className="fi-fo-repeater-item-header-end-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            className={`fi-fo-repeater-item-header-collapsible-actions ${collapsed ? 'fi-collapsed' : ''}`.trim()}
                          >
                            {canClone && (
                              <IconButton
                                icon="o-square-2-stack"
                                size="sm"
                                color="gray"
                                label={`Clone item ${idx + 1}`}
                                onClick={() => handleClone(idx)}
                              />
                            )}
                            {canDelete && (
                              <IconButton
                                icon="o-trash"
                                size="sm"
                                color="danger"
                                label={`Delete item ${idx + 1}`}
                                onClick={() => handleDelete(idx)}
                              />
                            )}
                          </div>

                          {collapsible && (
                            <IconButton
                              icon="o-chevron-up"
                              size="sm"
                              color="gray"
                              label={collapsed ? 'Expand item' : 'Collapse item'}
                              onClick={() => toggleCollapse(item.id)}
                              className={`fi-fo-repeater-item-chevron ${collapsed ? 'fi-collapsed' : ''}`.trim()}
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {!collapsed && (
                      <div
                        className={`fi-fo-repeater-item-content ${compact ? 'fi-fo-repeater-item-content-compact' : ''}`.trim()}
                      >
                        {renderItem(item, idx, (patch) => handleUpdate(idx, patch))}
                      </div>
                    )}
                  </div>

                  {idx < value.length - 1 && (addBetween || labelBetweenItems) && (
                    <div className="fi-fo-repeater-between-items">
                      <span className="fi-fo-repeater-between-rule" />
                      {labelBetweenItems && (
                        <span className="fi-fo-repeater-between-label">{labelBetweenItems}</span>
                      )}
                      {addBetween && canAdd && (
                        <Button
                          size="xs"
                          color="gray"
                          outlined
                          icon="o-plus"
                          onClick={() => handleAdd(idx + 1)}
                        >
                          Insert
                        </Button>
                      )}
                      <span className="fi-fo-repeater-between-rule" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}

        {canAdd && (
          <div className={`fi-fo-repeater-add ${addAlignClass}`.trim()}>
            <Button
              size="sm"
              color="gray"
              outlined
              icon="o-plus"
              onClick={() => handleAdd()}
            >
              {addActionLabel}
            </Button>
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
