/**
 * View — SCHEMA-020-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/View.php (25 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Zero chrome of its own; custom view's markup/styles render verbatim.
 *
 * INFERRED — NOT EXPLICITLY DEFINED IN SOURCE:
 * - React equivalent renders a custom component with schema context (state, record,
 *   operation, utilities), a direct ReactNode, or a named entry from ViewRegistryProvider.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact PHP view-data keys passed to Blade views (§13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import {
  createContext,
  isValidElement,
  useContext,
  type ComponentType,
  type ReactNode,
} from 'react';
import { Callout } from '../primitives/Callout';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type {
  SchemaComponentBaseProps,
  SchemaOperation,
  SchemaState,
  SchemaUtilities,
} from './types';

export interface SchemaViewData {
  state: SchemaState;
  record?: Record<string, unknown> | null;
  operation?: SchemaOperation;
  utilities: SchemaUtilities;
  /** Optional extra caller-supplied data */
  data?: Record<string, unknown>;
}

export type SchemaViewComponent = ComponentType<SchemaViewData>;

const ViewRegistryContext = createContext<Record<string, SchemaViewComponent>>({});

export function ViewRegistryProvider({
  views,
  children,
}: {
  views: Record<string, SchemaViewComponent>;
  children: ReactNode;
}) {
  const parent = useContext(ViewRegistryContext);
  return (
    <ViewRegistryContext.Provider value={{ ...parent, ...views }}>
      {children}
    </ViewRegistryContext.Provider>
  );
}

export interface SchemaViewProps extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Custom React component receiving SchemaViewData, or direct ReactNode */
  component?: SchemaViewComponent | ReactNode;
  /** Optional string view name resolved from ViewRegistryProvider (config-driven schemas) */
  name?: string;
  /** Extra view data passed into component */
  data?: Record<string, unknown>;
}

export function View({
  component,
  name,
  data,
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
}: SchemaViewProps) {
  const schema = useSchema();
  const registry = useContext(ViewRegistryContext);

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

  const viewData: SchemaViewData = {
    state: schema.state,
    record: schema.record,
    operation: schema.operation,
    utilities: schema.utilities,
    data,
  };

  let content: ReactNode = null;

  if (typeof component === 'function') {
    const CustomComponent = component as SchemaViewComponent;
    content = <CustomComponent {...viewData} />;
  } else if (component !== undefined) {
    content = isValidElement(component) ? component : component;
  } else if (name) {
    const Registered = registry[name];
    if (Registered) {
      content = <Registered {...viewData} />;
    } else if (import.meta.env.DEV) {
      content = (
        <Callout
          color="danger"
          icon="o-exclamation-circle"
          heading={`Unknown schema view: "${name}"`}
          description="Register this view in ViewRegistryProvider or pass a component prop."
        />
      );
    }
  }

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
      {content}
    </MaybeSchemaCol>
  );
}
