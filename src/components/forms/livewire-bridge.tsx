/**
 * Livewire host bridge — strongest real React integration available.
 *
 * Honest limit: there is no PHP/Livewire runtime in the browser and
 * this package does not bundle one. A Livewire component can only
 * exist when the *host page* is a Laravel/Livewire page that already
 * loaded Livewire's JS (window.Livewire) and Alpine (window.Alpine),
 * and the component's server-rendered HTML (with its wire:id /
 * wire:snapshot attributes) is supplied by that host. Given those,
 * this bridge mounts the real component: it injects the host HTML,
 * runs Alpine.initTree() so Livewire/Alpine directives bind, finds
 * the component via Livewire.find(wireId), entangles the field state
 * through $wire.$watch/$wire.$set, forwards named Livewire events
 * to onHostEvent, and tears down with Alpine.destroyTree().
 *
 * Without a host runtime it falls back, in order, to a hostMount()
 * adapter callback (host owns mounting, returns cleanup) and then
 * to the caller's React fallback. It never fakes a Livewire mount.
 *
 * Host HTML is trusted host markup (it contains a Livewire snapshot
 * checksum the server issued); never pass unsanitised user HTML.
 */

import { useEffect, useRef, type ReactNode } from 'react';

export interface LivewireWire {
  $get?: (property: string) => unknown;
  $set?: (property: string, value: unknown, live?: boolean) => unknown;
  $watch?: (property: string, callback: (value: unknown) => void) => unknown;
  $call?: (method: string, ...params: unknown[]) => unknown;
  $on?: (event: string, callback: (payload: unknown) => void) => unknown;
  $dispatch?: (event: string, params?: unknown) => unknown;
}

export interface LivewireComponentHandle {
  id?: string;
  name?: string;
  el?: Element;
  $wire?: LivewireWire;
  [key: string]: unknown;
}

export interface HostLivewire {
  find?: (id: string) => LivewireComponentHandle | undefined;
  all?: () => LivewireComponentHandle[];
  on?: (event: string, callback: (payload: unknown) => void) => unknown;
  dispatch?: (event: string, params?: unknown) => unknown;
  hook?: (name: string, callback: (payload: unknown) => void) => unknown;
  start?: () => unknown;
}

export interface HostAlpine {
  initTree?: (el: Element) => void;
  destroyTree?: (el: Element) => void;
  start?: () => unknown;
}

export interface LivewireHostContext {
  componentName?: string;
  statePath?: string;
  record?: unknown;
  data: Record<string, unknown>;
  value?: unknown;
  onChange?: (value: unknown) => void;
  emit: (event: string, payload?: unknown) => void;
}

export type LivewireHostMount = (
  el: HTMLElement,
  ctx: LivewireHostContext,
) => void | (() => void);

export function getHostLivewire(win: Window = window): HostLivewire | undefined {
  return (win as unknown as { Livewire?: HostLivewire }).Livewire;
}

export function getHostAlpine(win: Window = window): HostAlpine | undefined {
  return (win as unknown as { Alpine?: HostAlpine }).Alpine;
}

export interface LivewireHostMountProps {
  /** Upstream component() name, for host registries/logging. */
  componentName?: string;
  /** Server-rendered Livewire HTML (wire:id/wire:snapshot) from the host. */
  html?: string;
  /** Adapter fallback when no host Livewire/Alpine runtime is present. */
  hostMount?: LivewireHostMount;
  /** wire:model state path to entangle via $wire.$watch/$set. */
  statePath?: string;
  record?: unknown;
  data?: Record<string, unknown>;
  value?: unknown;
  onChange?: (value: unknown) => void;
  /** Livewire event names to forward to onHostEvent. */
  events?: string[];
  onHostEvent?: (event: string, payload?: unknown) => void;
  /** Rendered when neither a host runtime nor hostMount is available. */
  fallback?: ReactNode;
  className?: string;
}

/**
 * Mounts a host Livewire component when the page provides one.
 * Returns the fallback (React adapter slot) otherwise — check
 * `data-livewire-host` ("livewire" | "adapter" | "fallback").
 */
export function LivewireHostMount({
  componentName,
  html,
  hostMount,
  statePath,
  record,
  data = {},
  value,
  onChange,
  events,
  onHostEvent,
  fallback,
  className,
}: LivewireHostMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onHostEventRef = useRef(onHostEvent);
  onHostEventRef.current = onHostEvent;
  const wireRef = useRef<LivewireWire | undefined>(undefined);
  const lastPushedRef = useRef<unknown>(undefined);
  const hasRuntime =
    typeof window !== 'undefined' && Boolean(html) && Boolean(getHostLivewire() || getHostAlpine());
  const mode = hasRuntime ? 'livewire' : hostMount ? 'adapter' : 'fallback';

  useEffect(() => {
    const el = ref.current;
    if (!el || mode === 'fallback') return;
    const emit = (event: string, payload?: unknown) => {
      getHostLivewire()?.dispatch?.(event, payload);
      onHostEventRef.current?.(event, payload);
    };
    if (mode === 'adapter') {
      const cleanup = hostMount?.(el, {
        componentName,
        statePath,
        record,
        data,
        value: valueRef.current,
        onChange: (next) => onChangeRef.current?.(next),
        emit,
      });
      return () => {
        if (typeof cleanup === 'function') cleanup();
        el.replaceChildren();
      };
    }
    // Real host Livewire mount.
    el.innerHTML = html ?? '';
    const livewire = getHostLivewire();
    const alpine = getHostAlpine();
    alpine?.initTree?.(el);
    const wireEl = el.querySelector('[wire\\:id]');
    const wireId = wireEl?.getAttribute('wire:id') ?? undefined;
    const handle =
      (wireId ? livewire?.find?.(wireId) : undefined) ??
      livewire?.all?.().find((c) => c.el && el.contains(c.el));
    const wire = handle?.$wire;
    wireRef.current = wire;
    const unsubscribes: unknown[] = [];
    if (wire && statePath) {
      const unwatch = wire.$watch?.(statePath, (next) => {
        if (!Object.is(next, lastPushedRef.current)) onChangeRef.current?.(next);
      });
      if (typeof unwatch === 'function') unsubscribes.push(unwatch);
      if (valueRef.current !== undefined) {
        lastPushedRef.current = valueRef.current;
        wire.$set?.(statePath, valueRef.current, false);
      }
    }
    for (const event of events ?? []) {
      const off = livewire?.on?.(event, (payload) => onHostEventRef.current?.(event, payload));
      if (typeof off === 'function') unsubscribes.push(off);
    }
    return () => {
      for (const off of unsubscribes) (off as () => void)();
      alpine?.destroyTree?.(el);
      wireRef.current = undefined;
      el.replaceChildren();
    };
    // Mount once per html/hostMount identity; value sync is separate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, html, hostMount, componentName, statePath]);

  // Push external React value changes into the entangled Livewire state.
  useEffect(() => {
    const wire = wireRef.current;
    if (!wire || !statePath || value === undefined) return;
    if (Object.is(value, lastPushedRef.current)) return;
    lastPushedRef.current = value;
    wire.$set?.(statePath, value, false);
  }, [value, statePath]);

  if (mode === 'fallback') return <>{fallback ?? null}</>;
  return (
    <div
      ref={ref}
      className={className}
      data-livewire-host={mode}
      data-livewire-component={componentName}
    />
  );
}
