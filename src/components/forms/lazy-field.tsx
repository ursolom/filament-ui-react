/**
 * Shared Suspense wrapper for code-split heavy fields.
 * Each heavy field gets its own lazy-*.tsx module importing only
 * this helper plus a dynamic import of its own implementation, so
 * importing one editor never drags the others into the graph.
 */

import { lazy, Suspense, type ComponentType } from 'react';

export function lazyField<P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
  label: string,
): ComponentType<P> {
  const Inner = lazy(load);
  return function LazyField(props: P) {
    return (
      <Suspense
        fallback={
          <div
            className="fi-loading-placeholder"
            role="status"
            aria-label={`Loading ${label}`}
            aria-busy="true"
          />
        }
      >
        <Inner {...props} />
      </Suspense>
    );
  };
}
