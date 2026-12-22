/**
 * Builder — FORM-019-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Builder.php (2058 lines)
 * - packages/forms/resources/css/components/builder.css (206 lines)
 * - packages/forms/resources/js/components/builder.js
 * - packages/forms/resources/views/components/builder/block-picker.blade.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Items grid gap-y-4; block card rounded-xl ring-1 gray-950/5 (as Repeater).
 * - Header px-4 py-3 with block icon (gray-400) + label, end actions ms-auto.
 * - Content p-4; preview mode strips chrome (rounded-none bg-transparent ring-0, content p-0).
 * - Block picker grid (blockPickerColumns default 2), optional search filter.
 *
 * Cursor contract:
 * - Collapsible block headers: cursor-pointer.
 * - Drag reorder handles: cursor-move.
 * - Picker buttons: cursor-pointer (disabled: cursor-default opacity-50).
 *
 * INFERRED / TODO-VERIFY:
 * - Exact picker layout CSS (block-picker blade) and preview interactivity rules
 *   are TODO-VERIFY per spec §8 & §13.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton / Button / Link) only. Tokens only.
 */

import { useEffect, useId, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { FloatingPortal, isInsideFloatingPortal } from '../primitives/FloatingPortal';
import { Button } from '../primitives/Button';
import { Icon, type IconName } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { Input } from '../primitives/Input';
import { Link } from '../primitives/Link';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface BuilderBlockItem {
  id: string;
  type: string;
  data: Record<string, unknown>;
}

export interface BuilderBlockDef {
  type: string;
  label: string;
  icon?: IconName;
  maxItems?: number;
  defaultData?: Record<string, unknown>;
  /** Schema form renderer for the block */
  render: (
    data: Record<string, unknown>,
    updateData: (patch: Record<string, unknown>) => void,
    index: number
  ) => ReactNode;
  /** Optional preview renderer (used when blockPreviews=true) */
  renderPreview?: (data: Record<string, unknown>) => ReactNode;
  /** Optional dynamic header label */
  itemLabel?: (data: Record<string, unknown>, index: number) => string;
}

export interface BuilderProps extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled list of heterogeneous block items */
  value: BuilderBlockItem[];
  /** Change callback */
  onChange: (value: BuilderBlockItem[]) => void;
  /** Registered block type definitions */
  blocks: readonly BuilderBlockDef[];
  /** Allow adding blocks (default true) */
  addable?: boolean;
  /** Allow deleting blocks (default true) */
  deletable?: boolean;
  /** Allow cloning blocks (default false) */
  cloneable?: boolean;
  /** Reorder strategy (default 'drag') */
  reorderable?: 'drag' | 'buttons' | 'both' | false;
  /** Allow collapsing block items (default false) */
  collapsible?: boolean;
  /** Start items collapsed */
  defaultCollapsed?: boolean;
  /** Render block type label in headers (default true) */
  blockLabels?: boolean;
  /** Render block number index in headers (default false) */
  blockNumbers?: boolean;
  /** Render block icon in headers (default true) */
  blockIcons?: boolean;
  /** Render block header row (default true) */
  blockHeaders?: boolean;
  /** Render preview mode without card chrome when renderPreview is defined */
  blockPreviews?: boolean;
  /** Truncate long block header labels */
  truncateBlockLabel?: boolean;
  /** Show search input inside block picker */
  searchablePicker?: boolean;
  /** Number of columns in the block picker grid (default 2) */
  pickerColumns?: 1 | 2 | 3;
  /** Label for the add block trigger (default 'Add to block') */
  addActionLabel?: string;
  /** Alignment for the add action trigger (default 'center') */
  addActionAlignment?: 'start' | 'center' | 'end';
  /** Allow adding blocks between existing items */
  addBetween?: boolean;
  /** Minimum total blocks */
  minItems?: number;
  /** Maximum total blocks */
  maxItems?: number;
  /** Inset card variant */
  inset?: boolean;
}

