/**
 * Toggle — FORM-007-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Toggle.php (142 lines)
 * - packages/forms/resources/css/components/toggle.css
 * - packages/support/resources/css/components/toggle.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes FieldWrapper (FIELD_OVERVIEW.md) + primitive Toggle (PRIM-028-001).
 * - Track h-6 w-11 (24×44px), knob size-5, translate-x-5 (RTL mirrored).
 * - Inline layout puts switch in labelPrefix slot (-my-0.5); inlineLabel aligns sm:pt-0.5.
 * - Supports onColor, offColor, onIcon, offIcon, inline, accepted.
 *
 * - role="switch" + aria-checked (Toggle.php:54,88); accessibility attributes
 *   and autofocus merge onto the button (Toggle.php:55,62).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Toggle PRIM-028-001) only. Tokens only.
 */

import { useId } from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import { Toggle as TogglePrimitive } from '../primitives/Toggle';
import { resolveDisabled, useSchema, useSchemaField } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, useFieldErrors, type BaseFieldProps,
  toBooleanValue,
} from './types';

export interface ToggleProps extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled boolean switch state */
  checked?: boolean;
  /** Change callback */
  onChange?: (checked: boolean) => void;
  /** Initial state when uncontrolled / schema-bound by name */
  defaultChecked?: boolean;
  /** Semantic track/icon color when on (default 'primary') */
  onColor?: FilamentColor;
  /** Semantic track color when off (default 'gray') */
  offColor?: FilamentColor;
  /** Icon inside knob when on */
  onIcon?: IconName;
  /** Icon inside knob when off */
  offIcon?: IconName;
  /** Place toggle switch inline beside label (default true) */
  inline?: boolean;
  /** Marks accepted validation rule metadata */
  accepted?: boolean;
}

export function Toggle({
  id: providedId,
  name,
  checked: checkedProp,
  onChange: onChangeProp,
  defaultChecked,
  onColor = 'primary',
  offColor = 'gray',
  onIcon,
  offIcon,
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
  autofocus,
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
}: ToggleProps) {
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

  const describedBy = buildDescribedBy({
    helperId: helperText ? `${id}-helper` : undefined,
    errorId: isInvalid ? `${id}-error` : undefined,
    requiredId:
      effectiveRequired && !isDisabled && requiredDescription
        ? `${id}-required`
        : undefined,
  });
  const switchNode = (
    <>
      <TogglePrimitive
        id={id}
        name={name}
        checked={checked}
        onChange={onChange}
        onColor={onColor}
        offColor={offColor}
        onIcon={onIcon}
        offIcon={offIcon}
        disabled={isDisabled}
        autoFocus={autofocus}
        ariaLabel={typeof label === 'string' ? label : name}
        ariaDescribedBy={describedBy}
        ariaInvalid={isInvalid}
        className={`fi-fo-toggle ${isInvalid ? 'fi-invalid' : ''}`.trim()}
      />
      {/* Form-submission value for the switch. */}
      <input type="hidden" name={name} value={checked ? '1' : '0'} />
    </>
  );

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      labelPrefix={inline ? switchNode : undefined}
      labelPrefixVariant={inline ? 'toggle' : undefined}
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
      className={`${isInvalid ? 'fi-invalid' : ''} ${className}`.trim()}
    >
      {inline ? null : switchNode}
    </FieldWrapper>
  );
}
