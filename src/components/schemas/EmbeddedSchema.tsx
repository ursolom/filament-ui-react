/**
 * EmbeddedSchema — SCHEMA-012-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/EmbeddedSchema.php (41 lines)
 *
 * INFERRED — NOT EXPLICITLY DEFINED IN SOURCE:
 * - Resolves named schema from a SchemaRegistryContext provided by the host page.
 * - No wrapper chrome of its own; embedded schema's own layout applies.
 * - Unknown name fails loudly in dev (console.error + danger notice).
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact wrapper markup and state-path semantics (§13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { createContext, useContext, type ReactNode } from 'react';
import { Callout } from '../primitives/Callout';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export type SchemaRegistryMap = Record<string, ReactNode | (() => ReactNode)>;

const SchemaRegistryContext = createContext<SchemaRegistryMap>({});

export function SchemaRegistryProvider({
  schemas,
  children,
}: {
  schemas: SchemaRegistryMap;
  children: ReactNode;
}) {
  const parent = useContext(SchemaRegistryContext);
  return (
    <SchemaRegistryContext.Provider value={{ ...parent, ...schemas }}>
      {children}
    </SchemaRegistryContext.Provider>
  );
}

export function useSchemaRegistry(): SchemaRegistryMap {
  return useContext(SchemaRegistryContext);
}

export interface EmbeddedSchemaProps
  extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Registered named schema key on host SchemaRegistryProvider */
  name: string;
}

export function EmbeddedSchema({
  name,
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
}: EmbeddedSchemaProps) {
  const { utilities } = useSchema();
  const registry = useContext(SchemaRegistryContext);

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities,
  });

  if (!isVisible) {
    return null;
  }

  const entry = registry[name];
  if (entry === undefined) {
    if (import.meta.env.DEV) {
      console.error(
        `[EmbeddedSchema SCHEMA-012-001] Unknown schema name "${name}". Register it via <SchemaRegistryProvider>.`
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
          <Callout
            color="danger"
            icon="o-exclamation-circle"
            heading={`Unknown embedded schema: "${name}"`}
            description="Register this schema name in SchemaRegistryProvider. (TODO-VERIFY wrapper/state-path semantics.)"
          />
        </MaybeSchemaCol>
      );
    }
    return null;
  }

  const content = typeof entry === 'function' ? entry() : entry;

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
