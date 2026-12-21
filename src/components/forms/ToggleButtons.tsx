/**
 * ToggleButtons — FORM-008-001
 *
 * Pinned source:
 * - packages/forms/src/Components/ToggleButtons.php (512 lines)
 * - packages/forms/resources/css/components/toggle-buttons.css
 * - packages/support/resources/css/components/button.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes FieldWrapper (FIELD_OVERVIEW.md) + Button (PRIM-005-001) + ButtonGroup (PRIM-006-001) when grouped.
 * - Visually hidden input.fi-toggle-buttons-input (absolute opacity-0 pointer-events-none) inside each label button.
 * - Ungrouped: gap-3; inline: flex flex-wrap; fullWidth: w-full with flex-1 buttons.
 * - Grouped: fi-btn-group w-max max-w-full (fi-width-full w-full when fullWidth).
 * - Inline label column aligns sm:pt-1.5 (handled in forms.css via :has(.fi-fo-toggle-buttons)).
 * - Cursor: enabled Button shows cursor-pointer (user override); disabled shows cursor-default opacity-70.
 *
 * INFERRED / TODO-VERIFY:
 * - Exact hidden-input keyboard navigation rules (toggle-buttons.js) and exact
 *   selected-state button styling details in button.css (spec §8 & §13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Button PRIM-005-001) only. Tokens only.
 */

import { useId } from 'react';
import { Button, type ButtonSize } from '../primitives/Button';
import { ButtonGroup } from '../primitives/ButtonGroup';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import {
  buildDescribedBy,
  resolveErrorList,
  type BaseFieldProps,
  type FieldKey,
  type FieldOption,
} from './types';

export interface ToggleButtonsProps extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled value (scalar key for single, array of keys for multiple) */
  value: FieldKey | FieldKey[] | boolean | null;
  /** Change callback */
  onChange: (value: FieldKey | FieldKey[] | boolean | null) => void;
  /** Option definitions (with optional color, icon, tooltip) */
  options?: readonly FieldOption[];
  /** Boolean Yes/No preset when options are omitted */
  boolean?: boolean;
  /** Label for true option in boolean mode (default 'Yes') */
  trueLabel?: string;
  /** Label for false option in boolean mode (default 'No') */
  falseLabel?: string;
  /** Render as segmented ButtonGroup */
  grouped?: boolean;
  /** Allow selecting multiple buttons */
  multiple?: boolean;
  /** Wrap buttons inline horizontally (flex flex-wrap) */
  inline?: boolean;
  /** Stretch container and buttons full width */
  fullWidth?: boolean;
  /** Visually hide button labels (screen-reader only) */
  hiddenButtonLabels?: boolean;
  /** Button size (default 'md') */
  size?: ButtonSize;
  /** Predicate to disable individual options */
  disableOptionWhen?: (option: FieldOption) => boolean;
}

export function ToggleButtons({
  id: providedId,
  name,
  value,
  onChange,
  options,
  boolean = false,
  trueLabel = 'Yes',
  falseLabel = 'No',
  grouped = false,
  multiple = false,
  inline = false,
  fullWidth = false,
  hiddenButtonLabels = false,
  size = 'md',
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
}: ToggleButtonsProps) {
  const autoId = useId();
  const id = providedId ?? `fi-field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${autoId}`;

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

  const resolvedOptions: readonly FieldOption[] =
    options ??
    (boolean
      ? [
          { value: '1', label: trueLabel, icon: 'check', color: 'success' },
          { value: '0', label: falseLabel, icon: 'x-mark', color: 'danger' },
        ]
      : []);

  const isSelected = (opt: FieldOption): boolean => {
    if (multiple && Array.isArray(value)) {
      return value.includes(opt.value);
    }
    if (boolean && typeof value === 'boolean') {
      return (value ? '1' : '0') === String(opt.value);
    }
    return value === opt.value;
  };

  const handleToggle = (opt: FieldOption) => {
    if (isDisabled || opt.disabled || disableOptionWhen?.(opt)) return;

    if (multiple) {
      const current = Array.isArray(value) ? value : [];
      if (current.includes(opt.value)) {
        onChange(current.filter((k) => k !== opt.value));
      } else {
        onChange([...current, opt.value]);
      }
      return;
    }

    if (boolean) {
      onChange(String(opt.value) === '1');
      return;
    }

    onChange(value === opt.value && !required ? null : opt.value);
  };

  const buttons = resolvedOptions.map((opt) => {
    const selected = isSelected(opt);
    const optDisabled = isDisabled || Boolean(opt.disabled || disableOptionWhen?.(opt));
    const optId = `${id}-opt-${String(opt.value).replace(/[^a-zA-Z0-9_-]/g, '-')}`;

    return (
      <Button
        key={String(opt.value)}
        tag="label"
        htmlFor={optId}
        size={size}
        color={selected ? (opt.color ?? 'primary') : 'gray'}
        icon={opt.icon}
        tooltip={opt.tooltip}
        pressed={selected}
        disabled={optDisabled}
        labelSrOnly={hiddenButtonLabels}
        ariaLabel={hiddenButtonLabels ? opt.label : undefined}
        className="relative"
      >
        <input
          id={optId}
          type={multiple ? 'checkbox' : 'radio'}
          name={multiple ? `${name}[]` : name}
          value={String(opt.value)}
          checked={selected}
          disabled={optDisabled}
          onChange={() => handleToggle(opt)}
          className="fi-toggle-buttons-input"
        />
        {opt.label}
      </Button>
    );
  });

  const wrapperClasses = [
    'fi-fo-toggle-buttons-wrp',
    inline && !grouped ? 'fi-inline' : '',
    grouped ? 'fi-grouped' : '',
    fullWidth ? 'fi-width-full' : '',
  ]
    .filter(Boolean)
    .join(' ');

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
      className={`fi-fo-toggle-buttons ${className}`.trim()}
    >
      <div
        role={multiple ? 'group' : 'radiogroup'}
        aria-labelledby={!disableLabel ? `${id}-label` : undefined}
        aria-describedby={describedBy}
        aria-invalid={isInvalid || undefined}
      >
        {grouped ? (
          <ButtonGroup className={wrapperClasses}>{buttons}</ButtonGroup>
        ) : (
          <div className={wrapperClasses}>{buttons}</div>
        )}
      </div>
    </FieldWrapper>
  );
}
