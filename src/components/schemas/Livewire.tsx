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
 * Verified against pinned 5a081a5:
 * - Verified (schemas Livewire.php): properties {record, lazy?, ...data}; wrapper div only when id/extra attributes; lazy placeholder is Livewire's own (no Filament markup) — React fallback is an extension.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { Suspense, type ComponentType, type ReactNode } from 'react';
import { LoadingPlaceholder } from '../primitives/LoadingPlaceholder';
import { LivewireHostMount, type LivewireHostMount as LivewireHostMountFn } from '../forms/livewire-bridge';
import { MaybeSchemaCol, resolveDisabled, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export interface SchemaLivewireProps
  extends Omit<SchemaComponentBaseProps, 'children'> {
  /** React component to mount (fallback when no host Livewire page).
   * Optional when livewireHtml/hostMount supply the real component. */
  component?: ComponentType<Record<string, unknown>>;
  /** Upstream component() name. */
  componentName?: string;
  /** Server-rendered Livewire HTML from a host Laravel/Livewire page;
   * mounts for real when window.Livewire/Alpine exist. */
  livewireHtml?: string;
  /** Adapter mount when no host Livewire runtime is present. */
  hostMount?: LivewireHostMountFn;
  /** Record forwarded as the upstream `record` property. */
  record?: unknown;
  /** Livewire event names forwarded to onHostEvent in host mode. */
  livewireEvents?: string[];
  onHostEvent?: (event: string, payload?: unknown) => void;
  /** Props forwarded to the mounted component */
  data?: Record<string, unknown>;
  /** Wrap mounted component in React.Suspense fallback */
  lazy?: boolean;
  /** Custom fallback node when lazy=true (defaults to centered LoadingPlaceholder) */
  fallback?: ReactNode;
}

export function Livewire({
  component: EmbeddedComponent,
  componentName,
  livewireHtml,
  hostMount,
  record,
  livewireEvents,
  onHostEvent,
  data = {},
  lazy = false,
  fallback,
  id,
  className,
  disabled,
  disabledOn,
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
  const { utilities, disabled: parentDisabled } = useSchema();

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

  const node =
    livewireHtml || hostMount ? (
      <LivewireHostMount
        componentName={componentName}
        html={livewireHtml}
        hostMount={hostMount}
        record={record}
        data={data}
        events={livewireEvents}
        onHostEvent={onHostEvent}
        fallback={
          EmbeddedComponent ? (
            <EmbeddedComponent {...data} />
          ) : (
            <div role="note">
              Livewire host runtime not found: this page provides no
              window.Livewire/Alpine, so the PHP component cannot mount
              here. Supply a React component or a hostMount adapter.
            </div>
          )
        }
      />
    ) : EmbeddedComponent ? (
      <EmbeddedComponent {...data} />
    ) : (
      <div role="note">
        No component supplied: pass a React component, livewireHtml from
        a host Livewire page, or a hostMount adapter.
      </div>
    );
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
      id={id}
      className={className}
      disabled={resolveDisabled({ disabled, disabledOn, parentDisabled, utilities })}
    >
      {lazy ? <Suspense fallback={resolvedFallback}>{node}</Suspense> : node}
    </MaybeSchemaCol>
  );
}
