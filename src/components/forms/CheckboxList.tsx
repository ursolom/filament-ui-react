/**
 * CheckboxList — FORM-006-001
 *
 * Pinned source:
 * - packages/forms/src/Components/CheckboxList.php (731 lines)
 * - packages/forms/resources/css/components/checkbox-list.css
 * - packages/forms/resources/js/components/checkbox-list.js
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Optional search input wrapper (mb-4), bulk toggleable actions row (mb-2).
 * - Options grid gap-4; option flex gap-x-3: InputCheckbox (mt-1) + text grid (text-sm leading-6).
 * - Label font-medium gray-950/dark white; description gray-500/dark gray-400.
 * - Disabled option: label gray-400/dark gray-500, description gray-300/dark gray-600.
 * - Grid direction 'column': -mt-4 block, option break-inside-avoid pt-4 (CSS columns).
 *
 * INFERRED / TODO-VERIFY:
 * - Search matching covers label and description (spec §13 notes exact matching rules not extracted).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (InputWrapper) & Link (PRIM-020-001) only. Tokens only.
 */

import { useId, useMemo, useState } from 'react';
import { Input } from '../primitives/Input';
import { InputCheckbox } from '../primitives/InputCheckbox';
import { InputWrapper } from '../primitives/InputWrapper';
import { Link } from '../primitives/Link';
import { resolveDirectionColProps, resolveGridProps } from '../schemas/gridUtils';
import { resolveDisabled, useSchema } from '../schemas/schema';
import type { ColumnsConfig } from '../schemas/types';
import { FieldWrapper } from './FieldWrapper';
import {
  buildDescribedBy,
  resolveErrorList,
  type BaseFieldProps,
  type FieldKey,
  type FieldOption,
} from './types';

export interface CheckboxListProps extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled array of selected keys */
  value: FieldKey[];
  /** Change callback */
  onChange: (value: FieldKey[]) => void;
  /** Option definitions */
  options: readonly FieldOption[];
  /** Separate descriptions map keyed by option value (overrides option.description) */
  descriptions?: Record<string, string>;
  /** Responsive column count or breakpoint map */
  columns?: ColumnsConfig;
  /** Layout direction: 'row' CSS grid or 'column' CSS multi-column */
  gridDirection?: 'row' | 'column';
  /** Show client-side search filter input */
  searchable?: boolean;
  /** Search input placeholder */
  searchPrompt?: string;
  /** Message when search returns no matches */
  noSearchResultsMessage?: string;
  /** Show Select all / Deselect all bulk toggle actions */
  bulkToggleable?: boolean;
  /** Maximum selectable items */
  maxItems?: number;
  /** Predicate to disable individual options */
  disableOptionWhen?: (option: FieldOption) => boolean;
}

