/**
 * OneTimeCodeInput — FORM-025-001
 *
 * Pinned source:
 * - packages/forms/src/Components/OneTimeCodeInput.php (137 lines)
 * - packages/support/resources/css/components/input/one-time-code.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes FieldWrapper (FIELD_OVERVIEW.md) + primitive InputOneTimeCode (PRIM-016-001).
 * - .fi-one-time-code-input-ctn: flex w-fit items-center gap-2.
 * - Digit boxes: h-11 w-10 (44×40px), rounded-lg, mono text-base font-medium centered.
 *
 * - Default length 6 (OneTimeCodeInput.php:20); first digit carries
 *   autocomplete="one-time-code", the rest "off" (php:112-130); every digit
 *   carries aria-describedby/aria-invalid, disabled and readonly mirror to
 *   all digits (php:90-99). readOnly digits stay focusable/copyable.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useId } from 'react';
import { InputOneTimeCode } from '../primitives/InputOneTimeCode';
import { resolveDisabled, useSchema, useSchemaField } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import {
  buildDescribedBy,
  resolveDefaultLabel,
  useFieldErrors,
  type BaseFieldProps,
} from './types';

export interface OneTimeCodeInputProps extends BaseFieldProps {
  /** Controlled OTP string (digits only) */
  value?: string;
  /** Change callback */
  onChange?: (value: string) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: string;
  /** Number of digit boxes (default 6) */
  length?: number;
  /** Invoked when code reaches full length */
  onComplete?: (code: string) => void;
  /** Submit the enclosing form when the code is complete (submitOnCompletion()) */
  submitOnCompletion?: boolean;
}

export function OneTimeCodeInput({
  id: providedId,
  name,
  value: valueProp,
  onChange: onChangeProp,
  defaultValue,
  length = 6,
  onComplete,
  submitOnCompletion = false,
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
  placeholder,
  markAsRequired,
  requiredDescription,
  disabled,
  disabledOn,
  readOnly = false,
  error,
  showAllValidationMessages,
  autofocus = false,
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
}: OneTimeCodeInputProps) {
  const autoId = useId();
  const id = providedId ?? `fi-otp-${autoId}`;
  const schema = useSchema();
  const [boundValue, onChange] = useSchemaField<string>(
    name,
    valueProp,
    onChangeProp,
    defaultValue
  );
  const value: string = boundValue ?? '';

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const resolvedAriaLabel =
    typeof label === 'string' && label.trim().length > 0
      ? label
      : resolveDefaultLabel(name) || 'One-time code';

  const errors = useFieldErrors(name, error);
  const describedBy = buildDescribedBy({
    helperId: helperText ? `${id}-helper` : undefined,
    errorId: errors.length > 0 ? `${id}-error` : undefined,
    requiredId:
      (required || markAsRequired) && !isDisabled && requiredDescription
        ? `${id}-required`
        : undefined,
  });

  const handleChange = (next: string) => {
    onChange(next);
    if (next.length === length && next !== value) {
      onComplete?.(next);
      if (submitOnCompletion) {
        document
          .getElementById(id)
          ?.closest('form')
          ?.requestSubmit();
      }
    }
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
      <InputOneTimeCode
        id={id}
        name={name}
        value={value}
        onChange={handleChange}
        length={length}
        disabled={isDisabled}
        readOnly={readOnly}
        placeholder={placeholder}
        autoFocus={autofocus}
        ariaLabel={resolvedAriaLabel}
        ariaDescribedBy={describedBy}
        ariaInvalid={errors.length > 0}
        className={errors.length > 0 ? 'fi-invalid' : ''}
      />
    </FieldWrapper>
  );
}