function generateBlockId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `blk-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function Builder({
  id: providedId,
  name,
  value,
  onChange,
  blocks,
  addable = true,
  deletable = true,
  cloneable = false,
  reorderable = 'drag',
  collapsible = false,
  defaultCollapsed = false,
  blockLabels = true,
  blockNumbers = false,
  blockIcons = true,
  blockHeaders = true,
  blockPreviews = false,
  truncateBlockLabel = false,
  searchablePicker = false,
  pickerColumns = 2,
  addActionLabel = 'Add to builder',
  addActionAlignment = 'center',
  addBetween = false,
  minItems,
  maxItems,
  inset = false,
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
}: BuilderProps) {
  const autoId = useId();
  const id = providedId ?? `fi-builder-${autoId}`;
  const schema = useSchema();
  const pickerRef = useRef<HTMLDivElement>(null);
  const pickerAnchorRef = useRef<HTMLElement | null>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [pickerTargetIndex, setPickerTargetIndex] = useState<number | 'end' | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');

  useEffect(() => {
    if (pickerTargetIndex === null) return;
    const handleOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node) && !isInsideFloatingPortal(event.target)) {
        setPickerTargetIndex(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPickerTargetIndex(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [pickerTargetIndex]);

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const blockCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of value) {
      counts[item.type] = (counts[item.type] ?? 0) + 1;
    }
    return counts;
  }, [value]);

  const filteredBlocks = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return blocks;
    return blocks.filter(
      (b) => b.label.toLowerCase().includes(q) || b.type.toLowerCase().includes(q)
    );
  }, [blocks, pickerQuery]);

  const canAdd = addable && !isDisabled && (maxItems === undefined || value.length < maxItems);
  const canDelete =
    deletable && !isDisabled && (minItems === undefined || value.length > minItems);
  const canClone =
    cloneable && !isDisabled && (maxItems === undefined || value.length < maxItems);
  const showDrag = !isDisabled && (reorderable === 'drag' || reorderable === 'both');
  const showMoveButtons = !isDisabled && (reorderable === 'buttons' || reorderable === 'both');

  const isBlockTypeMaxed = (def: BuilderBlockDef): boolean =>
    def.maxItems !== undefined && (blockCounts[def.type] ?? 0) >= def.maxItems;

  const isItemCollapsed = (itemId: string): boolean =>
    collapsible && (collapsedMap[itemId] ?? defaultCollapsed);

  const toggleCollapse = (itemId: string) => {
    if (!collapsible) return;
    setCollapsedMap((prev) => ({
      ...prev,
      [itemId]: !(prev[itemId] ?? defaultCollapsed),
    }));
  };

  const handleAddBlock = (def: BuilderBlockDef) => {
    if (!canAdd || isBlockTypeMaxed(def)) return;
    const newItem: BuilderBlockItem = {
      id: generateBlockId(),
      type: def.type,
      data: { ...(def.defaultData ?? {}) },
    };
    if (pickerTargetIndex === null || pickerTargetIndex === 'end') {
      onChange([...value, newItem]);
    } else {
      const next = [...value];
      next.splice(pickerTargetIndex, 0, newItem);
      onChange(next);
    }
    setPickerTargetIndex(null);
    setPickerQuery('');
  };

  const handleUpdateData = (index: number, patch: Record<string, unknown>) => {
    if (isDisabled) return;
    onChange(
      value.map((entry, idx) =>
        idx === index ? { ...entry, data: { ...entry.data, ...patch } } : entry
      )
    );
  };

  const handleDelete = (index: number) => {
    if (!canDelete) return;
    onChange(value.filter((_, idx) => idx !== index));
  };

  const handleClone = (index: number) => {
    if (!canClone) return;
    const source = value[index];
    const def = blocks.find((b) => b.type === source.type);
    if (def && isBlockTypeMaxed(def)) return;
    const cloned: BuilderBlockItem = {
      id: generateBlockId(),
      type: source.type,
      data: { ...source.data },
    };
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

  const handleDrop = (targetIndex: number, event: DragEvent<HTMLLIElement>) => {
    event.preventDefault();
    if (!showDrag || dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    handleMove(dragIndex, targetIndex);
    setDragIndex(null);
  };

  const pickerGridClass =
    pickerColumns === 1
      ? 'grid-cols-1'
      : pickerColumns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  const alignClass =
    addActionAlignment === 'start'
      ? 'fi-align-start'
      : addActionAlignment === 'end'
        ? 'fi-align-end'
        : '';

  const renderPickerPanel = () => (
    <FloatingPortal anchorRef={pickerAnchorRef} offset={8} placement="bottom" className="fi-fo-builder">
    <div role="menu" aria-label="Select block type" className="fi-fo-builder-block-picker-panel">
      {searchablePicker && (
        <div className="mb-2">
          <Input
            type="search"
            value={pickerQuery}
            onChange={(e) => setPickerQuery(e.target.value)}
            placeholder="Search blocks..."
            aria-label="Search blocks"
            className="w-full rounded-lg bg-white ring-1 ring-gray-950/10 dark:bg-white/5 dark:ring-white/20"
          />
        </div>
      )}
      {filteredBlocks.length > 0 ? (
        <div className={`grid gap-1 ${pickerGridClass}`}>
          {filteredBlocks.map((def) => {
            const maxed = isBlockTypeMaxed(def);
            return (
              <button
                key={def.type}
                type="button"
                role="menuitem"
                disabled={maxed}
                onClick={() => handleAddBlock(def)}
                className="fi-fo-builder-block-picker-btn"
              >
                {def.icon && (
                  <Icon
                    name={def.icon}
                    size="sm"
                    className="shrink-0 text-gray-400 dark:text-gray-500"
                  />
                )}
                <span className="truncate">{def.label}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="px-3 py-2 text-center text-sm text-gray-500 dark:text-gray-400">
          No blocks match your search.
        </p>
      )}
    </div>
    </FloatingPortal>
  );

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
        ref={pickerRef}
        id={id}
        aria-invalid={hasErrors ? true : undefined}
        aria-describedby={describedBy}
        className="fi-fo-builder"
      >
        {collapsible && value.length > 1 && (
          <div className="flex items-center justify-end gap-x-3">
            <Link
              tag="button"
              size="sm"
              color="gray"
              onClick={() => {
                const next: Record<string, boolean> = {};
                value.forEach((b) => {
                  next[b.id] = true;
                });
                setCollapsedMap(next);
              }}
            >
              Collapse all
            </Link>
            <Link
              tag="button"
              size="sm"
              color="gray"
              onClick={() => {
                const next: Record<string, boolean> = {};
                value.forEach((b) => {
                  next[b.id] = false;
                });
                setCollapsedMap(next);
              }}
            >
              Expand all
            </Link>
          </div>
        )}

        {value.length > 0 && (
          <ul className="fi-fo-builder-items">
            {value.map((item, idx) => {
              const def = blocks.find((b) => b.type === item.type);
              const collapsed = isItemCollapsed(item.id);
              const isPreview = Boolean(blockPreviews && def?.renderPreview);
              const headerText = def?.itemLabel
                ? def.itemLabel(item.data, idx)
                : (def?.label ?? item.type);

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
                      'fi-fo-builder-item',
                      isPreview ? 'fi-fo-builder-item-preview' : '',
                      inset && !isPreview ? 'fi-fo-builder-item-inset' : '',
                      dragIndex === idx ? 'fi-dragging' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {blockHeaders && (
                      <div
                        className={`fi-fo-builder-item-header ${collapsible ? 'fi-collapsible' : ''}`.trim()}
                        onClick={() => collapsible && toggleCollapse(item.id)}
                      >
                        <div className="flex items-center gap-x-1" onClick={(e) => e.stopPropagation()}>
                          {showDrag && (
                            <span
                              className="fi-fo-repeater-item-reorder-handle"
                              aria-label="Reorder block"
                              title="Reorder block"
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
                                label="Move block up"
                                disabled={idx === 0}
                                onClick={() => handleMove(idx, idx - 1)}
                              />
                              <IconButton
                                icon="o-chevron-down"
                                size="xs"
                                color="gray"
                                label="Move block down"
                                disabled={idx === value.length - 1}
                                onClick={() => handleMove(idx, idx + 1)}
                              />
                            </>
                          )}
                        </div>

                        {blockIcons && def?.icon && (
                          <Icon
                            name={def.icon}
                            size="sm"
                            className="fi-fo-builder-item-header-icon"
                          />
                        )}

                        {(blockLabels || blockNumbers) && (
                          <span
                            className={`fi-fo-builder-item-header-label ${truncateBlockLabel ? 'fi-truncated' : ''}`.trim()}
                          >
                            {blockNumbers && <span className="me-1 text-gray-400">{idx + 1}.</span>}
                            {blockLabels ? headerText : null}
                          </span>
                        )}

                        <div
                          className="fi-fo-builder-item-header-end-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {canClone && (
                            <IconButton
                              icon="o-square-2-stack"
                              size="sm"
                              color="gray"
                              label={`Clone ${headerText}`}
                              disabled={def ? isBlockTypeMaxed(def) : false}
                              onClick={() => handleClone(idx)}
                            />
                          )}
                          {canDelete && (
                            <IconButton
                              icon="o-trash"
                              size="sm"
                              color="danger"
                              label={`Delete ${headerText}`}
                              onClick={() => handleDelete(idx)}
                            />
                          )}
                          {collapsible && (
                            <IconButton
                              icon="o-chevron-up"
                              size="sm"
                              color="gray"
                              label={collapsed ? 'Expand block' : 'Collapse block'}
                              onClick={() => toggleCollapse(item.id)}
                              className={`fi-fo-repeater-item-chevron ${collapsed ? 'fi-collapsed' : ''}`.trim()}
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {!collapsed && (
                      <div
                        className={`fi-fo-builder-item-content ${isPreview ? 'fi-fo-builder-item-content-preview' : ''}`.trim()}
                      >
                        {isPreview && def?.renderPreview
                          ? def.renderPreview(item.data)
                          : def?.render(item.data, (patch) => handleUpdateData(idx, patch), idx)}
                      </div>
                    )}
                  </div>

                  {addBetween && canAdd && idx < value.length - 1 && (
                    <div className="fi-fo-builder-block-picker-ctn">
                      <Button
                        size="xs"
                        color="gray"
                        outlined
                        icon="o-plus"
                        onClick={(event) => {
                          pickerAnchorRef.current = event.currentTarget;
                          setPickerQuery('');
                          setPickerTargetIndex((prev) => (prev === idx + 1 ? null : idx + 1));
                        }}
                      >
                        Insert block
                      </Button>
                      {pickerTargetIndex === idx + 1 && renderPickerPanel()}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {canAdd && (
          <div className={`fi-fo-builder-block-picker-ctn ${alignClass}`.trim()}>
            <Button
              size="sm"
              color="gray"
              outlined
              icon="o-plus"
              aria-expanded={pickerTargetIndex === 'end'}
              onClick={(event) => {
                pickerAnchorRef.current = event.currentTarget;
                setPickerQuery('');
                setPickerTargetIndex((prev) => (prev === 'end' ? null : 'end'));
              }}
            >
              {addActionLabel}
            </Button>
            {pickerTargetIndex === 'end' && renderPickerPanel()}
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
