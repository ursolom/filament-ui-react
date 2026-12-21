/**
 * LivewireField — FORM-032-001
 *
 * Pinned source:
 * - packages/forms/src/Components/LivewireField.php (124 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Field wrapper embedding a Livewire component with `component()`, `data()`, and `lazy()`.
 * - Zero dedicated CSS of its own.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - State synchronization / entangle contract between field and embedded Livewire
 *   component is UNVERIFIED / TODO-VERIFY per spec §8 & §13.
 * - React translation mounts a supplied React component (or renders a Callout placeholder
 *   when omitted, or LoadingSection when `lazy` is true).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { useId, type ComponentType } from 'react';
import { Callout } from '../primitives/Callout';
import { LoadingSection } from '../primitives/LoadingSection';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import type { CustomFieldRenderContext } from './ViewField';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface LivewireFieldMountProps<T = unknown> extends CustomFieldRenderContext<T> {
  data: Record<string, unknown>;
}

export interface LivewireFieldProps<T = unknown> extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled field state */
  value: T;
  /** Change callback */
  onChange: (value: T) => void;
  /** Optional Livewire component identifier (for placeholder/contract messaging) */
  componentName?: string;
  /** Direct React component translation override */
  component?: ComponentType<LivewireFieldMountProps<T>>;
  /** Extra data props forwarded to the mounted component */
  data?: Record<string, unknown>;
  /** Render lazy loading skeleton placeholder (LoadingSection PRIM-023-001) */
  lazy?: boolean;
}

export function LivewireField<T = unknown>({
  id: providedId,
  name,
  value,
  onChange,
  componentName,
  component: MountedComponent,
  data = {},
  lazy = false,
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
}: LivewireFieldProps<T>) {
  const autoId = useId();
  const id = providedId ?? `fi-livewire-field-${autoId}`;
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
      {lazy ? (
        <LoadingSection className="h-24" />
      ) : MountedComponent ? (
        <MountedComponent
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          data={data}
          disabled={isDisabled}
          readOnly={readOnly}
          error={error}
          errors={errors}
          describedBy={describedBy}
        />
      ) : (
        <Callout
          color="warning"
          icon="o-bolt"
          heading={
            componentName
              ? `LivewireField contract: "${componentName}"`
              : 'LivewireField React mount contract'
          }
          description="No Livewire runtime in React rebuild. Supply a React component prop matching FieldProps<T> + data (state entangle mechanism is TODO-VERIFY)."
        />
      )}
    </FieldWrapper>
  );
}
