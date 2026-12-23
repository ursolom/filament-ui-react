/**
 * Textarea — FORM-002-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Textarea.php (177 lines)
 * - packages/forms/resources/css/components/textarea.css
 * - packages/forms/resources/js/components/textarea.js
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-input-wrp.fi-fo-textarea > textarea.fi-input (px-3 py-1.5, text-sm leading-6).
 * - Autosize applies .fi-autosizable (resize-none) and grows height via JS.
 * - Inline label column gets sm:pt-1.5 (handled in forms.css via :has(.fi-fo-textarea)).
 * - Supports rows, cols, autosize, length constraints, readOnly, autoComplete, disableGrammarly.
 * - Cursor: browser text cursor.
 *
 * - rows defaults to null upstream (Textarea.php:32); the wrapper height is
 *   ((rows ?? 2) * 1.5) + 0.75 rem (Textarea.php:93).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useCallback, useEffect, useId, useRef } from 'react';
import { InputWrapper } from '../primitives/InputWrapper';
import { resolveDisabled, useSchema, schemaFieldErrors, useSchemaField } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { SmoothCaret } from './SmoothCaret';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface TextareaProps extends BaseFieldProps {
  /** Controlled value; omit (with onChange) to bind to schema state by name */
  value?: string | null;
  /** Change callback; omit to bind to schema state by name / internal state */
  onChange?: (value: string) => void;
  /** Initial value when uncontrolled / schema-bound */
  defaultValue?: string | null;
  /** Visible text rows; unset matches upstream rows=null (height uses 2) */
  rows?: number;
  /** Visible character columns */
  cols?: number;
  /** Automatically grow textarea height to fit content */
  autosize?: boolean;
  /** Minimum character length */
  minLength?: number;
  /** Maximum character length */
  maxLength?: number;
  /** HTML autocomplete hint */
  autoComplete?: string;
  /** Disable Grammarly browser extension overlays */
  disableGrammarly?: boolean;
  /** Loading state on wrapper */
  loading?: boolean;
  /** Trim whitespace on blur (CanTrimState) */
  trim?: boolean;
  /** Characters stripped from input as typed (CanStripCharactersFromState) */
  stripCharacters?: string;
  onBlur?: () => void;
}

export function Textarea({
  id: providedId,
  name,
  value: valueProp,
  onChange: onChangeProp,
  defaultValue,
  rows,
  cols,
  autosize = false,
  minLength,
  maxLength,
  autoComplete,
  disableGrammarly = false,
  loading = false,
  trim = false,
  stripCharacters,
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
  readOnly = false,
  error,
  showAllValidationMessages,
  autofocus,
  placeholder,
  onBlur,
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
}: TextareaProps) {
  const autoId = useId();
  const id = providedId ?? `fi-field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${autoId}`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const schema = useSchema();
  const [value, setBoundValue] = useSchemaField<string | null>(
    name,
    valueProp,
    onChangeProp ? (next) => onChangeProp(next ?? '') : undefined,
    defaultValue
  );
  const onChange = (next: string) => setBoundValue(next);
  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const propErrors = resolveErrorList(error);
  const errors = propErrors.length ? propErrors : schemaFieldErrors(schema, name);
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

  const displayValue = value ?? '';

  const syncHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el || !autosize) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [autosize]);

  useEffect(() => {
    syncHeight();
  }, [displayValue, syncHeight]);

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
        valid={!isInvalid}
        disabled={isDisabled}
        loading={loading}
        className="fi-fo-textarea"
      >
        <SmoothCaret>
        <textarea
          ref={textareaRef}
          id={id}
          name={name}
          rows={rows}
          cols={cols}
          value={displayValue}
          placeholder={placeholder}
          disabled={isDisabled}
          readOnly={readOnly}
          required={required}
          autoFocus={autofocus}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={maxLength}
          data-gramm={disableGrammarly ? 'false' : undefined}
          data-gramm_editor={disableGrammarly ? 'false' : undefined}
          data-enable-grammarly={disableGrammarly ? 'false' : undefined}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          style={
            autosize
              ? undefined
              : { height: `${((rows ?? 2) * 1.5 + 0.75).toFixed(2)}rem` }
          }
          className={`fi-input ${autosize ? 'fi-autosizable' : ''}`.trim()}
          onBlur={() => {
            if (trim && displayValue !== displayValue.trim()) {
              onChange(displayValue.trim());
            }
            onBlur?.();
          }}
          onChange={(event) => {
            const raw = stripCharacters
              ? event.target.value
                  .split('')
                  .filter((ch) => !stripCharacters.includes(ch))
                  .join('')
              : event.target.value;
            onChange(raw);
          }}
        />
        </SmoothCaret>
      </InputWrapper>
    </FieldWrapper>
  );
}
