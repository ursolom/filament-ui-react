/**
 * MorphToSelect — FORM-026-001
 *
 * Pinned source:
 * - packages/forms/src/Components/MorphToSelect.php (364 lines)
 * - packages/forms/src/Components/MorphToSelect/Type.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Extends schemas Component (not Field); composes two child selectors:
 *   type selector (Select OR ToggleButtons via typeAsToggleButtons) + key selector (Select).
 *
 * INFERRED / TODO-VERIFY:
 * - Exact layout spacing, child state paths, label derivation, and Type API details
 *   are INFERRED / TODO-VERIFY per spec §5, §8 & §13.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Composes Select (FORM-003-001) and ToggleButtons (FORM-008-001). Tokens only.
 */

import { useId } from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { Select, type SelectOptionsSource } from './Select';
import { ToggleButtons } from './ToggleButtons';
import type { BaseFieldProps, FieldKey } from './types';

export interface MorphToSelectType {
  value: string;
  label: string;
  /** Sync options array or async search loader for records of this type */
  options: SelectOptionsSource;
  icon?: IconName;
  color?: FilamentColor;
  keyLabel?: string;
  keyPlaceholder?: string;
}

export interface MorphToSelectValue {
  type: string;
  id: FieldKey | null;
}

export interface MorphToSelectProps extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled polymorphic { type, id } value or null */
  value: MorphToSelectValue | null;
  /** Change callback */
  onChange: (value: MorphToSelectValue | null) => void;
  /** Registered morph types */
  types: readonly MorphToSelectType[];
  /** Render type selector as ToggleButtons instead of Select */
  typeAsToggleButtons?: boolean;
  /** Enable search in the record key select */
  searchable?: boolean;
  /** Use native select where supported */
  native?: boolean;
  /** Allow clearing selections */
  clearable?: boolean;
  /** Label for the type selector (default 'Type') */
  typeLabel?: string;
  /** Placeholder for the type selector (default 'Select type') */
  typePlaceholder?: string;
  /** Fallback label for the key selector (default 'Record') */
  keyLabel?: string;
  /** Fallback placeholder for the key selector (default 'Select record') */
  keyPlaceholder?: string;
}

export function MorphToSelect({
  id: providedId,
  name,
  value,
  onChange,
  types,
  typeAsToggleButtons = false,
  searchable = false,
  native = true,
  clearable = true,
  typeLabel = 'Type',
  typePlaceholder = 'Select type',
  keyLabel = 'Record',
  keyPlaceholder = 'Select record',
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
}: MorphToSelectProps) {
  const autoId = useId();
  const id = providedId ?? `fi-morph-${autoId}`;
  const schema = useSchema();

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const activeType = types.find((t) => t.value === value?.type) ?? null;

  const typeOptions = types.map((t) => ({
    value: t.value,
    label: t.label,
    icon: t.icon,
    color: t.color,
  }));

  const handleTypeChange = (nextRaw: FieldKey | FieldKey[] | boolean | null) => {
    const nextType = typeof nextRaw === 'string' ? nextRaw : null;
    if (!nextType) {
      onChange(null);
      return;
    }
    onChange({ type: nextType, id: null });
  };

  const handleKeyChange = (nextRaw: FieldKey | FieldKey[] | null) => {
    if (!activeType) return;
    const nextId = Array.isArray(nextRaw) ? (nextRaw[0] ?? null) : nextRaw;
    onChange({ type: activeType.value, id: nextId });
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
      <div id={id} className="fi-fo-morph-to-select">
        {typeAsToggleButtons ? (
          <ToggleButtons
            name={`${name}_type`}
            label={typeLabel}
            options={typeOptions}
            value={value?.type ?? null}
            onChange={handleTypeChange}
            inline
            grouped
            disabled={isDisabled}
            required={required}
          />
        ) : (
          <Select
            name={`${name}_type`}
            label={typeLabel}
            placeholder={typePlaceholder}
            options={typeOptions}
            value={value?.type ?? null}
            onChange={handleTypeChange}
            native={native}
            clearable={clearable}
            disabled={isDisabled}
            required={required}
          />
        )}

        {activeType && (
          <Select
            key={activeType.value}
            name={`${name}_id`}
            label={activeType.keyLabel ?? keyLabel}
            placeholder={activeType.keyPlaceholder ?? keyPlaceholder}
            options={activeType.options}
            value={value?.id ?? null}
            onChange={handleKeyChange}
            searchable={searchable}
            native={searchable ? false : native}
            clearable={clearable}
            disabled={isDisabled}
            required={required}
          />
        )}
      </div>
    </FieldWrapper>
  );
}
