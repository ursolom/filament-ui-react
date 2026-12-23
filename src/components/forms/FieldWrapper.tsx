/**
 * FieldWrapper — FIELD_OVERVIEW.md
 *
 * Pinned source:
 * - packages/forms/src/Components/Field.php
 * - packages/forms/resources/views/components/field-wrapper.blade.php
 * - packages/forms/resources/css/components/field.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Root: data-field-wrapper .fi-fo-field [fi-fo-field-has-inline-label]
 * - Label column: aboveLabel -> .fi-fo-field-label-ctn (beforeLabel, label + prefix/suffix + required *, afterLabel) -> belowLabel
 * - Content column: aboveContent -> .fi-fo-field-content-ctn (only when before/after content) -> .fi-fo-field-content -> belowContent (helperText) -> aboveErrorMessage -> error(s) -> belowErrorMessage
 * - Hidden label stays in DOM with fi-sr-only; non-label tag uses id="{id}-label".
 * - Required mark suppressed when disabled or when requiredDescription exists (renders sr-only span instead).
 * - Error message: <p id="{id}-error" data-validation-error class="fi-fo-field-wrp-error-message">
 *   or <ul class="fi-fo-field-wrp-error-list"> when showAllValidationMessages is true.
 *
 * INFERRED — NOT EXPLICITLY DEFINED IN SOURCE:
 * - Exact placement of hint/hintIcon/hintActions at the end of the label row.
 *
 * Composes with Phase 3 schema runtime (MaybeSchemaCol / resolveVisibility / resolveDisabled).
 * Tokens only. Icons via @heroicons/react (Icon PRIM-012-001) only.
 */

import type { ReactNode } from 'react';
import { getSemanticColorStyle, type FilamentColor } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import {
  MaybeSchemaCol,
  resolveDisabled,
  resolveVisibility,
  schemaFieldErrors,
  useSchema,
} from '../schemas/schema';
import type { SchemaComponentBaseProps } from '../schemas/types';
import {
  resolveDefaultLabel,
  resolveErrorList,
  type FieldError,
  type FieldHintProps,
  type FieldSlotsProps,
} from './types';

export interface FieldWrapperProps
  extends Omit<SchemaComponentBaseProps, 'children'>,
    FieldHintProps,
    FieldSlotsProps {
  /** Field id linked via <label htmlFor={id}> and used for {id}-helper / {id}-error / {id}-required */
  id: string;
  /** Field name used when deriving default label */
  name: string;
  /** Label text/node (falls back to derived label from name unless disableLabel) */
  label?: ReactNode;
  /** Hide label visually while keeping it accessible */
  hiddenLabel?: boolean;
  /** Omit label row entirely */
  disableLabel?: boolean;
  /** Render label as <label htmlFor> or non-label <span id="{id}-label"> */
  labelTag?: 'label' | 'span';
  /** Slot rendered before label text inside <label> (e.g. inline Checkbox / Toggle) */
  labelPrefix?: ReactNode;
  /** Styling variant for labelPrefix optical alignment */
  labelPrefixVariant?: 'checkbox' | 'toggle';
  /** Slot rendered after label text inside <label> */
  labelSuffix?: ReactNode;
  /** Inline 1/3 label, 2/3 content grid at sm+ */
  inlineLabel?: boolean;
  /** Helper text displayed below content, above errors */
  helperText?: ReactNode;
  /** Required validation state / mark */
  required?: boolean;
  /** Mark required visually only */
  markAsRequired?: boolean;
  /** Optional sr-only description replacing visual asterisk */
  requiredDescription?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Validation error(s) */
  error?: FieldError;
  /** Display all error messages in a list instead of first error only */
  showAllValidationMessages?: boolean;
  /** Render plain wrapper without description id bindings */
  plain?: boolean;
  /** Control content */
  children: ReactNode;
}

