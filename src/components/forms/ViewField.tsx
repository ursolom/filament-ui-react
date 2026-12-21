/**
 * ViewField — FORM-030-001
 *
 * Pinned source:
 * - packages/forms/src/Components/ViewField.php (8 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Bare Field subclass whose rendering is a developer-supplied view inside FieldWrapper.
 * - Zero dedicated CSS of its own.
 *
 * INFERRED / TODO-VERIFY:
 * - React translation contract supplies `render` or `component` receiving
 *   controlled `{ id, name, value, onChange, disabled, readOnly, error, errors, describedBy }`.
 * - Exact `view()` signature location (support ViewComponent) is TODO-VERIFY per spec §13.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useId, type ComponentType, type ReactNode } from 'react';
import { Callout } from '../primitives/Callout';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface CustomFieldRenderContext<T = unknown> {
  id: string;
  name: string;
  value: T;
  onChange: (value: T) => void;
  disabled: boolean;
  readOnly: boolean;
  error: BaseFieldProps['error'];
  errors: string[];
  describedBy?: string;
}

export interface ViewFieldProps<T = unknown> extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled field state */
  value: T;
  /** Change callback */
  onChange: (value: T) => void;
  /** Developer-supplied render function */
  render?: (ctx: CustomFieldRenderContext<T>) => ReactNode;
  /** Optional developer-supplied React component */
  component?: ComponentType<CustomFieldRenderContext<T>>;
}

export function ViewField<T = unknown>({
  id: providedId,
  name,
  value,
  onChange,
  render,
  component: CustomComponent,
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
}: ViewFieldProps<T>) {
  const autoId = useId();
  const id = providedId ?? `fi-view-field-${autoId}`;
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

  const ctx: CustomFieldRenderContext<T> = {
    id,
    name,
    value,
    onChange,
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
      ) : CustomComponent ? (
        <CustomComponent {...ctx} />
      ) : (
        <Callout
          color="warning"
          icon="o-code-bracket"
          heading="ViewField requires a render or component prop"
          description="React translation contract for Blade view() fields — no custom renderer supplied (TODO-VERIFY ViewComponent signature)."
        />
      )}
    </FieldWrapper>
  );
}
