/**
 * TextInput — FORM-001-001
 *
 * Pinned source:
 * - packages/forms/src/Components/TextInput.php (483 lines)
 * - packages/forms/resources/css/components/text-input.css
 * - packages/support/resources/css/components/input/{index,wrapper}.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes FieldWrapper (FIELD_OVERVIEW.md) + InputWrapper (PRIM-019-001) + Input (PRIM-014-001).
 * - Types: text (default), email, password, tel, url, number.
 * - Affixes: prefix/suffix label/icon/color/actions, inline or hairline-divided.
 * - Revealable password toggle, copyable clipboard button, datalist options, alignment, inputMode, step.
 * - Number spin buttons hidden when disabled or readOnly (.fi-fo-text-input).
 * - Invalid ring-danger-600/500, focus ring-2 primary-600/500, disabled bg-gray-50/dark transparent.
 * - Cursor: browser text cursor inside <input>; IconButton actions use cursor-pointer.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact mask token grammar (packages/forms/resources/js/components/text-input/)
 *   and default copy-message copy are not extracted in spec §13.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton) only. Tokens only.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { Input, type InputAlignment } from '../primitives/Input';
import { InputWrapper } from '../primitives/InputWrapper';
import { resolveDisabled, useSchema, schemaFieldErrors, useSchemaField } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { SmoothCaret } from './SmoothCaret';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export type TextInputType = 'text' | 'email' | 'password' | 'tel' | 'url' | 'number';

export interface TextInputProps extends BaseFieldProps {
  /** Controlled value; omit (with onChange) to bind to schema state by name */
  value?: string | number | null;
  /** Change callback; omit to bind to schema state by name / internal state */
  onChange?: (value: string | number | null) => void;
  /** Initial value when uncontrolled / schema-bound */
  defaultValue?: string | number | null;
  /** Input type (default 'text') */
  type?: TextInputType;
  /** Text alignment inside input */
  align?: InputAlignment;
  /** Prefix label text/node */
  prefix?: ReactNode;
  /** Suffix label text/node */
  suffix?: ReactNode;
  /** Prefix Heroicon name */
  prefixIcon?: IconName;
  /** Suffix Heroicon name */
  suffixIcon?: IconName;
  /** Prefix icon semantic color */
  prefixIconColor?: FilamentColor;
  /** Suffix icon semantic color */
  suffixIconColor?: FilamentColor;
  /** Remove dividing border after prefix */
  inlinePrefix?: boolean;
  /** Remove dividing border before suffix */
  inlineSuffix?: boolean;
  /** Prefix action buttons */
  prefixActions?: ReactNode;
  /** Suffix action buttons */
  suffixActions?: ReactNode;
  /** Show loading spinner in prefix and hide affix icons */
  loading?: boolean;
  /** Password visibility toggle button */
  revealable?: boolean;
  /** Clipboard copy suffix action button */
  copyable?: boolean;
  /** Accessible label / tooltip for copied state (TODO-VERIFY exact default copy) */
  copyMessage?: string;
  /** Simple pattern mask (# or 9 = digit, a = alpha, * = alphanumeric; TODO-VERIFY exact Filament mask grammar) */
  mask?: string;
  /** Autocomplete datalist options */
  datalist?: readonly string[];
  min?: number | string;
  max?: number | string;
  step?: number | string;
  minLength?: number;
  maxLength?: number;
  autoComplete?: string;
  autoCapitalize?: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode'];
  pattern?: string;
  onBlur?: () => void;
}

/**
 * INFERRED / TODO-VERIFY simple mask formatter (exact Alpine mask lib grammar unverified per spec §13).
 */
