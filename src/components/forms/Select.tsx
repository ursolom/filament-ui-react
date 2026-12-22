/**
 * Select — FORM-003-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Select.php (2226 lines)
 * - packages/forms/resources/css/components/select.css
 * - packages/forms/resources/js/components/select.js
 * - packages/support/resources/css/components/input/select.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Native mode uses InputWrapper + InputSelect (PRIM-018-001); custom rich dropdown
 *   is forced whenever searchable, multiple, or allowHtml is enabled (~line 2025).
 * - Custom control: button.fi-select-input-btn (min-h-9, py-1.5 ps-3 pe-8, pe-14 clearable).
 * - Multiple badges: flex flex-wrap gap-1.5 with primitive Badge (PRIM-003-001) + delete button.
 * - Reorderable multiple badges: cursor-move.
 * - Clear button (×): size-4 at end-8, cursor-pointer.
 * - Dropdown: max-h-60, divide-y gray-100/dark white/5; sticky search top-0 z-10 bg-white/dark gray-900.
 * - Disabled custom select: cursor-not-allowed opacity-70.
 * - Messages: px-3 py-2 text-sm gray-500/dark gray-400.
 * - Create/edit option modal hooks via Modal (PRIM-024-001) & IconButton (PRIM-013-001).
 *
 * INFERRED / TODO-VERIFY:
 * - Exact keyboard navigation map (ArrowUp/Down/Enter/Escape/Home/End), search debounce
 *   default (500ms), and HTML5 drag-and-drop reordering details (exact select.js not extracted per §13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton) & Badge (PRIM-003-001) only. Tokens only.
 */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  createSelectOptionsLoader,
  type SelectOptionsEndpoint,
} from '../../adapters';

export {
  createSelectOptionsLoader,
  mapSelectOption,
  type SelectOptionsEndpoint,
} from '../../adapters';
import { FloatingPortal, isInsideFloatingPortal } from '../primitives/FloatingPortal';
import { Badge } from '../primitives/Badge';
import type { FilamentColor } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { Input } from '../primitives/Input';
import { InputSelect } from '../primitives/InputSelect';
import { InputWrapper } from '../primitives/InputWrapper';
import { LoadingIndicator } from '../primitives/LoadingIndicator';
import { Modal } from '../primitives/Modal';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import {
  buildDescribedBy,
  flattenOptions,
  isOptionGroup,
  resolveErrorList,
  type BaseFieldProps,
  type FieldKey,
  type FieldOption,
  type FieldOptionsEntry,
} from './types';

export type SelectOptionsLoader = (
  query: string,
) => Promise<readonly FieldOptionsEntry[]>;

export type SelectOptionsSource =
  | readonly FieldOptionsEntry[]
  | SelectOptionsLoader;