export function FieldWrapper({
  id,
  name,
  label,
  hiddenLabel = false,
  disableLabel = false,
  labelTag = 'label',
  labelPrefix,
  labelPrefixVariant,
  labelSuffix,
  inlineLabel = false,
  helperText,
  hint,
  hintIcon,
  hintIconTooltip,
  hintColor,
  hintActions,
  required = false,
  markAsRequired = false,
  requiredDescription,
  disabled,
  disabledOn,
  error,
  showAllValidationMessages = false,
  plain = false,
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
  children,
}: FieldWrapperProps) {
  const schema = useSchema();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities: schema.utilities,
  });

  if (!isVisible) {
    return null;
  }

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const resolvedLabel = label !== undefined ? label : resolveDefaultLabel(name);
  // Explicit error prop wins; otherwise server/client validation
  // errors held in schema state (Form endpoint, useForm) display.
  const propErrors = resolveErrorList(error);
  const errors = propErrors.length
    ? propErrors
    : schemaFieldErrors(schema, name);
  const hasErrors = errors.length > 0;
  const showRequiredMark =
    (required || markAsRequired) && !isDisabled && !requiredDescription;
  const showRequiredDescription =
    (required || markAsRequired) && !isDisabled && Boolean(requiredDescription);

  const hasHint = Boolean(hint || hintIcon || hintActions);
  // disableLabel removes the label element only; hint/before/after slots
  // still render (upstream slots are independent of the label).
  const hasLabelRow =
    Boolean(labelPrefix) ||
    Boolean(labelSuffix) ||
    Boolean(beforeLabel) ||
    Boolean(afterLabel) ||
    hasHint ||
    (!disableLabel && Boolean(resolvedLabel));
  const hasLabelCol = hasLabelRow || Boolean(aboveLabel) || Boolean(belowLabel);

  const isColoredHint = Boolean(hintColor && hintColor !== 'gray');
  const hintStyle = isColoredHint
    ? getSemanticColorStyle(hintColor as FilamentColor, 'text')
    : undefined;

  const hasContentAffixes = Boolean(beforeContent || afterContent);

  const helperId = !plain && helperText ? `${id}-helper` : undefined;
  const errorId = !plain && hasErrors ? `${id}-error` : undefined;
  const requiredId = !plain && showRequiredDescription ? `${id}-required` : undefined;

  const wrapperClasses = [
    'fi-fo-field',
    inlineLabel ? 'fi-fo-field-has-inline-label' : '',
    isDisabled ? 'fi-disabled' : '',
    hasErrors ? 'fi-invalid' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const prefixClasses = [
    'fi-fo-field-label-prefix',
    labelPrefixVariant === 'checkbox'
      ? 'fi-fo-field-label-prefix-checkbox'
      : labelPrefixVariant === 'toggle'
        ? 'fi-fo-field-label-prefix-toggle'
        : '',
  ]
    .filter(Boolean)
    .join(' ');

  const labelContent = (
    <>
      {labelPrefix && <span className={prefixClasses}>{labelPrefix}</span>}
      {resolvedLabel !== undefined && resolvedLabel !== null && resolvedLabel !== '' && (
        <span className={`fi-fo-field-label-content ${hiddenLabel ? 'sr-only' : ''}`.trim()}>
          {resolvedLabel}
          {showRequiredMark && (
            <sup className="fi-fo-field-label-required-mark" aria-hidden="true">
              *
            </sup>
          )}
        </span>
      )}
      {labelSuffix}
    </>
  );

  const controlNode = hasContentAffixes ? (
    <div className="fi-fo-field-content-ctn">
      {beforeContent}
      <div className="fi-fo-field-content">{children}</div>
      {afterContent}
    </div>
  ) : (
    <div className="fi-fo-field-content">{children}</div>
  );

  return (
    <MaybeSchemaCol
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
    >
      <div data-field-wrapper="" className={wrapperClasses}>
        {hasLabelCol && (
          <div className="fi-fo-field-label-col">
            {aboveLabel}

            {hasLabelRow && (
              <div className="fi-fo-field-label-ctn">
                <div className="fi-fo-field-label-main">
                  {beforeLabel}

                  {disableLabel ? (
                    // Inline checkbox/toggle prefix must survive disableLabel.
                    <>
                      {labelPrefix && (
                        <span className={prefixClasses}>{labelPrefix}</span>
                      )}
                      {labelSuffix}
                    </>
                  ) : labelTag === 'label' ? (
                    <label
                      htmlFor={id}
                      className={`fi-fo-field-label ${hiddenLabel && !labelPrefix ? 'sr-only' : ''}`.trim()}
                    >
                      {labelContent}
                    </label>
                  ) : (
                    <span
                      id={`${id}-label`}
                      className={`fi-fo-field-label ${hiddenLabel && !labelPrefix ? 'sr-only' : ''}`.trim()}
                    >
                      {labelContent}
                    </span>
                  )}

                  {afterLabel}
                </div>

                {/* INFERRED — NOT EXPLICITLY DEFINED IN SOURCE: hint placed at label row end */}
                {hasHint && (
                  <div
                    className={`fi-fo-field-hint-ctn ${isColoredHint ? 'fi-color' : ''}`.trim()}
                    style={hintStyle}
                  >
                    {hint && <span>{hint}</span>}
                    {hintIcon && (
                      <span title={hintIconTooltip} className="inline-flex items-center">
                        <Icon name={hintIcon as IconName} size="sm" />
                      </span>
                    )}
                    {hintActions}
                  </div>
                )}
              </div>
            )}

            {belowLabel}
          </div>
        )}

        <div className="fi-fo-field-content-col">
          {aboveContent}

          {controlNode}

          {helperText && (
            <p id={helperId} className="fi-fo-field-helper-text">
              {helperText}
            </p>
          )}

          {belowContent}

          {aboveErrorMessage}

          {hasErrors &&
            (showAllValidationMessages && errors.length > 1 ? (
              <ul
                id={errorId}
                data-validation-error=""
                className="fi-fo-field-wrp-error-list"
              >
                {errors.map((message, idx) => (
                  <li key={`${id}-err-${idx}`}>{message}</li>
                ))}
              </ul>
            ) : (
              <p
                id={errorId}
                data-validation-error=""
                className="fi-fo-field-wrp-error-message"
              >
                {errors[0]}
              </p>
            ))}

          {belowErrorMessage}
        </div>

        {showRequiredDescription && (
          <span id={requiredId} className="sr-only">
            {requiredDescription}
          </span>
        )}
      </div>
    </MaybeSchemaCol>
  );
}
