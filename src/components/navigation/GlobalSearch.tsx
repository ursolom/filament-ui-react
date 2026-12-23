/**
 * GlobalSearch — NAV-006
 *
 * Spec: 03-components/navigation/global-search.md
 * Source: packages/panels/resources/views/livewire/global-search.blade.php,
 * resources/js/components/global-search.js,
 * resources/css/components/global-search.css,
 * Panel/Concerns/HasGlobalSearch.php (pinned 5a081a5).
 *
 * Anchored dropdown, not a modal: an inline search field
 * (`.fi-global-search-ctn` > `.fi-global-search` > field) with an
 * absolutely positioned results container below it
 * (`.fi-global-search-results-ctn`: inset-x-4, mt-2, max-h-96,
 * rounded-lg, shadow-lg, ring; in the topbar `sm:end-0 sm:max-w-sm`,
 * in the sidebar `sm:start-0` with the container at mx-3 mt-3).
 * Group headers are sticky; result links are p-4 blocks with an h4
 * heading and a details <dl>; result actions sit below the link.
 *
 * Production defaults (HasGlobalSearch): no key bindings, no field
 * suffix, 500ms debounce, placeholder "Search", per-resource result
 * limit 50 (Resource HasGlobalSearch::$globalSearchResultsLimit).
 * The Demo admin panel opts into command+k/ctrl+k + key-binding
 * suffix (AdminPanelProvider) — hosts pass `keyBindings` +
 * `showKeyBindingSuffix` explicitly for that.
 *
 * Keyboard (global-search.js): ArrowDown from the field focuses the
 * first result link; ArrowUp/Down move between result links
 * (wrapping); Tab reaches result actions; Escape dismisses and
 * restores focus to the field; click-outside / focus-leaving
 * dismisses; focusing the field reopens existing results. Results
 * only exist for a non-empty query.
 */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { Icon } from '../primitives/Icon';
import { LoadingIndicator } from '../primitives/LoadingIndicator';
import {
  resolveVisibility,
  type GlobalSearchGroupDef,
  type GlobalSearchHandler,
  type GlobalSearchResultDef,
} from './types';

export type { GlobalSearchHandler };