export interface SelectProps extends BaseFieldProps {
  /** Controlled value (scalar key for single, array of keys for multiple) */
  value: FieldKey | FieldKey[] | null;
  /** Change callback */
  onChange: (value: FieldKey | FieldKey[] | null) => void;
  /** Static options (flat or grouped) or async search loader.
   *  Optional when loadOptions/optionsEndpoint is set. */
  options?: SelectOptionsSource;
  /** Async loader shorthand: (query) => Promise<options>. Your API
   *  call, your mapping. Wins over options/optionsEndpoint. */
  loadOptions?: SelectOptionsLoader;
  /** Endpoint shorthand: GET your URL with the search text and map
   *  rows to options (see SelectOptionsEndpoint). */
  optionsEndpoint?: string | SelectOptionsEndpoint;
  /** Allow selecting multiple values rendered as removable badges */
  multiple?: boolean;
  /** Enable sticky search filter bar (forces custom dropdown) */
  searchable?: boolean;
  /** Match search against option labels (default true) */
  searchLabels?: boolean;
  /** Match search against option values (default false) */
  searchValues?: boolean;
  /** Debounce delay in ms for async search (default 500 — INFERRED) */
  searchDebounce?: number;
  /** Use native <select> when not searchable/multiple/allowHtml (default true for simple single selects) */
  native?: boolean;
  /** Render a clear (×) button when a value is selected */
  clearable?: boolean;
  /** Allow drag-reordering of selected badges in multiple mode (cursor-move) */
  reorderable?: boolean;
  /** Force custom dropdown when rendering rich labels */
  allowHtml?: boolean;
  /** Wrap long option labels instead of truncating */
  wrapOptionLabels?: boolean;
  /** Dropdown placement relative to trigger */
  position?: 'bottom' | 'top';
  /** Maximum number of options rendered in dropdown */
  optionsLimit?: number;
  /** Maximum items selectable in multiple mode */
  maxItems?: number;
  /** Message when options array is empty */
  noOptionsMessage?: string;
  /** Message when search returns no matches */
  noSearchResultsMessage?: string;
  /** Placeholder text inside search input */
  searchPrompt?: string;
  /** Message shown while async search is running */
  searchingMessage?: string;
  /** External loading state (prefix spinner) */
  loading?: boolean;
  /** Predicate to disable individual options */
  disableOptionWhen?: (option: FieldOption) => boolean;
  /** Prefix/suffix affixes */
  prefix?: ReactNode;
  suffix?: ReactNode;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  prefixIconColor?: FilamentColor;
  suffixIconColor?: FilamentColor;
  inlinePrefix?: boolean;
  inlineSuffix?: boolean;
  prefixActions?: ReactNode;
  suffixActions?: ReactNode;
  /** Optional inline create-option button calling handler or opening modal */
  onCreateOption?: () => void;
  /** Optional modal heading when using built-in create-option modal */
  createOptionModalHeading?: string;
  /** Optional modal form content rendered inside built-in create-option Modal */
  createOptionForm?: (helpers: { close: () => void }) => ReactNode;
}

