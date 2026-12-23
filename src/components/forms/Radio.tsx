/**
 * Radio — FORM-009-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Radio.php (171 lines)
 * - packages/forms/resources/css/components/radio.css
 * - packages/support/resources/css/components/input/radio.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Options gap-4 (inline: flex flex-wrap); label flex gap-x-3, InputRadio mt-1, text grid text-sm leading-6.
 * - Dot: size-4 rounded-full, checked primary-600/dark primary-500 with white r=3 circle.
 * - Disabled option grays match CheckboxList (label gray-400/500, description gray-300/600).
 * - Supports boolean(), descriptions(), inline(), columns/gridDirection, disableOptionWhen.
 *
 * INFERRED — NOT EXPLICITLY DEFINED IN SOURCE:
 * - Native radio group name defaults to state path/name.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useId } from 'react';
import { InputRadio } from '../primitives/InputRadio';
import { resolveDirectionColProps, resolveGridProps } from '../schemas/gridUtils';
import { resolveDisabled, useSchema, useSchemaField } from '../schemas/schema';
import type { ColumnsConfig } from '../schemas/types';
import { FieldWrapper } from './FieldWrapper';
import {
  buildDescribedBy,
  sameFieldKey,
  useFieldErrors,
  type BaseFieldProps,
  type FieldKey,
  type FieldOption,
} from './types';

export interface RadioProps extends Omit<BaseFieldProps, 'placeholder' | 'readOnly'> {
  /** Controlled scalar key or boolean value */
  value?: FieldKey | boolean | null;
  /** Change callback */
  onChange?: (value: FieldKey | boolean) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: FieldKey | boolean | null;
  /** Option definitions */
  options?: readonly FieldOption[];
  /** Boolean Yes/No preset when options omitted */
  boolean?: boolean;
  /** Label for true option in boolean mode (default 'Yes') */
  trueLabel?: string;
  /** Label for false option in boolean mode (default 'No') */
  falseLabel?: string;
  /** Separate descriptions map keyed by option value */
  descriptions?: Record<string, string>;
  /** Arrange options inline horizontally */
  inline?: boolean;
  /** Responsive column count or breakpoint map */
  columns?: ColumnsConfig;
  /** Grid direction: 'row' CSS grid or 'column' CSS multi-column */
  gridDirection?: 'row' | 'column';
  /** Predicate to disable individual options */
  disableOptionWhen?: (option: FieldOption) => boolean;
}

export function Radio({
  id: providedId,
  name,
  value: valueProp,
  onChange: onChangeProp,
  defaultValue,
  options,
  boolean = false,
  trueLabel = 'Yes',
  falseLabel = 'No',
  descriptions,
  inline = false,
  columns = 1,
  gridDirection = 'row',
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
}: RadioProps) {
  const autoId = useId();
  const id = providedId ?? `fi-field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${autoId}`;

  const schema = useSchema();
  const [boundValue, setBoundValue] = useSchemaField<FieldKey | boolean | null>(
    name,
    valueProp,
    onChangeProp ? (next) => { if (next !== null) onChangeProp(next); } : undefined,
    defaultValue
  );
  const value: FieldKey | boolean | null = boundValue ?? null;
  const onChange = (next: FieldKey | boolean) => setBoundValue(next);
  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const errors = useFieldErrors(name, error);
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
          { value: '1', label: trueLabel },
          { value: '0', label: falseLabel },
        ]
      : []);

  const isChecked = (opt: FieldOption): boolean => {
    if (boolean && typeof value === 'boolean') {
      return (value ? '1' : '0') === String(opt.value);
    }
    return sameFieldKey(value as FieldKey | null, opt.value);
  };

  // Options use the schema grid contract: fi-grid + --cols-* vars,
  // integer columns apply at lg only (1 column below).
  const resolvedGrid =
    gridDirection === 'column'
      ? resolveDirectionColProps(columns, 1)
      : resolveGridProps(columns, 1);

  const listClasses = [
    'fi-fo-radio',
    inline ? 'fi-inline' : 'fi-grid',
    !inline && gridDirection === 'column' ? 'fi-grid-direction-col' : '',
    !inline ? resolvedGrid.className : '',
  ]
    .filter(Boolean)
    .join(' ');

  const listStyle = inline ? undefined : resolvedGrid.style;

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
      className={className}
    >
      <div
        role="radiogroup"
        aria-labelledby={!disableLabel ? `${id}-label` : undefined}
        aria-describedby={describedBy}
        aria-invalid={isInvalid || undefined}
        className={listClasses}
        style={listStyle}
      >
        {resolvedOptions.map((opt, optIndex) => {
          const optDisabled = isDisabled || Boolean(opt.disabled || disableOptionWhen?.(opt));
          const firstEnabledIndex = resolvedOptions.findIndex(
            (o) => !isDisabled && !o.disabled && !disableOptionWhen?.(o)
          );
          const desc = descriptions?.[String(opt.value)] ?? opt.description;
          const optId = `${id}-opt-${String(opt.value).replace(/[^a-zA-Z0-9_-]/g, '-')}`;

          return (
            <div
              key={String(opt.value)}
              className={`fi-fo-radio-item ${optDisabled ? 'fi-disabled' : ''}`.trim()}
            >
              <label htmlFor={optId} className="fi-fo-radio-label">
                <InputRadio
                  id={optId}
                  name={name}
                  value={String(opt.value)}
                  checked={isChecked(opt)}
                  disabled={optDisabled}
                  autoFocus={autofocus && optIndex === firstEnabledIndex}
                  required={required}
                  valid={!isInvalid}
                  className="fi-fo-radio-input"
                  onChange={() => {
                    if (boolean) {
                      onChange(String(opt.value) === '1');
                    } else {
                      onChange(opt.value);
                    }
                  }}
                />
                <span className="fi-fo-radio-text">
                  <span className="fi-fo-radio-label-text">{opt.label}</span>
                  {desc && <span className="fi-fo-radio-description">{desc}</span>}
                </span>
              </label>
            </div>
          );
        })}
      </div>
    </FieldWrapper>
  );
}
