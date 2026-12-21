/**
 * EmbeddedTable — SCHEMA-013-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/EmbeddedTable.php (37 lines)
 *
 * INFERRED — NOT EXPLICITLY DEFINED IN SOURCE:
 * - React mount point delegating to a registered table component (tables engine arrives later).
 * - Zero chrome of its own; table chrome applies once mounted.
 * - Accepts optional table key + data payload, or host table slot via TableRegistryProvider.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact host-table resolution details (§13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import {
  createContext,
  useContext,
  type ComponentType,
  type ReactNode,
} from 'react';
import { Callout } from '../primitives/Callout';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export type EmbeddedTableRenderer = ComponentType<{
  data?: Record<string, unknown>;
}>;

export interface TableRegistryContextValue {
  hostTable?: EmbeddedTableRenderer;
  tables: Record<string, EmbeddedTableRenderer>;
}

const TableRegistryContext = createContext<TableRegistryContextValue>({
  tables: {},
});

export function TableRegistryProvider({
  hostTable,
  tables = {},
  children,
}: {
  hostTable?: EmbeddedTableRenderer;
  tables?: Record<string, EmbeddedTableRenderer>;
  children: ReactNode;
}) {
  const parent = useContext(TableRegistryContext);
  return (
    <TableRegistryContext.Provider
      value={{
        hostTable: hostTable ?? parent.hostTable,
        tables: { ...parent.tables, ...tables },
      }}
    >
      {children}
    </TableRegistryContext.Provider>
  );
}

export interface EmbeddedTableProps
  extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Named table key registered in TableRegistryProvider; omit for hostTable */
  table?: string;
  /** Data props forwarded to the mounted table component */
  data?: Record<string, unknown>;
  /** Optional direct React mount component override */
  component?: EmbeddedTableRenderer;
}

export function EmbeddedTable({
  table,
  data,
  component: DirectComponent,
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
}: EmbeddedTableProps) {
  const { utilities } = useSchema();
  const registry = useContext(TableRegistryContext);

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

  const TargetComponent =
    DirectComponent ?? (table ? registry.tables[table] : registry.hostTable);

  if (!TargetComponent) {
    if (import.meta.env.DEV) {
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
            color="warning"
            icon="o-table-cells"
            heading={
              table
                ? `Unregistered embedded table: "${table}"`
                : 'No host table registered'
            }
            description="Mount point only — tables engine is not implemented yet. Provide a TableRegistryProvider or component prop."
          />
        </MaybeSchemaCol>
      );
    }
    return null;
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
      <TargetComponent data={data} />
    </MaybeSchemaCol>
  );
}
