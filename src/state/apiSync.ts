/**
 * Go API sync: hydrate the store from /api/state (route.go) on mount and
 * debounce-PUT envelope changes back. LocalStorage remains the offline
 * fallback; failures are silent (e.g. frontend-only deploy whose
 * NEXT_PUBLIC_API_BASE host is unreachable).
 */
import type { Store } from './store';
import type { AppState } from './types';

const API_BASE =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_BASE) || '';

export function startApiSync(store: Store): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let hydrated = false;

  fetch(`${API_BASE}/api/state`, { credentials: 'include' })
    .then((r) => (r.ok ? r.json() : null))
    .then((envelope: AppState | null) => {
      if (stopped || !envelope?.entities) return;
      // Keep local session/theme; server owns entities/notifications.
      const local = store.getState();
      store.hydrate({
        ...envelope,
        session: local.session,
        preferences: local.preferences,
      });
      hydrated = true;
    })
    .catch(() => undefined);

  const unsubscribe = store.subscribe(() => {
    if (!hydrated) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      fetch(`${API_BASE}/api/state`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(store.getState()),
      }).catch(() => undefined);
    }, 600);
  });

  return () => {
    stopped = true;
    clearTimeout(timer);
    unsubscribe();
  };
}
