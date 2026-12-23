/**
 * Checkbox — FORM-005-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Checkbox.php (89 lines)
 * - packages/support/resources/css/components/input/checkbox.css
 * - packages/forms/resources/css/components/field.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes FieldWrapper (FIELD_OVERVIEW.md) + InputCheckbox (PRIM-015-001).
 * - Box: size-4 (16px), rounded, bg-white/dark white/5, ring-1 gray-950/10, shadow-sm.
 * - Checked/indeterminate: primary-600/dark primary-500 with SVG check/dash.
 * - Inline layout puts checkbox in labelPrefix slot (mt-0.5, gap-x-3).
 * - Invalid: danger-600/dark danger-500 (.fi-invalid).
 * - Disabled: pointer-events-none, checked gray-400/dark gray-600.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useId } from 'react';
import { InputCheckbox } from '../primitives/InputCheckbox';
import { resolveDisabled, useSchema, useSchemaField } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, useFieldErrors, type BaseFieldProps,
  toBooleanValue,
} from './types';

export interface CheckboxProps extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled boolean state */
  checked?: boolean;
  /** Change callback */
  onChange?: (checked: boolean) => void;
  /** Initial state when uncontrolled / schema-bound by name */
  defaultChecked?: boolean;
  /** Indeterminate visual state synced via DOM ref */
  indeterminate?: boolean;
  /** Place checkbox inline beside its label (default true per Filament Checkbox usage) */
  inline?: boolean;
  /** Marks accepted validation rule metadata */
  accepted?: boolean;
}

export function Checkbox({
  id: providedId,
  name,
  checked: checkedProp,
  onChange: onChangeProp,
  defaultChecked,
  indeterminate = false,
  inline = true,
  accepted = false,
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
  autofocus,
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
}: CheckboxProps) {
  const autoId = useId();
  const id = providedId ?? `fi-field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${autoId}`;

  const schema = useSchema();
  const [boundChecked, onChange] = useSchemaField<boolean>(
    name,
    checkedProp,
    onChangeProp,
    defaultChecked
  );
  const checked = toBooleanValue(boundChecked);
  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const errors = useFieldErrors(name, error);
  const isInvalid = errors.length > 0;
  const effectiveRequired = Boolean(required) || accepted;
  const showRequiredDescription =
    (effectiveRequired || Boolean(markAsRequired)) &&
    !isDisabled &&
    Boolean(requiredDescription);

  const describedBy = buildDescribedBy({
    helperId: helperText ? `${id}-helper` : undefined,
    errorId: isInvalid ? `${id}-error` : undefined,
    requiredId: showRequiredDescription ? `${id}-required` : undefined,
  });

  const inputNode = (
    <InputCheckbox
      id={id}
      name={name}
      checked={checked}
      indeterminate={indeterminate}
      valid={!isInvalid}
      disabled={isDisabled}
      required={effectiveRequired}
      autoFocus={autofocus}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.checked)}
    />
  );

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      labelPrefix={inline ? inputNode : undefined}
      labelPrefixVariant={inline ? 'checkbox' : undefined}
      helperText={helperText}
      hint={hint}
      hintIcon={hintIcon}
      hintIconTooltip={hintIconTooltip}
      hintColor={hintColor}
      hintActions={hintActions}
      required={effectiveRequired}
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
      className={`fi-fo-checkbox ${className}`.trim()}
    >
      {inline ? null : inputNode}
    </FieldWrapper>
  );
}