export interface GlobalSearchProps {
  /**
   * Static grouped results, filtered client-side by title/details/group.
   * Used only when `onSearch` is absent.
   */
  groups?: GlobalSearchGroupDef[];
  /**
   * Async search handler: debounced, receives an AbortSignal for
   * stale queries, and drives the loading state. When set, `groups`
   * is ignored and results render as returned (no client-side
   * re-filtering). Only called for a non-empty query, like the
   * source Livewire component.
   */
  onSearch?: GlobalSearchHandler;
  /** Async search failure hook (an inline error also renders). */
  onSearchError?: (error: Error) => void;
  /** Copy shown when onSearch rejects (source failure_message). */
  errorMessage?: string;
  onSelect?: (result: GlobalSearchResultDef, group: GlobalSearchGroupDef) => void;
  placeholder?: string;
  /** Source no_results_message. */
  emptyMessage?: string;
  /** Sr-only field label (source field.label). */
  label?: string;
  /**
   * globalSearchKeyBindings([...]) — production default is none;
   * the Demo passes ['command+k', 'ctrl+k']. The binding focuses
   * the field (source x-mousetrap), it does not open a palette.
   */
  keyBindings?: readonly string[];
  /** globalSearchFieldKeyBindingSuffix() — shows the binding hint
   * as the field suffix. Production default off. */
  showKeyBindingSuffix?: boolean;
  /** Explicit field suffix (globalSearchFieldSuffix()); wins over
   * the key-binding suffix. */
  suffix?: string;
  /** Cap per resource group (source default 50). */
  limitPerGroup?: number;
  /** Debounce for onSearch in ms (source default 500; 0 = every keystroke). */
  debounceMs?: number;
  /**
   * Placement for results-container anchoring. When omitted, CSS
   * ancestor selectors (.fi-topbar / .fi-sidebar) decide, like the
   * source stylesheet.
   */
  position?: 'topbar' | 'sidebar';
  /**
   * Trigger rendering: 'field' (source form, default), 'icon' (a
   * button that reveals the field — collapsed-rail host affordance;
   * the source hides search in the collapsed sidebar), or 'none'
   * (field only while `open`).
   */
  trigger?: 'field' | 'icon' | 'none';
  /** Controlled results-dropdown open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

function matchesKeyBinding(event: globalThis.KeyboardEvent, binding: string): boolean {
  const parts = binding.toLowerCase().split('+').map((part) => part.trim());
  const key = parts[parts.length - 1];
  if (event.key.toLowerCase() !== key) {
    return false;
  }
  const wantsCommand = parts.includes('command') || parts.includes('cmd') || parts.includes('meta') || parts.includes('mod');
  const wantsCtrl = parts.includes('ctrl') || parts.includes('control');
  const wantsAlt = parts.includes('alt') || parts.includes('option');
  const wantsShift = parts.includes('shift');
  // 'mod' is command on Mac, ctrl elsewhere (mousetrap semantics).
  const isMac =
    typeof navigator !== 'undefined' &&
    /mac|iphone|ipad/i.test(navigator.platform ?? navigator.userAgent);
  const mod = parts.includes('mod');
  return (
    event.metaKey === (wantsCommand && (!mod || isMac)) &&
    event.ctrlKey === (wantsCtrl || (mod && !isMac)) &&
    event.altKey === wantsAlt &&
    event.shiftKey === wantsShift
  );
}

/**
 * Field suffix from the first key binding, mirroring
 * globalSearchFieldKeyBindingSuffix(): Mac glyphs (⌘ ⌃ ⌥ ⇧),
 * otherwise meta/alt words, uppercased.
 */
function keyBindingSuffix(binding: string | undefined): string | undefined {
  if (!binding) return undefined;
  const isMac =
    typeof navigator !== 'undefined' &&
    /mac|iphone|ipad/i.test(navigator.platform ?? navigator.userAgent);
  let suffix = binding.toLowerCase();
  if (isMac) {
    suffix = suffix
      .replace(/alt|option/g, '⌥')
      .replace(/meta|command|mod/g, '⌘')
      .replace(/ctrl/g, '⌃');
  } else {
    suffix = suffix
      .replace(/option/g, 'alt')
      .replace(/command|mod/g, 'ctrl');
  }
  return suffix.replace(/shift/g, '⇧').replace(/\+/g, '').toUpperCase();
}

function resultMatches(
  result: GlobalSearchResultDef,
  groupLabel: string,
  query: string,
): boolean {
  const haystack = [
    result.title,
    result.searchText ?? '',
    groupLabel,
    ...detailEntries(result).flatMap(([label, value]) => [label, value]),
  ]
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

function detailEntries(
  result: GlobalSearchResultDef,
): [string, string][] {
  if (!result.details) {
    return [];
  }
  return Array.isArray(result.details)
    ? result.details.map((detail) => [detail.label, detail.value])
    : Object.entries(result.details);
}

interface FlatResult {
  group: GlobalSearchGroupDef;
  result: GlobalSearchResultDef;
}

export function GlobalSearch({
  groups: staticGroups,
  onSearch,
  onSearchError,
  errorMessage = 'Search has not completed. Reload the page to try again.',
  onSelect,
  placeholder = 'Search',
  emptyMessage = 'No search results found.',
  label = 'Global search',
  keyBindings = [],
  showKeyBindingSuffix = false,
  suffix,
  limitPerGroup = 50,
  debounceMs = 500,
  position,
  trigger = 'field',
  open: controlledOpen,
  onOpenChange,
  className = '',
}: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [dismissed, setDismissed] = useState(false);
  const [revealed, setRevealed] = useState(trigger === 'field');
  const [remoteGroups, setRemoteGroups] = useState<GlobalSearchGroupDef[]>([]);
  const [remoteQuery, setRemoteQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [showLoadingStatus, setShowLoadingStatus] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const inputId = `global-search-${baseId}-input`;
  const resultsId = `global-search-${baseId}-results`;
  const instructionsId = `global-search-${baseId}-instructions`;
  const requestSeq = useRef(0);
  const restoringFocusRef = useRef(false);

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;

  const groups = useMemo<GlobalSearchGroupDef[]>(() => {
    if (!hasQuery) return [];
    const source = onSearch
      ? remoteQuery === trimmedQuery
        ? remoteGroups
        : []
      : (staticGroups ?? []);
    return source
      .map((group) => ({
        ...group,
        results: group.results
          .filter(
            (result) =>
              onSearch !== undefined ||
              resultMatches(result, group.label, trimmedQuery),
          )
          .slice(0, limitPerGroup),
      }))
      .filter((group) => group.results.length > 0);
  }, [hasQuery, onSearch, remoteGroups, remoteQuery, staticGroups, trimmedQuery, limitPerGroup]);

  const flat = useMemo<FlatResult[]>(
    () =>
      groups.flatMap((group) =>
        group.results.map((result) => ({ group, result })),
      ),
    [groups],
  );
  const resultsCount = flat.length;

  // Dropdown is open when there is a query with settled results (or
  // an error / empty state to show), unless dismissed. Controlled
  // `open` overrides visibility.
  const settled = onSearch
    ? remoteQuery === trimmedQuery && !loading
    : hasQuery;
  const uncontrolledOpen =
    hasQuery && !dismissed && (settled || searchError !== null);
  const open = controlledOpen ?? uncontrolledOpen;

  const wasOpenRef = useRef(open);
  useEffect(() => {
    if (wasOpenRef.current !== open) {
      wasOpenRef.current = open;
      onOpenChange?.(open);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Key bindings focus the field (source x-mousetrap.global).
  useEffect(() => {
    if (keyBindings.length === 0) return;
    const handler = (event: globalThis.KeyboardEvent) => {
      if (keyBindings.some((binding) => matchesKeyBinding(event, binding))) {
        event.preventDefault();
        setRevealed(true);
        setDismissed(false);
        requestAnimationFrame(() => {
          inputRef.current?.focus();
          inputRef.current?.select();
        });
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [keyBindings]);

  // Debounced remote search. The handler is read through a ref so an
  // inline arrow prop does not restart the debounce on every host
  // render. Each query gets an AbortController plus a sequence guard.
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;
  const onSearchErrorRef = useRef(onSearchError);
  onSearchErrorRef.current = onSearchError;
  const hasOnSearch = Boolean(onSearch);
  useEffect(() => {
    if (!hasOnSearch || !hasQuery) {
      setLoading(false);
      return;
    }
    const seq = ++requestSeq.current;
    const controller = new AbortController();
    setLoading(true);
    setSearchError(null);
    const timer = window.setTimeout(() => {
      const handler = onSearchRef.current;
      if (!handler) return;
      Promise.resolve()
        .then(() => handler(trimmedQuery, controller.signal))
        .then((result) => {
          if (requestSeq.current === seq && !controller.signal.aborted) {
            setRemoteGroups(result);
            setRemoteQuery(trimmedQuery);
            setLoading(false);
          }
        })
        .catch((err: unknown) => {
          if (requestSeq.current !== seq || controller.signal.aborted) return;
          const failure = err instanceof Error ? err : new Error(String(err));
          setRemoteGroups([]);
          setRemoteQuery(trimmedQuery);
          setSearchError(errorMessage);
          setLoading(false);
          onSearchErrorRef.current?.(failure);
        });
    }, debounceMs);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [hasOnSearch, hasQuery, trimmedQuery, debounceMs, errorMessage]);

  // Loading status is announced after 350ms (global-search.js).
  useEffect(() => {
    if (!loading) {
      setShowLoadingStatus(false);
      return;
    }
    const timer = window.setTimeout(() => setShowLoadingStatus(true), 350);
    return () => window.clearTimeout(timer);
  }, [loading]);

  // Smooth mode: old results fade/slide out, then new results
  // stagger in (motion.css keys off .fi-global-search-exiting).
  const groupsSignature = JSON.stringify(
    groups.map((g) => [
      g.label,
      g.results.map((r) => [r.id, r.title, r.details ?? null, r.href ?? null]),
    ]),
  );
  const [shownGroups, setShownGroups] = useState<GlobalSearchGroupDef[]>([]);
  const [exiting, setExiting] = useState(false);
  const shownSignatureRef = useRef('');

  useEffect(() => {
    const smooth =
      document.documentElement.dataset.motion === 'smooth' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!smooth || shownSignatureRef.current === '' || shownGroups.length === 0) {
      shownSignatureRef.current = groupsSignature;
      setShownGroups(groups);
      setExiting(false);
      return;
    }
    if (shownSignatureRef.current === groupsSignature) return;
    setExiting(true);
    const timer = window.setTimeout(() => {
      shownSignatureRef.current = groupsSignature;
      setShownGroups(groups);
      setExiting(false);
    }, 130);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupsSignature]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [trimmedQuery]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    onOpenChange?.(false);
  }, [onOpenChange]);

  // Click outside dismisses (source x-on:click.outside).
  useEffect(() => {
    if (!open) return;
    const handler = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        dismiss();
      }
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [open, dismiss]);

  const select = useCallback(
    (entry: FlatResult) => {
      const handled = Boolean(entry.result.onSelect || onSelect);
      entry.result.onSelect?.();
      onSelect?.(entry.result, entry.group);
      dismiss();
      // Result rows are links in the source: with no select handler
      // owning navigation, follow the result href.
      if (!handled && entry.result.href && typeof window !== 'undefined') {
        window.location.assign(entry.result.href);
      }
    },
    [onSelect, dismiss],
  );

  const resultLinks = useCallback(
    () =>
      Array.from(
        resultsRef.current?.querySelectorAll<HTMLElement>(
          '.fi-global-search-result-link',
        ) ?? [],
      ).filter(
        (element) =>
          element.getAttribute('aria-disabled') !== 'true' &&
          element.tabIndex >= 0,
      ),
    [],
  );

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const target = event.target as HTMLElement;
    const link = target.closest?.('.fi-global-search-result-link');
    const isInput = target === inputRef.current;
    if (!isInput && !link) return;

    if (event.key === 'Escape') {
      if (!hasQuery && !open) return;
      event.preventDefault();
      event.stopPropagation();
      dismiss();
      if (!isInput) {
        // Source restoreFocus(): refocusing must not reopen results.
        restoringFocusRef.current = true;
        inputRef.current?.focus({ preventScroll: true });
        restoringFocusRef.current = false;
      }
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    if (isInput) {
      // Source: only ArrowDown from the field, into the results.
      if (event.key !== 'ArrowDown' || !hasQuery) return;
      event.preventDefault();
      setDismissed(false);
      requestAnimationFrame(() => resultLinks()[0]?.focus());
      return;
    }
    const links = resultLinks();
    const index = links.indexOf(link as HTMLElement);
    if (index === -1 || !open) return;
    event.preventDefault();
    event.stopPropagation();
    links[(index + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length]?.focus();
  };

  const handleFocusOut = (event: FocusEvent) => {
    if (rootRef.current?.contains(event.relatedTarget as Node)) return;
    // Defer like the source focusLeft(): focus may land inside via
    // the dropdown portal-less subtree on the same tick.
    requestAnimationFrame(() => {
      if (rootRef.current?.contains(document.activeElement)) return;
      dismiss();
    });
  };

  const status = searchError
    ? errorMessage
    : showLoadingStatus && loading
      ? 'Searching...'
      : open
        ? resultsCount > 0
          ? `${resultsCount} ${resultsCount === 1 ? 'result' : 'results'} shown.`
          : emptyMessage
        : '';

  const fieldSuffix =
    suffix ??
    (showKeyBindingSuffix ? keyBindingSuffix(keyBindings[0]) : undefined);

  const field = (
    <div className="fi-global-search-field">
      <label htmlFor={inputId} className="fi-sr-only">
        {label}
      </label>
      <div className="fi-global-search-input-wrp">
        <Icon
          alias="panels::global-search.field"
          size="md"
          className="fi-global-search-field-icon"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          autoComplete="off"
          maxLength={1000}
          placeholder={placeholder}
          aria-controls={resultsId}
          aria-describedby={instructionsId}
          className="fi-input fi-global-search-input"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setDismissed(false);
            if (event.target.value.trim() === '') {
              setSearchError(null);
            }
          }}
          onFocus={() => {
            if (!restoringFocusRef.current) setDismissed(false);
          }}
        />
        {loading ? (
          <LoadingIndicator size="sm" />
        ) : fieldSuffix ? (
          <span className="fi-global-search-kbd">{fieldSuffix}</span>
        ) : null}
      </div>
    </div>
  );

  let flatCursor = -1;
  const results = (
    <div
      ref={resultsRef}
      id={resultsId}
      role="region"
      aria-label="Global search results"
      aria-hidden={!open || undefined}
      inert={!open}
      hidden={!open}
      className={`fi-global-search-results-ctn${exiting ? ' fi-global-search-exiting' : ''}`}
      onMouseDown={(event) => {
        // Keep focus in the field while clicking results (source
        // x-on:mousedown.prevent); link click still fires.
        if ((event.target as HTMLElement).closest('a, button')) {
          event.preventDefault();
        }
      }}
    >
      {searchError && !loading ? (
        <p className="fi-global-search-error" role="alert">
          {searchError}
        </p>
      ) : shownGroups.length === 0 ? (
        <p className="fi-global-search-no-results-message fi-global-search-empty">
          {emptyMessage}
        </p>
      ) : (
        <ul className="fi-global-search-results">
          {shownGroups.map((group, groupIndex) => {
            const groupHeadingId = `${resultsId}-group-${groupIndex}`;
            return (
              <li key={group.label} className="fi-global-search-result-group fi-global-search-group">
                <h3
                  id={groupHeadingId}
                  className="fi-global-search-result-group-header fi-global-search-group-label"
                >
                  {group.label}
                </h3>
                <ul className="fi-global-search-result-group-results fi-global-search-group-results">
                  {group.results.map((result, resultIndex) => {
                    flatCursor += 1;
                    const index = flatCursor;
                    const isActive = index === activeIndex;
                    const details = detailEntries(result);
                    const actions = (result.actions ?? []).filter((action) =>
                      resolveVisibility(action.visible),
                    );
                    const resultHeadingId = `${groupHeadingId}-result-${resultIndex}`;
                    const linkContent = (
                      <>
                        {result.icon && (
                          <Icon
                            name={result.icon}
                            size="md"
                            className="fi-global-search-result-icon"
                          />
                        )}
                        <span className="fi-global-search-result-main">
                          <h4
                            id={resultHeadingId}
                            className="fi-global-search-result-heading fi-global-search-result-title"
                          >
                            {result.title}
                          </h4>
                          {details.length > 0 && (
                            <dl className="fi-global-search-result-details">
                              {details.map(([detailLabel, value]) => (
                                <div
                                  key={detailLabel}
                                  className="fi-global-search-result-detail"
                                >
                                  <dt className="fi-global-search-result-detail-label">
                                    {detailLabel}:
                                  </dt>{' '}
                                  <dd className="fi-global-search-result-detail-value">
                                    {value}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          )}
                        </span>
                      </>
                    );
                    const linkProps = {
                      className: 'fi-global-search-result-link',
                      onMouseEnter: () => setActiveIndex(index),
                      onFocus: () => setActiveIndex(index),
                      onClick: (event: MouseEvent) => {
                        const handled = Boolean(result.onSelect || onSelect);
                        if (handled || !result.href) {
                          event.preventDefault();
                          select({ group, result });
                        } else {
                          // Plain anchor navigation, like the source.
                          dismiss();
                        }
                      },
                    };
                    return (
                      <li
                        key={result.id}
                        data-flat-index={index}
                        className={`fi-global-search-result${actions.length > 0 ? ' fi-global-search-result-has-actions' : ''}${isActive ? ' fi-active' : ''}`}
                      >
                        {result.href ? (
                          <a href={result.href} {...linkProps}>
                            {linkContent}
                          </a>
                        ) : (
                          <button type="button" {...linkProps}>
                            {linkContent}
                          </button>
                        )}
                        {actions.length > 0 && (
                          <div className="fi-global-search-result-actions">
                            {actions.map((action) =>
                              action.href ? (
                                <a
                                  key={action.id ?? action.label}
                                  href={action.disabled ? undefined : action.href}
                                  target={
                                    action.openUrlInNewTab ? '_blank' : undefined
                                  }
                                  rel={
                                    action.openUrlInNewTab
                                      ? 'noopener noreferrer'
                                      : undefined
                                  }
                                  className="fi-global-search-result-action"
                                  aria-label={action.label}
                                  aria-describedby={`${groupHeadingId} ${resultHeadingId}`}
                                  title={action.label}
                                  aria-disabled={action.disabled || undefined}
                                  data-global-search-action="true"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    if (action.disabled) {
                                      event.preventDefault();
                                      return;
                                    }
                                    action.onClick?.();
                                  }}
                                >
                                  {action.icon ? (
                                    <Icon name={action.icon} size="sm" />
                                  ) : (
                                    action.label
                                  )}
                                </a>
                              ) : (
                                <button
                                  key={action.id ?? action.label}
                                  type="button"
                                  className="fi-global-search-result-action"
                                  aria-label={action.label}
                                  aria-describedby={`${groupHeadingId} ${resultHeadingId}`}
                                  title={action.label}
                                  disabled={action.disabled}
                                  data-global-search-action="true"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    action.onClick?.();
                                  }}
                                >
                                  {action.icon ? (
                                    <Icon name={action.icon} size="sm" />
                                  ) : (
                                    action.label
                                  )}
                                </button>
                              ),
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  const showField =
    trigger === 'field' || revealed || (trigger === 'none' && open);

  return (
    <div
      className={`fi-global-search-ctn${position ? ` fi-global-search-position-${position}` : ''} ${className}`.trim()}
    >
      <div
        ref={rootRef}
        className="fi-global-search"
        onKeyDown={handleKeyDown}
        onBlur={handleFocusOut}
      >
        {trigger === 'icon' && !revealed ? (
          <button
            ref={triggerRef}
            type="button"
            className="fi-global-search-trigger fi-icon-only"
            aria-label={label}
            title={label}
            onClick={() => {
              setRevealed(true);
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
          >
            <Icon alias="panels::global-search.field" size="md" />
          </button>
        ) : showField ? (
          <>
            {field}
            <p id={instructionsId} className="fi-sr-only">
              Press Down arrow to browse results. Use Up and Down arrows to
              move between results, and Tab to reach result actions. Press
              Escape to close results.
            </p>
            <p role="status" aria-atomic="true" className="fi-sr-only">
              {status}
            </p>
            {results}
          </>
        ) : null}
      </div>
    </div>
  );
}