export function Select({
  id: providedId,
  name,
  value,
  onChange,
  options: optionsProp,
  loadOptions,
  optionsEndpoint,
  multiple = false,
  searchable = false,
  searchLabels = true,
  searchValues = false,
  searchDebounce = 500,
  native = false,
  clearable = true,
  reorderable = false,
  allowHtml = false,
  wrapOptionLabels = false,
  position = 'bottom',
  optionsLimit,
  maxItems,
  noOptionsMessage = 'No options',
  noSearchResultsMessage = 'No options match your search.',
  searchPrompt = 'Start typing to search...',
  searchingMessage = 'Searching...',
  loading = false,
  disableOptionWhen,
  prefix,
  suffix,
  prefixIcon,
  suffixIcon,
  prefixIconColor,
  suffixIconColor,
  inlinePrefix,
  inlineSuffix,
  prefixActions,
  suffixActions,
  onCreateOption,
  createOptionModalHeading = 'Create option',
  createOptionForm,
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
  required,
  markAsRequired,
  requiredDescription,
  disabled,
  disabledOn,
  error,
  showAllValidationMessages,
  placeholder = 'Select an option',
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
}: SelectProps) {
  const autoId = useId();
  const id = providedId ?? `fi-field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${autoId}`;
  const listboxId = `${id}-listbox`;

  const schema = useSchema();
  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const endpointLoader = useMemo(
    () =>
      optionsEndpoint
        ? createSelectOptionsLoader(
            typeof optionsEndpoint === 'string'
              ? { url: optionsEndpoint }
              : optionsEndpoint,
          )
        : undefined,
    // Endpoint objects are typically inline literals; key on their
    // serializable identity so the loader is stable across renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(optionsEndpoint ?? null)],
  );
  const options: SelectOptionsSource =
    loadOptions ?? endpointLoader ?? optionsProp ?? [];
  const isAsync = typeof options === 'function';
  // Per spec §6 (~Select.php line 2025): custom dropdown is forced when searchable, multiple, allowHtml, or async
  const useNative = native && !searchable && !multiple && !allowHtml && !isAsync;

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [asyncEntries, setAsyncEntries] = useState<readonly FieldOptionsEntry[]>([]);
  const [asyncLoading, setAsyncLoading] = useState(false);
  const [knownOptionsMap, setKnownOptionsMap] = useState<Map<FieldKey, FieldOption>>(
    () => new Map()
  );
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [dragKey, setDragKey] = useState<FieldKey | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const errors = resolveErrorList(error);
  const isInvalid = errors.length > 0;
  const showRequiredDescription =
    (Boolean(required) || Boolean(markAsRequired)) &&
    !isDisabled &&
    Boolean(requiredDescription);

  const describedBy = buildDescribedBy({
    helperId: helperText ? `${id}-helper` : undefined,
    errorId: isInvalid ? `${id}-error` : undefined,
    requiredId: showRequiredDescription ? `${id}-required` : undefined,
  });

  // Load async options with debounce when open or query changes
  useEffect(() => {
    if (!isAsync || !open) return;
    let cancelled = false;
    setAsyncLoading(true);
    const timer = window.setTimeout(() => {
      options(searchQuery)
        .then((loaded) => {
          if (cancelled) return;
          setAsyncEntries(loaded);
          setKnownOptionsMap((prev) => {
            const next = new Map(prev);
            for (const opt of flattenOptions(loaded)) {
              next.set(opt.value, opt);
            }
            return next;
          });
        })
        .catch(() => {
          if (!cancelled) setAsyncEntries([]);
        })
        .finally(() => {
          if (!cancelled) setAsyncLoading(false);
        });
    }, searchQuery.length === 0 ? 0 : searchDebounce);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isAsync, open, options, searchDebounce, searchQuery]);

  // Cache static option metadata for label lookup
  const sourceEntries: readonly FieldOptionsEntry[] = isAsync ? asyncEntries : options;
  const flatSourceOptions = useMemo(
    () => flattenOptions(sourceEntries),
    [sourceEntries]
  );

  const lookupOption = useCallback(
    (key: FieldKey): FieldOption | undefined => {
      const found = flatSourceOptions.find((o) => o.value === key);
      return found ?? knownOptionsMap.get(key);
    },
    [flatSourceOptions, knownOptionsMap]
  );

  // Filter options client-side for static searchable selects
  const filteredEntries = useMemo<readonly FieldOptionsEntry[]>(() => {
    let working: readonly FieldOptionsEntry[] = sourceEntries;

    if (!isAsync && searchable && searchQuery.trim().length > 0) {
      const q = searchQuery.trim().toLowerCase();
      const matches = (opt: FieldOption) => {
        if (searchLabels && opt.label.toLowerCase().includes(q)) return true;
        if (searchValues && String(opt.value).toLowerCase().includes(q)) return true;
        return false;
      };

      const next: FieldOptionsEntry[] = [];
      for (const entry of sourceEntries) {
        if (isOptionGroup(entry)) {
          const matchedOpts = entry.options.filter(matches);
          if (matchedOpts.length > 0) {
            next.push({ label: entry.label, options: matchedOpts });
          }
        } else if (matches(entry)) {
          next.push(entry);
        }
      }
      working = next;
    }

    if (optionsLimit !== undefined && optionsLimit >= 0) {
      let remaining = optionsLimit;
      const capped: FieldOptionsEntry[] = [];
      for (const entry of working) {
        if (remaining <= 0) break;
        if (isOptionGroup(entry)) {
          const slice = entry.options.slice(0, remaining);
          if (slice.length > 0) {
            capped.push({ label: entry.label, options: slice });
            remaining -= slice.length;
          }
        } else {
          capped.push(entry);
          remaining -= 1;
        }
      }
      working = capped;
    }

    return working;
  }, [sourceEntries, isAsync, searchable, searchQuery, searchLabels, searchValues, optionsLimit]);

  const navigableOptions = useMemo(
    () =>
      flattenOptions(filteredEntries).filter(
        (opt) => !(opt.disabled || disableOptionWhen?.(opt))
      ),
    [filteredEntries, disableOptionWhen]
  );

  // Selected keys array for unified rendering
  const selectedKeys = useMemo<FieldKey[]>(() => {
    if (multiple) {
      return Array.isArray(value) ? value : [];
    }
    if (value === null || value === undefined || value === '') return [];
    if (Array.isArray(value)) return value.slice(0, 1);
    return [value];
  }, [multiple, value]);

  const hasSelection = selectedKeys.length > 0;
  const maxReached =
    multiple && maxItems !== undefined && selectedKeys.length >= maxItems;

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node) && !isInsideFloatingPortal(event.target)) {
        setOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  // Autofocus search input when dropdown opens
  useEffect(() => {
    if (open && searchable) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
    if (!open) {
      setSearchQuery('');
    }
  }, [open, searchable]);

  const selectKey = (option: FieldOption) => {
    const isOptionDisabled = Boolean(option.disabled || disableOptionWhen?.(option));
    if (isOptionDisabled || isDisabled) return;

    if (multiple) {
      const exists = selectedKeys.includes(option.value);
      if (exists) {
        onChange(selectedKeys.filter((k) => k !== option.value));
      } else if (!maxReached) {
        onChange([...selectedKeys, option.value]);
      }
      return;
    }

    onChange(option.value);
    setOpen(false);
    setHighlightedIndex(-1);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const removeKey = (key: FieldKey) => {
    if (isDisabled) return;
    if (multiple) {
      onChange(selectedKeys.filter((k) => k !== key));
    } else {
      onChange(null);
    }
  };

  const handleClear = () => {
    if (isDisabled) return;
    onChange(multiple ? [] : null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const handleReorder = (fromKey: FieldKey, toKey: FieldKey) => {
    if (!multiple || !reorderable || fromKey === toKey) return;
    const fromIdx = selectedKeys.indexOf(fromKey);
    const toIdx = selectedKeys.indexOf(toKey);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...selectedKeys];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChange(next);
  };

  // INFERRED / TODO-VERIFY keyboard map (exact select.js not extracted per spec §13)
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isDisabled) return;

    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        setOpen(false);
        setHighlightedIndex(-1);
        triggerRef.current?.focus();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(0);
      } else if (navigableOptions.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % navigableOptions.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(Math.max(0, navigableOptions.length - 1));
      } else if (navigableOptions.length > 0) {
        setHighlightedIndex((prev) =>
          prev <= 0 ? navigableOptions.length - 1 : prev - 1
        );
      }
      return;
    }

    if (event.key === 'Enter' && open && highlightedIndex >= 0) {
      const target = navigableOptions[highlightedIndex];
      if (target) {
        event.preventDefault();
        selectKey(target);
      }
    }
  };

  const hasCreateAction = Boolean(onCreateOption || createOptionForm);
  const builtInSuffixActions = hasCreateAction ? (
    <>
      <IconButton
        icon="o-plus"
        label={createOptionModalHeading}
        tooltip={createOptionModalHeading}
        size="sm"
        color="gray"
        disabled={isDisabled}
        onClick={() => {
          if (createOptionForm) {
            setCreateModalOpen(true);
          } else {
            onCreateOption?.();
          }
        }}
      />
      {suffixActions}
    </>
  ) : (
    suffixActions
  );

  // Native <select> branch
  if (useNative) {
    const nativeValue =
      value === null || value === undefined || Array.isArray(value)
        ? ''
        : String(value);

    return (
      <FieldWrapper
        id={id}
        name={name}
        label={label}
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
        <InputWrapper
          prefix={prefix}
          suffix={suffix}
          prefixIcon={prefixIcon}
          suffixIcon={suffixIcon}
          prefixIconColor={prefixIconColor}
          suffixIconColor={suffixIconColor}
          inlinePrefix={inlinePrefix}
          inlineSuffix={inlineSuffix}
          prefixActions={prefixActions}
          suffixActions={builtInSuffixActions}
          valid={!isInvalid}
          disabled={isDisabled}
          loading={loading}
        >
          <InputSelect
            id={id}
            name={name}
            value={nativeValue}
            inlinePrefix={inlinePrefix}
            disabled={isDisabled}
            required={required}
            aria-invalid={isInvalid || undefined}
            aria-describedby={describedBy}
            onChange={(event) => {
              const raw = event.target.value;
              if (raw === '') {
                onChange(null);
                return;
              }
              const matched = flatSourceOptions.find(
                (o) => String(o.value) === raw
              );
              onChange(matched ? matched.value : raw);
            }}
          >
            {placeholder && (
              <option value="" disabled={required}>
                {placeholder}
              </option>
            )}
            {sourceEntries.map((entry, idx) =>
              isOptionGroup(entry) ? (
                <optgroup key={`${entry.label}-${idx}`} label={entry.label}>
                  {entry.options.map((opt) => (
                    <option
                      key={String(opt.value)}
                      value={String(opt.value)}
                      disabled={opt.disabled || disableOptionWhen?.(opt)}
                    >
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
              ) : (
                <option
                  key={String(entry.value)}
                  value={String(entry.value)}
                  disabled={entry.disabled || disableOptionWhen?.(entry)}
                >
                  {entry.label}
                </option>
              )
            )}
          </InputSelect>
        </InputWrapper>

        {createOptionForm && (
          <Modal
            open={createModalOpen}
            onClose={() => setCreateModalOpen(false)}
            heading={createOptionModalHeading}
            width="lg"
          >
            {createOptionForm({ close: () => setCreateModalOpen(false) })}
          </Modal>
        )}
      </FieldWrapper>
    );
  }

  // Custom rich select branch
  const showClearBtn = clearable && hasSelection && !isDisabled;
  const triggerClasses = [
    'fi-select-input-btn',
    inlinePrefix ? 'fi-select-input-has-inline-prefix' : '',
    showClearBtn ? 'fi-select-input-has-clear' : '',
    isDisabled ? 'fi-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const renderOptionButton = (option: FieldOption) => {
    const isSelected = selectedKeys.includes(option.value);
    const isOptDisabled = Boolean(
      option.disabled ||
        disableOptionWhen?.(option) ||
        (!isSelected && maxReached)
    );
    const navIdx = navigableOptions.findIndex((o) => o.value === option.value);
    const isHighlighted = navIdx >= 0 && navIdx === highlightedIndex;

    const optionClasses = [
      'fi-select-input-option',
      isSelected ? 'fi-select-input-option-selected' : '',
      isHighlighted ? 'fi-select-input-option-active' : '',
      isOptDisabled ? 'fi-select-input-option-disabled' : '',
      wrapOptionLabels ? 'fi-wrap' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        key={String(option.value)}
        type="button"
        role="option"
        aria-selected={isSelected}
        aria-disabled={isOptDisabled || undefined}
        disabled={isOptDisabled}
        className={optionClasses}
        onMouseEnter={() => {
          if (!isOptDisabled && navIdx >= 0) setHighlightedIndex(navIdx);
        }}
        onClick={() => selectKey(option)}
      >
        <span className="min-w-0 flex-1 text-start">
          <span className="fi-select-input-option-label block">
            {option.label}
          </span>
          {option.description && (
            <span className="block text-xs font-normal text-gray-500 dark:text-gray-400">
              {option.description}
            </span>
          )}
        </span>
        {isSelected && <Icon name="check" size="sm" className="shrink-0" />}
      </button>
    );
  };

  const hasFilteredResults = flattenOptions(filteredEntries).length > 0;

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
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
      className={`fi-fo-select ${className}`.trim()}
    >
      <div ref={rootRef} className="fi-select-input-ctn" onKeyDown={handleKeyDown}>
        <InputWrapper
          prefix={prefix}
          suffix={suffix}
          prefixIcon={prefixIcon}
          suffixIcon={suffixIcon}
          prefixIconColor={prefixIconColor}
          suffixIconColor={suffixIconColor}
          inlinePrefix={inlinePrefix}
          inlineSuffix={inlineSuffix}
          prefixActions={prefixActions}
          suffixActions={builtInSuffixActions}
          valid={!isInvalid}
          disabled={isDisabled}
          loading={loading || (isAsync && asyncLoading && !open)}
        >
          <div className="relative">
            <button
              ref={triggerRef}
              id={id}
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-controls={open ? listboxId : undefined}
              aria-haspopup="listbox"
              aria-invalid={isInvalid || undefined}
              aria-describedby={describedBy}
              disabled={isDisabled}
              className={triggerClasses}
              onClick={() => {
                if (!isDisabled) setOpen((prev) => !prev);
              }}
            >
              {multiple && hasSelection ? (
                <div className="fi-select-input-value-badges-ctn">
                  {selectedKeys.map((key) => {
                    const opt = lookupOption(key);
                    const badgeLabel = opt?.label ?? String(key);
                    return (
                      <span
                        key={String(key)}
                        draggable={reorderable && !isDisabled}
                        onDragStart={(e) => {
                          if (!reorderable || isDisabled) return;
                          setDragKey(key);
                          e.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragOver={(e) => {
                          if (!reorderable || isDisabled) return;
                          e.preventDefault();
                        }}
                        onDrop={(e) => {
                          if (!reorderable || isDisabled || dragKey === null) return;
                          e.preventDefault();
                          e.stopPropagation();
                          handleReorder(dragKey, key);
                          setDragKey(null);
                        }}
                        onDragEnd={() => setDragKey(null)}
                        className={
                          reorderable && !isDisabled
                            ? 'fi-select-input-badge-reorderable'
                            : undefined
                        }
                      >
                        <Badge
                          color={opt?.color ?? 'primary'}
                          size="sm"
                          disabled={isDisabled}
                          deleteLabel={`Remove ${badgeLabel}`}
                          onDelete={
                            isDisabled
                              ? undefined
                              : (e) => {
                                  e.stopPropagation();
                                  removeKey(key);
                                }
                          }
                        >
                          {badgeLabel}
                        </Badge>
                      </span>
                    );
                  })}
                </div>
              ) : hasSelection ? (
                <span className="fi-select-input-value-label">
                  {lookupOption(selectedKeys[0])?.label ?? String(selectedKeys[0])}
                </span>
              ) : (
                <span className="fi-select-input-placeholder">{placeholder}</span>
              )}
            </button>

            {showClearBtn && (
              <button
                type="button"
                aria-label="Clear selection"
                className="fi-select-input-clear-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
              >
                <Icon name="x-mark" size="sm" />
              </button>
            )}
          </div>
        </InputWrapper>

        {open && !isDisabled && (
          <FloatingPortal anchorRef={rootRef} matchWidth offset={4} placement={position === 'top' ? 'top-start' : 'bottom-start'}>
          <div
            id={listboxId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            className={`fi-select-input-dropdown ${position === 'top' ? 'fi-position-top' : ''}`.trim()}
          >
            {searchable && (
              <div className="fi-select-input-search-ctn">
                <InputWrapper prefixIcon="magnifying-glass">
                  <Input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    placeholder={searchPrompt}
                    aria-label={searchPrompt}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setHighlightedIndex(0);
                    }}
                  />
                </InputWrapper>
              </div>
            )}

            {isAsync && asyncLoading ? (
              <div className="fi-select-input-message">
                <LoadingIndicator size="sm" />
                <span>{searchingMessage}</span>
              </div>
            ) : !hasFilteredResults ? (
              <div className="fi-select-input-message">
                {searchQuery.trim().length > 0
                  ? noSearchResultsMessage
                  : noOptionsMessage}
              </div>
            ) : (
              <div className="fi-select-input-options-ctn">
                {filteredEntries.map((entry, idx) =>
                  isOptionGroup(entry) ? (
                    <div key={`${entry.label}-${idx}`} role="group" aria-label={entry.label}>
                      <div className="fi-select-input-option-group-label">
                        {entry.label}
                      </div>
                      {entry.options.map((opt) => renderOptionButton(opt))}
                    </div>
                  ) : (
                    renderOptionButton(entry)
                  )
                )}
              </div>
            )}
          </div>
          </FloatingPortal>
        )}
      </div>

      {createOptionForm && (
        <Modal
          open={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
          heading={createOptionModalHeading}
          width="lg"
        >
          {createOptionForm({ close: () => setCreateModalOpen(false) })}
        </Modal>
      )}
    </FieldWrapper>
  );
}
