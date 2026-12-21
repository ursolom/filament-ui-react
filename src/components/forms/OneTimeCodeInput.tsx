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
 * INFERRED / TODO-VERIFY:
 * - Default length (6), paste handling, inputmode="numeric", and
 *   autocomplete="one-time-code" attributes are INFERRED in PRIM-016-001 / TODO-VERIFY per spec §13.
 * - `readOnly` is forwarded via disabled until PRIM-016-001 exposes a dedicated readOnly prop (TODO-VERIFY).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useId } from 'react';
import { InputOneTimeCode } from '../primitives/InputOneTimeCode';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { resolveDefaultLabel, type BaseFieldProps } from './types';

export interface OneTimeCodeInputProps extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled OTP string (digits only) */
  value: string;
  /** Change callback */
  onChange: (value: string) => void;
  /** Number of digit boxes (default 6) */
  length?: number;
  /** Invoked when code reaches full length */
  onComplete?: (code: string) => void;
}

export function OneTimeCodeInput({
  id: providedId,
  name,
  value,
  onChange,
  length = 6,
  onComplete,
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

  const handleChange = (next: string) => {
    onChange(next);
    if (onComplete && next.length === length && next !== value) {
      onComplete(next);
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
        disabled={isDisabled || readOnly}
        autoFocus={autofocus}
        ariaLabel={resolvedAriaLabel}
      />
    </FieldWrapper>
  );
}
