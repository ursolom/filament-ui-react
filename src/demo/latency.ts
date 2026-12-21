/**
 * Simulated data latency for the Demo (user request, Phase 7).
 *
 * The Demo is frontend-only with a synchronous LocalStorage store,
 * so reads normally resolve instantly and loading states never
 * show. To simulate a real backend response (~100 ms), demo data
 * reads go through this module: pages/dashboards/tables show their
 * loading states (table skeleton, widget placeholders) briefly,
 * then the data "arrives".
 *
 * Single central config — change the delay in one place:
 * - `SIMULATED_LATENCY_MS` below (default 100), or
 * - `VITE_SIMULATED_LATENCY_MS` env var at build time, or
 * - `setSimulatedLatencyMs(0)` at runtime (tests use this).
 *
 * Mutations are NOT delayed: create/edit/delete keep working and
 * persisting immediately. Gallery component demos are unaffected.
 */

import { useEffect, useState } from 'react';

const envValue =
  typeof import.meta !== 'undefined'
    ? (import.meta as { env?: Record<string, string | undefined> }).env
        ?.VITE_SIMULATED_LATENCY_MS
    : undefined;

const parsedEnv = envValue === undefined ? NaN : Number(envValue);

/** Central simulated-latency config (milliseconds). Default 100. */
export let SIMULATED_LATENCY_MS = Number.isFinite(parsedEnv)
  ? Math.max(0, parsedEnv)
  : 100;

/** Runtime override (tests set 0 to avoid flakes). */
export function setSimulatedLatencyMs(ms: number): void {
  SIMULATED_LATENCY_MS = Math.max(0, ms);
}

export function getSimulatedLatencyMs(): number {
  return SIMULATED_LATENCY_MS;
}

/**
 * Async fetch wrapper around a synchronous store read: resolves
 * with the read result after the simulated latency.
 */
export function fetchSimulated<T>(read: () => T): Promise<T> {
  const ms = SIMULATED_LATENCY_MS;
  if (ms <= 0) return Promise.resolve(read());
  return new Promise<T>((resolve) => {
    setTimeout(() => resolve(read()), ms);
  });
}

/**
 * Loading flag for a simulated fetch keyed by `key` (route /
 * collection / tab). True on mount and whenever the key changes,
 * false once the simulated response arrives. Store mutations do
 * not retrigger it, so CRUD feedback stays instant.
 */
export function useSimulatedLoading(key: string): boolean {
  const [loading, setLoading] = useState(SIMULATED_LATENCY_MS > 0);

  useEffect(() => {
    if (SIMULATED_LATENCY_MS <= 0) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchSimulated(() => true).then(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return loading;
}
