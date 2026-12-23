/**
 * Widget (base) + WidgetGrid — WIDGET-002, WIDGET-001
 *
 * Spec: 03-components/widgets/widget.md, widget-overview.md.
 * - Widget grid .fi-wi gap-6 (24px) — VERIFIED (WIDGET-001 §5).
 * - columnSpan int|'full'|responsive array, default 1 — VERIFIED.
 * - sort default -1; Account -3, FilamentInfo -2 — VERIFIED.
 * - Lazy placeholder keeps the same span — VERIFIED.
 * - canView() === false → omitted — VERIFIED.
 * - Polling CanPoll '5s' default where used — VERIFIED.
 *
 * Span/start classes reuse the schema grid contract (fi-grid-col +
 * --col-span-* vars from schemas.css / gridUtils) so widget spans behave
 * exactly like schema column spans at every breakpoint.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { LoadingSection } from '../primitives/LoadingSection';
import { resolveGridColProps, resolveGridProps } from '../schemas/gridUtils';
import {
  DEFAULT_POLLING_INTERVAL_MS,
  DEFAULT_WIDGET_SORT,
  type WidgetDefinition,
  type WidgetGridProps,
  type WidgetProps,
} from './types';

/** Poll in place while mounted (CanPoll, WIDGET-001 §7). */
export function useWidgetPolling(
  pollingInterval: boolean | number | undefined,
  onPoll: (() => void) | undefined,
): void {
  const onPollRef = useRef(onPoll);
  onPollRef.current = onPoll;
  const intervalMs =
    pollingInterval === true
      ? DEFAULT_POLLING_INTERVAL_MS
      : typeof pollingInterval === 'number' && pollingInterval > 0
        ? pollingInterval
        : undefined;

  useEffect(() => {
    if (!intervalMs) return;
    const id = window.setInterval(() => onPollRef.current?.(), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
}

/**
 * Base widget wrapper (WIDGET-002 §10): applies grid span/start, omits when
 * canView is false, swaps in a same-span lazy placeholder while loading,
 * and drives polling. Concrete widgets render their own card chrome inside.
 */
export function Widget({
  columnSpan = 1,
  columnStart,
  lazy = false,
  isLoading = false,
  canView = true,
  pollingInterval,
  onPoll,
  className = '',
  children,
}: WidgetProps) {
  // canView=false widgets are omitted, so they must not poll either.
  useWidgetPolling(canView ? pollingInterval : undefined, onPoll);

  if (!canView) return null;

  const { className: gridClass, style } = resolveGridColProps({
    columnSpan,
    columnStart,
  });
  const classes = ['fi-wi-widget', 'fi-grid-col', gridClass, className]
    .filter(Boolean)
    .join(' ');

  if (isLoading || (lazy && children == null)) {
    // Placeholder keeps the span so layout does not shift (WIDGET-001 §12).
    return (
      <div className={classes} style={style} aria-busy="true">
        <LoadingSection />
      </div>
    );
  }

  return (
    <div className={classes} style={style}>
      {children}
    </div>
  );
}

/** Stable sort by widget sort (default -1), canView-filtered (WIDGET-001 §5/§7). */
export function sortWidgets(widgets: WidgetDefinition[]): WidgetDefinition[] {
  return widgets
    .filter((widget) => widget.canView !== false)
    .map((widget, index) => ({ widget, index }))
    .sort(
      (a, b) =>
        (a.widget.sort ?? DEFAULT_WIDGET_SORT) -
          (b.widget.sort ?? DEFAULT_WIDGET_SORT) || a.index - b.index,
    )
    .map(({ widget }) => widget);
}

/**
 * Dashboard widget grid (WIDGET-001 §10): `.fi-wi` gap-6 grid; registry form
 * sorts/filters/wraps definitions, children form trusts host composition.
 */
export function WidgetGrid({
  columns,
  widgets,
  children,
  className = '',
}: WidgetGridProps) {
  // Dashboard::getColumns() returns 2 (panels Pages/Dashboard.php:72-75);
  // an int column config means 1 below lg, 2 at/above (gridUtils).
  const grid = resolveGridProps(columns ?? 2);
  const classes = ['fi-wi', 'fi-grid', grid.className, className]
    .filter(Boolean)
    .join(' ');

  const registry = widgets
    ? sortWidgets(widgets).map((widget) => (
      <Widget
        key={widget.id}
        columnSpan={widget.columnSpan}
        columnStart={widget.columnStart}
        sort={widget.sort}
        lazy={widget.lazy}
        isLoading={widget.isLoading}
        pollingInterval={widget.pollingInterval}
        onPoll={widget.onPoll}
      >
        {widget.content}
      </Widget>
      ))
    : null;

  return (
    <div className={classes} style={grid.style}>
      {registry}
      {children}
    </div>
  );
}
