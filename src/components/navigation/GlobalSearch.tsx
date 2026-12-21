/**
 * GlobalSearch — NAV-006 (Cmd+K)
 *
 * Spec: 03-components/navigation/global-search.md
 * Source: packages/panels/resources/views/livewire/global-search.blade.php,
 * Panel/Concerns/HasGlobalSearch.php,
 * GlobalSearch/GlobalSearchResult.php.
 *
 * Panel-wide search across resources: input in topbar/sidebar, keyboard
 * shortcut opens/focuses, results grouped by resource with title/details/
 * actions (NAV-006 §3/§4). Demo keybindings ['command+k','ctrl+k'] with the
 * field suffix hint shown (§5 VERIFIED); search lives in the sidebar in the
 * Demo admin because there is no topbar (§11).
 *
 * Deviation (per implementation brief): results render in a modal shell
 * instead of the original anchored dropdown panel. Grouping, keyboard
 * up/down/enter and Esc behaviour follow NAV-006 §7/§8.
 *
 * TODO-VERIFY: results panel width/max-height (global-search.css UNVERIFIED,
 * NAV-006 §5), per-resource result limit default (§8 — no cap is invented;
 * pass `limitPerGroup`), debounce interval (§7), empty/placeholder copy and
 * panel-default keybindings (HasGlobalSearch).
 */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Icon, LoadingIndicator } from '../primitives';
import {
  resolveVisibility,
  type GlobalSearchGroupDef,
  type GlobalSearchResultDef,
} from './types';