export function CheckboxList({
  id: providedId,
  name,
  value,
  onChange,
  options,
  descriptions,
  columns = 1,
  gridDirection = 'row',
  searchable = false,
  searchPrompt = 'Search...',
  noSearchResultsMessage = 'No options match your search.',
  bulkToggleable = false,
  maxItems,
  disableOptionWhen,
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
}: CheckboxListProps) {
  const autoId = useId();
  const id = providedId ?? `fi-field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${autoId}`;
  const [searchQuery, setSearchQuery] = useState('');

  const schema = useSchema();
  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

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

  const filteredOptions = useMemo(() => {
    if (!searchable || searchQuery.trim().length === 0) return options;
    const q = searchQuery.trim().toLowerCase();
    // INFERRED: matches label & description (exact checkbox-list.js rules unverified per spec §13)
    return options.filter((opt) => {
      const desc = descriptions?.[String(opt.value)] ?? opt.description ?? '';
      return (
        opt.label.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
      );
    });
  }, [options, searchable, searchQuery, descriptions]);

  const selectableKeys = useMemo(
    () =>
      filteredOptions
        .filter((opt) => !opt.disabled && !disableOptionWhen?.(opt))
        .map((opt) => opt.value),
    [filteredOptions, disableOptionWhen]
  );

  const allSelected =
    selectableKeys.length > 0 && selectableKeys.every((k) => value.includes(k));
  const maxReached = maxItems !== undefined && value.length >= maxItems;

  const toggleKey = (opt: FieldOption, nextChecked: boolean) => {
    if (isDisabled || opt.disabled || disableOptionWhen?.(opt)) return;
    if (nextChecked) {
      if (maxReached && !value.includes(opt.value)) return;
      if (!value.includes(opt.value)) {
        onChange([...value, opt.value]);
      }
    } else {
      onChange(value.filter((k) => k !== opt.value));
    }
  };

  const handleSelectAll = () => {
    if (isDisabled) return;
    const merged = Array.from(new Set([...value, ...selectableKeys]));
    onChange(maxItems !== undefined ? merged.slice(0, maxItems) : merged);
  };

  const handleDeselectAll = () => {
    if (isDisabled) return;
    const removeSet = new Set(selectableKeys);
    onChange(value.filter((k) => !removeSet.has(k)));
  };

  // Options use the schema grid contract: fi-grid + --cols-* vars,
  // integer columns apply at lg only (1 column below).
  const resolvedGrid =
    gridDirection === 'column'
      ? resolveDirectionColProps(columns, 1)
      : resolveGridProps(columns, 1);

  const optionsClasses = [
    'fi-fo-checkbox-list-options',
    'fi-grid',
    gridDirection === 'column' ? 'fi-grid-direction-col' : '',
    resolvedGrid.className,
  ]
    .filter(Boolean)
    .join(' ');

  const optionsStyle = resolvedGrid.style;

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      labelTag="span"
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
      className={`fi-fo-checkbox-list ${className}`.trim()}
    >
      <div
        role="group"
        aria-labelledby={!disableLabel ? `${id}-label` : undefined}
        aria-describedby={describedBy}
        aria-invalid={isInvalid || undefined}
      >
        {searchable && (
          <div className="fi-fo-checkbox-list-search-input-wrp">
            <InputWrapper prefixIcon="magnifying-glass" disabled={isDisabled}>
              <Input
                type="search"
                value={searchQuery}
                placeholder={searchPrompt}
                aria-label={searchPrompt}
                disabled={isDisabled}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </InputWrapper>
          </div>
        )}

        {bulkToggleable && !isDisabled && selectableKeys.length > 0 && (
          <div className="fi-fo-checkbox-list-actions">
            {!allSelected ? (
              <Link
                tag="button"
                size="sm"
                color="primary"
                onClick={handleSelectAll}
              >
                Select all
              </Link>
            ) : (
              <Link
                tag="button"
                size="sm"
                color="primary"
                onClick={handleDeselectAll}
              >
                Deselect all
              </Link>
            )}
          </div>
        )}

        {filteredOptions.length === 0 ? (
          <p className="fi-fo-checkbox-list-no-search-results-message">
            {noSearchResultsMessage}
          </p>
        ) : (
          <div className={optionsClasses} style={optionsStyle}>
            {filteredOptions.map((opt) => {
              const checked = value.includes(opt.value);
              const optDisabled =
                isDisabled ||
                Boolean(opt.disabled || disableOptionWhen?.(opt)) ||
                (!checked && maxReached);
              const desc = descriptions?.[String(opt.value)] ?? opt.description;
              const optId = `${id}-opt-${String(opt.value).replace(/[^a-zA-Z0-9_-]/g, '-')}`;

              return (
                <div
                  key={String(opt.value)}
                  className={`fi-fo-checkbox-list-option-ctn ${optDisabled ? 'fi-disabled' : ''}`.trim()}
                >
                  <label htmlFor={optId} className="fi-fo-checkbox-list-option-label">
                    <InputCheckbox
                      id={optId}
                      name={`${name}[]`}
                      value={String(opt.value)}
                      checked={checked}
                      disabled={optDisabled}
                      valid={!isInvalid}
                      className="fi-fo-checkbox-list-option-input"
                      onChange={(e) => toggleKey(opt, e.target.checked)}
                    />
                    <span className="fi-fo-checkbox-list-option-text">
                      <span className="fi-fo-checkbox-list-option-label-text">
                        {opt.label}
                      </span>
                      {desc && (
                        <span className="fi-fo-checkbox-list-option-description">
                          {desc}
                        </span>
                      )}
                    </span>
                  </label>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
