/**
 * RenderHook — SCHEMA-022-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/RenderHook.php (92 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Zero chrome of its own; outputs registered hook content in place.
 * - Unregistered hooks render null (plugin-optional UI must not break layout).
 *
 * - Scope matching (ViewManager.php:49-119): unscoped entries always
 *   render; scoped entries render only when a requested scope matches.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { createContext, Fragment, useContext, type ReactNode } from 'react';
import { MaybeSchemaCol, resolveDisabled, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export interface RenderHookEntry {
  render: (context: { scopes: string[] }) => ReactNode;
  scopes?: string[];
}

export type RenderHookRegistryMap = Record<string, RenderHookEntry[]>;

const RenderHookRegistryContext = createContext<RenderHookRegistryMap>({});

export function RenderHookRegistryProvider({
  hooks,
  children,
}: {
  hooks: RenderHookRegistryMap;
  children: ReactNode;
}) {
  const parent = useContext(RenderHookRegistryContext);
  const merged: RenderHookRegistryMap = { ...parent };
  for (const [name, entries] of Object.entries(hooks)) {
    merged[name] = [...(merged[name] ?? []), ...entries];
  }
  return (
    <RenderHookRegistryContext.Provider value={merged}>
      {children}
    </RenderHookRegistryContext.Provider>
  );
}

export interface RenderHookProps
  extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Hook slot name */
  name: string;
  /** Optional scope(s) to match against registered hook entries */
  scopes?: string | string[];
}

function matchesScope(
  entryScopes: string[] | undefined,
  requestedScopes: string[]
): boolean {
  // ViewManager.php:106 — '' (unscoped) plus requested scopes render.
  if (!entryScopes || entryScopes.length === 0) {
    return true;
  }
  if (requestedScopes.length === 0) {
    return false;
  }
  return entryScopes.some((s) => requestedScopes.includes(s));
}

export function RenderHook({
  name,
  scopes,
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
}: RenderHookProps) {
  const { utilities, disabled: parentDisabled } = useSchema();
  const registry = useContext(RenderHookRegistryContext);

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

  const entries = registry[name];
  if (!entries || entries.length === 0) {
    return null;
  }

  const requestedScopes =
    scopes === undefined ? [] : Array.isArray(scopes) ? scopes : [scopes];

  const matching = entries.filter((entry) =>
    matchesScope(entry.scopes, requestedScopes)
  );

  if (matching.length === 0) {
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
      id={id}
      className={className}
      disabled={resolveDisabled({ disabled, disabledOn, parentDisabled, utilities })}
    >
      {matching.map((entry, idx) => (
        <Fragment key={idx}>{entry.render({ scopes: requestedScopes })}</Fragment>
      ))}
    </MaybeSchemaCol>
  );
}
