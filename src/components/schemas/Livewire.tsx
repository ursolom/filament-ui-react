/**
 * Livewire — SCHEMA-021-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Livewire.php (150 lines)
 *
 * INFERRED — NOT EXPLICITLY DEFINED IN SOURCE:
 * - React equivalent mounts an arbitrary component with data props and optional lazy loading
 *   (via React.Suspense fallback using LoadingPlaceholder PRIM-022-001).
 * - Zero chrome of its own; embedded component owns its lifecycle & state.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact Filament lazy placeholder markup (§13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { Suspense, type ComponentType, type ReactNode } from 'react';
import { LoadingPlaceholder } from '../primitives/LoadingPlaceholder';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export interface SchemaLivewireProps
  extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Component to mount (eager or React.lazy component) */
  component: ComponentType<Record<string, unknown>>;
  /** Props forwarded to the mounted component */
  data?: Record<string, unknown>;
  /** Wrap mounted component in React.Suspense fallback */
  lazy?: boolean;
  /** Custom fallback node when lazy=true (defaults to centered LoadingPlaceholder) */
  fallback?: ReactNode;
}

export function Livewire({
  component: EmbeddedComponent,
  data = {},
  lazy = false,
  fallback,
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
}: SchemaLivewireProps) {
  const { utilities } = useSchema();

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

  const node = <EmbeddedComponent {...data} />;
  const resolvedFallback = fallback ?? (
    <LoadingPlaceholder centered label="Loading component…" />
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
      {lazy ? <Suspense fallback={resolvedFallback}>{node}</Suspense> : node}
    </MaybeSchemaCol>
  );
}
