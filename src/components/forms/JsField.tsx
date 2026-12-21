/**
 * JsField — FORM-031-001
 *
 * Pinned source:
 * - packages/forms/src/Components/JsField.php (43 lines)
 * - packages/forms/resources/js/components/js-field.js
 * - packages/forms/docs/22-custom-fields.md
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Field wrapper hosting a JS renderer receiving state, configuration, and
 *   accessibility/input state. Zero dedicated CSS of its own.
 *
 * INFERRED / TODO-VERIFY:
 * - Exact `js-field.js` props object shape is UNVERIFIED / TODO-VERIFY per spec §13.
 *   In React, this is natively a controlled component wrapped in FieldWrapper
 *   receiving `configuration` alongside `value`/`onChange` and accessibility attributes.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useId, type ComponentType, type ReactNode } from 'react';
import { Callout } from '../primitives/Callout';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import type { CustomFieldRenderContext } from './ViewField';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface JsFieldRenderContext<T = unknown> extends CustomFieldRenderContext<T> {
  configuration: Record<string, unknown>;
}

export interface JsFieldProps<T = unknown> extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled JSON-serializable state */
  value: T;
  /** Change callback */
  onChange: (value: T) => void;
  /** Configuration map passed to the renderer (mirrors rendererConfiguration()) */
  configuration?: Record<string, unknown>;
  /** React renderer function */
  render?: (ctx: JsFieldRenderContext<T>) => ReactNode;
  /** Optional React renderer component */
  renderer?: ComponentType<JsFieldRenderContext<T>>;
}

export function JsField<T = unknown>({
  id: providedId,
  name,
  value,
  onChange,
  configuration = {},
  render,
  renderer: RendererComponent,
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
}: JsFieldProps<T>) {
  const autoId = useId();
  const id = providedId ?? `fi-js-field-${autoId}`;
  const schema = useSchema();

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const ctx: JsFieldRenderContext<T> = {
    id,
    name,
    value,
    onChange,
    configuration,
    disabled: isDisabled,
    readOnly,
    error,
    errors,
    describedBy,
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
      {render ? (
        render(ctx)
      ) : RendererComponent ? (
        <RendererComponent {...ctx} />
      ) : (
        <Callout
          color="warning"
          icon="o-cpu-chip"
          heading="JsField renderer contract"
          description="Provide a React render or renderer component prop (exact upstream js-field.js props object shape is TODO-VERIFY)."
        />
      )}
    </FieldWrapper>
  );
}