function applySimpleMask(raw: string, mask: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9]/g, '');
  let result = '';
  let ci = 0;

  for (let mi = 0; mi < mask.length && ci < cleaned.length; mi++) {
    const token = mask[mi];
    if (token === '9' || token === '#') {
      while (ci < cleaned.length && !/[0-9]/.test(cleaned[ci])) ci++;
      if (ci < cleaned.length) {
        result += cleaned[ci++];
      }
    } else if (token === 'a') {
      while (ci < cleaned.length && !/[a-zA-Z]/.test(cleaned[ci])) ci++;
      if (ci < cleaned.length) {
        result += cleaned[ci++];
      }
    } else if (token === '*') {
      result += cleaned[ci++];
    } else {
      result += token;
    }
  }

  return result;
}

export function TextInput({
  id: providedId,
  name,
  value: valueProp,
  onChange: onChangeProp,
  defaultValue,
  type = 'text',
  align = 'start',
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
  loading = false,
  revealable = false,
  copyable = false,
  copyMessage = 'Copied',
  mask,
  datalist,
  min,
  max,
  step,
  minLength,
  maxLength,
  autoComplete,
  autoCapitalize,
  inputMode,
  pattern,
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
}: TextInputProps) {
  const autoId = useId();
  const id = providedId ?? `fi-field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${autoId}`;
  const datalistId = datalist && datalist.length > 0 ? `${id}-datalist` : undefined;
  const schema = useSchema();
  const [value, onChange] = useSchemaField(name, valueProp, onChangeProp, defaultValue);
  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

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

  const effectiveType: TextInputType =
    type === 'password' && revealable && revealed ? 'text' : type;

  const displayValue = value === null || value === undefined ? '' : String(value);

  const handleCopy = async () => {
    if (!displayValue) return;
    try {
      await navigator.clipboard?.writeText(displayValue);
    } catch {
      // Clipboard may be blocked in sandboxed frames
    }
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 1500);
  };

  const builtInSuffixActions = (
    <>
      {revealable && type === 'password' && (
        <IconButton
          icon={revealed ? 's-eye-slash' : 's-eye'}
          label={revealed ? 'Hide password' : 'Show password'}
          size="sm"
          color="gray"
          disabled={isDisabled}
          onClick={() => setRevealed((prev) => !prev)}
        />
      )}
      {copyable && (
        <IconButton
          icon={copied ? 'o-check' : 'o-clipboard-document'}
          label={copied ? copyMessage : 'Copy'}
          tooltip={copied ? copyMessage : 'Copy'}
          size="sm"
          color={copied ? 'success' : 'gray'}
          disabled={isDisabled || !displayValue}
          onClick={() => void handleCopy()}
        />
      )}
      {suffixActions}
    </>
  );

  const hasSuffixActions =
    (revealable && type === 'password') || copyable || Boolean(suffixActions);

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
        suffixActions={hasSuffixActions ? builtInSuffixActions : undefined}
        valid={!isInvalid}
        disabled={isDisabled}
        loading={loading}
        className="fi-fo-text-input"
      >
        <SmoothCaret>
        <Input
          id={id}
          name={name}
          type={effectiveType}
          value={displayValue}
          inlinePrefix={inlinePrefix}
          inlineSuffix={inlineSuffix}
          align={align}
          placeholder={placeholder}
          disabled={isDisabled}
          readOnly={readOnly}
          required={required}
          autoFocus={autofocus}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          inputMode={inputMode}
          pattern={pattern}
          min={min}
          max={max}
          step={step}
          minLength={minLength}
          maxLength={maxLength}
          list={datalistId}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          onBlur={onBlur}
          onChange={(event) => {
            const raw = event.target.value;
            if (mask) {
              onChange(raw ? applySimpleMask(raw, mask) : '');
              return;
            }
            if (type === 'number') {
              if (raw === '') {
                onChange(null);
              } else {
                const parsed = Number(raw);
                onChange(Number.isNaN(parsed) ? raw : parsed);
              }
              return;
            }
            onChange(raw);
          }}
        />
        </SmoothCaret>
        {datalistId && datalist && (
          <datalist id={datalistId}>
            {datalist.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        )}
      </InputWrapper>
    </FieldWrapper>
  );
}