export interface GlobalSearchProps {
  /**
   * Static grouped results, filtered client-side by title/details/group.
   * Ignored when `onSearch` is supplied.
   */
  groups?: GlobalSearchGroupDef[];
  /** Debounced query handler (NAV-006 §7); may return a promise. */
  onSearch?: (
    query: string,
  ) => GlobalSearchGroupDef[] | Promise<GlobalSearchGroupDef[]>;
  onSelect?: (result: GlobalSearchResultDef, group: GlobalSearchGroupDef) => void;
  placeholder?: string;
  emptyMessage?: string;
  /** globalSearchKeyBindings([...]) (NAV-006 §6); demo default below. */
  keyBindings?: readonly string[];
  /** globalSearchFieldKeyBindingSuffix() — shows the META+K hint (NAV-006 §6). */
  showKeyBindingSuffix?: boolean;
  /** Cap per resource group; no default cap invented (TODO-VERIFY §8). */
  limitPerGroup?: number;
  /** Debounce for onSearch; TODO-VERIFY interval (NAV-006 §7). */
  debounceMs?: number;
  /** Trigger rendering: sidebar/topbar field, icon-only, or none (controlled). */
  trigger?: 'field' | 'icon' | 'none';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const DEFAULT_KEY_BINDINGS = ['command+k', 'ctrl+k'] as const;

function matchesKeyBinding(event: globalThis.KeyboardEvent, binding: string): boolean {
  const parts = binding.toLowerCase().split('+').map((part) => part.trim());
  const key = parts[parts.length - 1];
  if (event.key.toLowerCase() !== key) {
    return false;
  }
  const wantsCommand = parts.includes('command') || parts.includes('cmd') || parts.includes('meta');
  const wantsCtrl = parts.includes('ctrl') || parts.includes('control');
  const wantsAlt = parts.includes('alt') || parts.includes('option');
  const wantsShift = parts.includes('shift');
  return (
    event.metaKey === wantsCommand &&
    event.ctrlKey === wantsCtrl &&
    event.altKey === wantsAlt &&
    event.shiftKey === wantsShift
  );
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

/**
 * Field suffix hint: literal plain text "META+K" (measured official
 * rendering), not a platform-dependent ⌘K / Ctrl K kbd chip. The
 * command+k / ctrl+k bindings themselves still both open search.
 */
const KEY_BINDING_SUFFIX = 'META+K';

interface FlatResult {
  group: GlobalSearchGroupDef;
  result: GlobalSearchResultDef;
}

export function GlobalSearch({
  groups: staticGroups,
  onSearch,
  onSelect,
  placeholder = 'Search',
  emptyMessage = 'No results found.',
  keyBindings = DEFAULT_KEY_BINDINGS,
  showKeyBindingSuffix = true,
  limitPerGroup,
  debounceMs = 0,
  trigger = 'field',
  open: controlledOpen,
  onOpenChange,
  className = '',
}: GlobalSearchProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const [query, setQuery] = useState('');
  const [remoteGroups, setRemoteGroups] = useState<GlobalSearchGroupDef[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRectRef = useRef<DOMRect | null>(null);
  const listboxId = useId();
  const requestSeq = useRef(0);

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  // NAV-006 §5: command+k / ctrl+k opens (and focuses) the search.
  useEffect(() => {
    const handler = (event: globalThis.KeyboardEvent) => {
      if (keyBindings.some((binding) => matchesKeyBinding(event, binding))) {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [keyBindings, setOpen]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
      // Smooth: command palette morphs expanding from the sidebar
      // search box (FLIP from trigger rect to modal rect).
      const modal = modalRef.current;
      const from =
        triggerRectRef.current ??
        document
          .querySelector('.fi-global-search-trigger')
          ?.getBoundingClientRect() ??
        null;
      if (
        modal &&
        from &&
        document.documentElement.dataset.motion === 'smooth' &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        typeof modal.animate === 'function'
      ) {
        const to = modal.getBoundingClientRect();
        if (to.width > 0 && to.height > 0) {
          modal.animate(
            [
              {
                opacity: 0.4,
                transformOrigin: 'top left',
                transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
                borderRadius: '8px',
              },
              {
                opacity: 1,
                transformOrigin: 'top left',
                transform: 'translate(0, 0) scale(1, 1)',
                borderRadius: '12px',
              },
            ],
            { duration: 340, easing: 'cubic-bezier(0.22, 1.2, 0.36, 1)' },
          );
        }
      }
    }
  }, [open]);

  // Debounced remote search (NAV-006 §7: typing debounce → loading).
  useEffect(() => {
    if (!open || !onSearch) {
      return;
    }
    const seq = ++requestSeq.current;
    setLoading(true);
    const timer = window.setTimeout(() => {
      Promise.resolve(onSearch(query))
        .then((result) => {
          if (requestSeq.current === seq) {
            setRemoteGroups(result);
            setLoading(false);
          }
        })
        .catch(() => {
          if (requestSeq.current === seq) {
            setRemoteGroups([]);
            setLoading(false);
          }
        });
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [open, onSearch, query, debounceMs]);

  const groups = useMemo<GlobalSearchGroupDef[]>(() => {
    const source = onSearch ? remoteGroups : (staticGroups ?? []);
    return source
      .map((group) => ({
        ...group,
        results: group.results
          .filter(
            (result) =>
              onSearch !== undefined ||
              query.trim() === '' ||
              resultMatches(result, group.label, query),
          )
          .slice(0, limitPerGroup),
      }))
      .filter((group) => group.results.length > 0);
  }, [onSearch, remoteGroups, staticGroups, query, limitPerGroup]);

  // Smooth search: old results fade/slide out, then new results
  // stagger in; container height FLIPs between the two states.
  const groupsSignature = groups
    .map((g) => `${g.label}:${g.results.map((r) => r.id).join(',')}`)
    .join('|');
  const [shownGroups, setShownGroups] = useState<GlobalSearchGroupDef[]>([]);
  const [exiting, setExiting] = useState(false);
  const shownSignatureRef = useRef('');
  const prevHeightRef = useRef<number | null>(null);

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
    const list = listRef.current;
    if (!list) return;
    const prev = prevHeightRef.current;
    const next = list.scrollHeight;
    prevHeightRef.current = next;
    if (
      prev === null ||
      prev === next ||
      document.documentElement.dataset.motion !== 'smooth' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof list.animate !== 'function'
    ) {
      return;
    }
    list.animate(
      [{ height: `${prev}px` }, { height: `${next}px` }],
      { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }, [shownGroups, exiting]);

  const flat = useMemo<FlatResult[]>(
    () =>
      groups.flatMap((group) =>
        group.results.map((result) => ({ group, result })),
      ),
    [groups],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, groups.length]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-flat-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const select = useCallback(
    (entry: FlatResult) => {
      entry.result.onSelect?.();
      onSelect?.(entry.result, entry.group);
      setOpen(false);
    },
    [onSelect, setOpen],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // NAV-006 §7/§8: keyboard up/down/enter; Esc closes.
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) =>
        flat.length === 0 ? 0 : (index + 1) % flat.length,
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) =>
        flat.length === 0 ? 0 : (index - 1 + flat.length) % flat.length,
      );
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(Math.max(0, flat.length - 1));
    } else if (event.key === 'Enter') {
      const entry = flat[activeIndex];
      if (entry) {
        event.preventDefault();
        select(entry);
      }
    }
  };

  const triggerNode =
    trigger === 'field' ? (
      <button
        ref={triggerRef}
        type="button"
        className="fi-global-search-trigger"
        onClick={(event) => {
          triggerRectRef.current =
            event.currentTarget.getBoundingClientRect();
          setOpen(true);
        }}
      >
        <Icon
          alias="panels::global-search.field"
          size="md"
          className="fi-global-search-trigger-icon"
        />
        <span className="fi-global-search-trigger-label">{placeholder}</span>
        {showKeyBindingSuffix && (
          <span className="fi-global-search-kbd">{KEY_BINDING_SUFFIX}</span>
        )}
      </button>
    ) : trigger === 'icon' ? (
      <button
        ref={triggerRef}
        type="button"
        className="fi-global-search-trigger fi-icon-only"
        aria-label={placeholder}
        title={placeholder}
        onClick={(event) => {
          triggerRectRef.current =
            event.currentTarget.getBoundingClientRect();
          setOpen(true);
        }}
      >
        <Icon alias="panels::global-search.field" size="md" />
      </button>
    ) : null;

  let flatCursor = -1;

  const modal = open ? (
    <div
      className="fi-global-search-overlay"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          setOpen(false);
        }
      }}
    >
      <div
        ref={modalRef}
        className="fi-global-search-modal"
        role="dialog"
        aria-modal="true"
        aria-label={placeholder}
      >
        <div className="fi-global-search-field">
          <Icon
            alias="panels::global-search.field"
            size="md"
            className="fi-global-search-field-icon"
          />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls={listboxId}
            aria-activedescendant={
              flat[activeIndex]
                ? `${listboxId}-option-${activeIndex}`
                : undefined
            }
            className="fi-global-search-input"
            placeholder={placeholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          {loading && <LoadingIndicator size="sm" />}
          {showKeyBindingSuffix && !loading && (
            <kbd className="fi-global-search-kbd">Esc</kbd>
          )}
        </div>
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={placeholder}
          className={`fi-global-search-results${exiting ? ' fi-global-search-exiting' : ''}`}
        >
          {loading && shownGroups.length === 0 && (
            <div className="fi-global-search-shimmer" aria-hidden="true">
              <span className="fi-demo-skeleton-bar" />
              <span className="fi-demo-skeleton-bar" />
              <span className="fi-demo-skeleton-bar" />
            </div>
          )}
          {flat.length === 0 && !loading && (
            <p className="fi-global-search-empty">{emptyMessage}</p>
          )}
          {shownGroups.map((group) => (
            <div key={group.label} className="fi-global-search-group">
              <div className="fi-global-search-group-label">{group.label}</div>
              <ul className="fi-global-search-group-results">
                {group.results.map((result) => {
                  flatCursor += 1;
                  const index = flatCursor;
                  const isActive = index === activeIndex;
                  const details = detailEntries(result);
                  const actions = (result.actions ?? []).filter((action) =>
                    resolveVisibility(action.visible),
                  );
                  const rowContent = (
                    <>
                      {result.icon && (
                        <Icon
                          name={result.icon}
                          size="md"
                          className="fi-global-search-result-icon"
                        />
                      )}
                      <span className="fi-global-search-result-main">
                        <span className="fi-global-search-result-title">
                          {result.title}
                        </span>
                        {details.length > 0 && (
                          <span className="fi-global-search-result-details">
                            {details.map(([label, value]) => (
                              <span
                                key={label}
                                className="fi-global-search-result-detail"
                              >
                                <span className="fi-global-search-result-detail-label">
                                  {label}:
                                </span>{' '}
                                {value}
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                      {actions.length > 0 && (
                        <span className="fi-global-search-result-actions">
                          {actions.map((action) =>
                            action.href ? (
                              <a
                                key={action.id ?? action.label}
                                href={action.href}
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
                                title={action.label}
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
                              </a>
                            ) : (
                              <button
                                key={action.id ?? action.label}
                                type="button"
                                className="fi-global-search-result-action"
                                aria-label={action.label}
                                title={action.label}
                                disabled={action.disabled}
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
                        </span>
                      )}
                    </>
                  );
                  return (
                    <li key={result.id}>
                      <div
                        id={`${listboxId}-option-${index}`}
                        role="option"
                        aria-selected={isActive}
                        data-flat-index={index}
                        className={`fi-global-search-result${isActive ? ' fi-active' : ''}`}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => select({ group, result })}
                      >
                        {rowContent}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className={`fi-global-search ${className}`.trim()}>
      {triggerNode}
      {modal &&
        (typeof document !== 'undefined'
          ? createPortal(modal, document.body)
          : modal)}
    </div>
  );
}
