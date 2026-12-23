/**
 * Form — SCHEMA-014-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Form.php (129 lines)
 * - packages/schemas/resources/css/components/form.css (7 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Semantic <form class="fi-sc-form [fi-dense]">.
 * - flex flex-col gap-6 (24px); dense gap-3 (12px). Zero card/border chrome.
 * - Enter-to-submit triggers configured onSubmit handler.
 *
 * Verified against pinned 5a081a5:
 * - Verified (Form.php): header()/footer() child schemas around the main schema inside .fi-sc-form; livewireSubmitHandler() for submit.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  AdapterHttpError,
  adapterFetch,
  mapValidationErrors,
  resolveAdapterHeaders,
  type FormSubmitAdapter,
  type FormSubmitEndpoint,
} from '../../adapters';

export type {
  FormSubmitAdapter,
  FormSubmitContext,
  FormSubmitEndpoint,
  FormSubmitHandler,
} from '../../adapters';
import { resolveGridProps } from './gridUtils';
import {
  MaybeSchemaCol,
  deriveSchemaContext,
  resolveDisabled,
  resolveVisibility,
  SchemaContext,
  useSchema,
} from './schema';
import type { ColumnsConfig, SchemaComponentBaseProps } from './types';

export interface SchemaFormProps extends SchemaComponentBaseProps {
  /** Submit handler (prevents default browser navigation).
   *  Runs after a successful submit/endpoint call when both set. */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void | Promise<void>;
  /**
   * Connect the form to your backend: a handler receiving the
   * schema state, or an endpoint object ({ url, method, headers,
   * mapData, mapErrors }). While it runs the form is aria-busy and
   * re-submits are ignored; validation errors land on their fields.
   */
  submit?: FormSubmitAdapter;
  /** Endpoint shorthand for submit (wins over submit) */
  endpoint?: string | FormSubmitEndpoint;
  /** Transform state before a handler/endpoint sees it */
  mapData?: (data: Record<string, unknown>) => Record<string, unknown>;
  onSubmitSuccess?: (result: unknown, data: Record<string, unknown>) => void;
  onSubmitError?: (error: Error, data: Record<string, unknown>) => void;
  /** Optional header content slot */
  header?: ReactNode;
  /** Optional footer content slot */
  footer?: ReactNode;
  /** Dense vertical gap 12px instead of 24px */
  dense?: boolean;
  /** Optional column grid for direct children */
  columns?: ColumnsConfig;
  /** Disable native browser validation popups when routing to custom validation */
  noValidate?: boolean;
}

export function Form({
  id,
  className = '',
  onSubmit,
  submit,
  endpoint,
  mapData,
  onSubmitSuccess,
  onSubmitError,
  header,
  footer,
  dense,
  columns,
  noValidate = true,
  statePath,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  disabled,
  disabledOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  children,
}: SchemaFormProps) {
  const parent = useSchema();
  const [submitting, setSubmitting] = useState(false);
  const effectiveDense = dense ?? parent.dense;

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities: parent.utilities,
  });

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: parent.disabled,
    utilities: parent.utilities,
  });

  const nextStatePath = statePath
    ? parent.statePath
      ? `${parent.statePath}.${statePath}`
      : statePath
    : parent.statePath;

  const childContext = useMemo(
    () =>
      deriveSchemaContext(parent, {
        statePath: nextStatePath,
        disabled: isDisabled,
        columns: columns ?? parent.columns,
        dense: effectiveDense,
      }),
    [parent, nextStatePath, isDisabled, columns, effectiveDense]
  );

  if (!isVisible) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const adapter: FormSubmitAdapter | undefined =
      endpoint !== undefined
        ? typeof endpoint === 'string'
          ? { url: endpoint }
          : endpoint
        : submit;
    if (!adapter) {
      await onSubmit?.(event);
      return;
    }
    const rawData = parent.state as Record<string, unknown>;
    const data = mapData ? mapData(rawData) : rawData;
    setSubmitting(true);
    parent.clearErrors();
    try {
      let result: unknown;
      if (typeof adapter === 'function') {
        result = await adapter({ data, event });
      } else {
        result = await adapterFetch(adapter.url, {
          method: adapter.method ?? 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(await resolveAdapterHeaders(adapter.headers)),
          },
          credentials: adapter.credentials,
          body: JSON.stringify(adapter.mapData ? adapter.mapData(data) : data),
        });
      }
      onSubmitSuccess?.(result, data);
      await onSubmit?.(event);
    } catch (err) {
      const failure = err instanceof Error ? err : new Error(String(err));
      // Map server validation errors back onto schema fields.
      const body =
        failure instanceof AdapterHttpError
          ? failure.body
          : (failure as { body?: unknown }).body;
      const mapErrors =
        adapter && typeof adapter !== 'function' ? adapter.mapErrors : undefined;
      const fieldErrors = mapErrors
        ? mapErrors(body)
        : mapValidationErrors(body);
      for (const [field, messages] of Object.entries(fieldErrors)) {
        parent.setFieldError(field, messages);
      }
      onSubmitError?.(failure, data);
    } finally {
      setSubmitting(false);
    }
  };

  const gridConfig = resolveGridProps(columns, 1);

  const classes = [
    'fi-sc',
    'fi-sc-form',
    effectiveDense ? 'fi-dense' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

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
      <form
        id={id}
        className={classes}
        onSubmit={handleSubmit}
        noValidate={noValidate}
        aria-busy={submitting || undefined}
        data-submitting={submitting || undefined}
      >
        <SchemaContext.Provider value={childContext}>
          {header}
          <div className="fi-grid-ctn">
            <div
              className={`fi-sc fi-grid fi-sc-has-gap ${effectiveDense ? 'fi-sc-dense' : ''} ${gridConfig.className}`.trim()}
              style={gridConfig.style}
            >
              {children}
            </div>
          </div>
          {footer}
        </SchemaContext.Provider>
      </form>
    </MaybeSchemaCol>
  );
}
