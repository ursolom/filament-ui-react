/**
 * Tabs (+ Tab definition) — SCHEMA-007-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Tabs.php (1036 lines)
 * - packages/schemas/src/Components/Tabs/Tab.php (251 lines)
 * - packages/schemas/resources/css/components/tabs.css (77 lines)
 * - packages/schemas/resources/js/components/tabs.js (884 lines)
 * - packages/support/resources/css/components/tabs.css (70 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes primitive .fi-tabs strip (PRIM-027-001) + .fi-sc-tabs container & panels.
 * - Contained: rounded-xl bg-white shadow-xs ring-1 ring-gray-950/5 dark:bg-gray-900 dark:ring-white/10,
 *   active panel p-6 (no top margin).
 * - Uncontained active panel mt-6; inactive hidden; focus ring-2 ring-primary-600/500.
 * - Vertical: flex-row; active panel ms-6 mt-0 flex-1; uncontained strip self-start.
 * - Overflow button (z-32) + fixed dropdown panel (z-31) driven by --tab-overflow-* vars.
 * - Supports lazy/deferred badgeLoading (LoadingIndicator sm).
 *
 * INFERRED / TODO-VERIFY:
 * - Arrow-key roving navigation (ArrowLeft/Right reversed in RTL, ArrowUp/Down in vertical, Home/End).
 * - Exact validation-error tab surfacing behavior (UNVERIFIED per §13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Badge } from '../primitives/Badge';
import type { FilamentColor } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import { LoadingIndicator } from '../primitives/LoadingIndicator';
import { resolveGridProps } from './gridUtils';
import {
  MaybeSchemaCol,
  resolveDisabled,
  resolveVisibility,
  SchemaContext,
  SchemaStateProvider,
  useSchema,
} from './schema';
import type {
  ColumnsConfig,
  SchemaComponentBaseProps,
  SchemaVisibilityProp,
} from './types';

export interface SchemaTabDefinition {
  id: string;
  label: ReactNode;
  icon?: IconName;
  iconPosition?: 'before' | 'after';
  badge?: ReactNode;
  badgeColor?: FilamentColor;
  badgeIcon?: IconName;
  badgeLoading?: boolean;
  hidden?: SchemaVisibilityProp;
  visible?: SchemaVisibilityProp;
  disabled?: boolean;
  columns?: ColumnsConfig;
  gap?: boolean;
  dense?: boolean;
  content: ReactNode;
}

export interface SchemaTabsProps extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Tab definitions (Tab sub-component data contract) */
  tabs: SchemaTabDefinition[];
  /** Controlled active tab ID */
  activeTab?: string;
  /** Uncontrolled initial active tab ID */
  defaultActiveTab?: string;
  /** Called when active tab changes */
  onActiveTabChange?: (tabId: string) => void;
  /** Contained card chrome around strip + panel (default true) */
  contained?: boolean;
  /** Vertical tab strip beside panel (default false) */
  vertical?: boolean;
  /** Horizontal scroll strip instead of overflow dropdown (default false) */
  scrollable?: boolean;
  /** Render tab panels (default true) */
  tabPanels?: boolean;
  /** Accessible label for tablist */
  label?: string;
  /** Persist active tab in URL query string */
  persistInQueryString?: boolean;
  /** Query string parameter name (default 'tab') */
  queryStringKey?: string;
  /** Optional start/end render slots on tab strip */
  startSlot?: ReactNode;
  endSlot?: ReactNode;
  /** Default columns inherited by tab panels */
  columns?: ColumnsConfig;
}

type OverflowVars = CSSProperties & {
  '--tab-overflow-top'?: string;
  '--tab-overflow-start'?: string;
  '--tab-overflow-width'?: string;
};

function readQueryTab(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch {
    return null;
  }
}

function TabsInner({
  id,
  className = '',
  tabs,
  activeTab: controlledActiveTab,
  defaultActiveTab,
  onActiveTabChange,
  contained = true,
  vertical = false,
  scrollable = false,
  tabPanels = true,
  label,
  persistInQueryString = false,
  queryStringKey = 'tab',
  startSlot,
  endSlot,
  columns,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  disabled,
  disabledOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
}: SchemaTabsProps) {
  const parent = useSchema();
  const baseId = useId();
  const stripWrapRef = useRef<HTMLDivElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const overflowBtnRef = useRef<HTMLButtonElement>(null);
  const overflowPanelRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities: parent.utilities,
  });

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: parent.disabled,
    utilities: parent.utilities,
  });

  const visibleTabs = useMemo(
    () =>
      tabs.filter((tab) =>
        resolveVisibility({
          hidden: tab.hidden,
          visible: tab.visible,
          utilities: parent.utilities,
        })
      ),
    [tabs, parent.utilities]
  );

  const [uncontrolledTab, setUncontrolledTab] = useState<string>(() => {
    if (persistInQueryString) {
      const fromUrl = readQueryTab(queryStringKey);
      if (fromUrl && tabs.some((t) => t.id === fromUrl)) {
        return fromUrl;
      }
    }
    return defaultActiveTab ?? tabs[0]?.id ?? '';
  });

  const rawActiveTab = controlledActiveTab ?? uncontrolledTab;
  const activeId = visibleTabs.some((t) => t.id === rawActiveTab)
    ? rawActiveTab
    : visibleTabs[0]?.id ?? '';

  const [overflowIds, setOverflowIds] = useState<string[]>([]);
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const prevTabIndexRef = useRef<number | null>(null);

  // Smooth mode: tab content slides in from the direction of
  // travel (higher index = from inline-end, lower = inline-start;
  // RTL mirrored). WAAPI only — panels never remount, form state
  // inside tabs is preserved. Classic: no-op.
  useEffect(() => {
    const index = visibleTabs.findIndex((tab) => tab.id === activeId);
    const prev = prevTabIndexRef.current;
    prevTabIndexRef.current = index;
    if (prev === null || prev === index || index < 0) return;
    if (
      document.documentElement.dataset.motion !== 'smooth' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const panel = panelRefs.current[activeId];
    if (!panel || typeof panel.animate !== 'function') return;
    const rtl = document.documentElement.dir === 'rtl';
    const forward = index > prev;
    const x = (forward ? 28 : -28) * (rtl ? -1 : 1);
    panel.animate(
      [
        { opacity: 0, transform: `translateX(${x}px)` },
        { opacity: 1, transform: 'translateX(0)' },
      ],
      { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }, [activeId, visibleTabs]);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [overflowVars, setOverflowVars] = useState<OverflowVars>({});

  const selectTab = useCallback(
    (tabId: string) => {
      if (isDisabled) return;
      const target = visibleTabs.find((t) => t.id === tabId);
      if (!target || target.disabled) return;

      if (controlledActiveTab === undefined) {
        setUncontrolledTab(tabId);
      }
      onActiveTabChange?.(tabId);

      if (persistInQueryString && typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set(queryStringKey, tabId);
          window.history.replaceState(null, '', url.toString());
        } catch {
          // Ignore URL update errors in sandboxed frames
        }
      }
    },
    [isDisabled, visibleTabs, controlledActiveTab, onActiveTabChange, persistInQueryString, queryStringKey]
  );

  // Measure horizontal tab overflow when !vertical && !scrollable
  const measureOverflow = useCallback(() => {
    if (vertical || scrollable || !stripWrapRef.current || !tabListRef.current) {
      setOverflowIds([]);
      return;
    }

    const containerWidth = stripWrapRef.current.clientWidth;
    if (containerWidth <= 0) {
      return;
    }

    const triggerReserve = 72; // space reserved for overflow button when needed
    const gap = 8; // gap-x-2
    const items = visibleTabs.map((t) => ({
      id: t.id,
      width: tabRefs.current[t.id]?.scrollWidth ?? 0,
    }));

    const totalWidth = items.reduce((sum, item, idx) => sum + item.width + (idx > 0 ? gap : 0), 0);
    if (totalWidth <= containerWidth) {
      setOverflowIds([]);
      setOverflowOpen(false);
      return;
    }

    const budget = Math.max(0, containerWidth - triggerReserve);
    let used = 0;
    const nextOverflow: string[] = [];

    for (let i = 0; i < items.length; i++) {
      const needed = items[i].width + (i > 0 ? gap : 0);
      if (used + needed <= budget || i === 0) {
        used += needed;
      } else {
        nextOverflow.push(items[i].id);
      }
    }

    setOverflowIds(nextOverflow);
  }, [vertical, scrollable, visibleTabs]);

  useEffect(() => {
    if (vertical || scrollable) {
      setOverflowIds([]);
      return;
    }
    const raf = window.requestAnimationFrame(measureOverflow);
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measureOverflow())
        : null;
    if (ro && stripWrapRef.current) {
      ro.observe(stripWrapRef.current);
    }
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [vertical, scrollable, measureOverflow, visibleTabs.length]);

  // Position fixed overflow dropdown using --tab-overflow-* custom properties
  useEffect(() => {
    if (!overflowOpen || !overflowBtnRef.current) return;

    const updatePos = () => {
      if (!overflowBtnRef.current) return;
      const rect = overflowBtnRef.current.getBoundingClientRect();
      const isRtl =
        document.documentElement.getAttribute('dir') === 'rtl' ||
        getComputedStyle(overflowBtnRef.current).direction === 'rtl';

      const startPos = isRtl
        ? Math.max(8, window.innerWidth - rect.right)
        : Math.max(8, rect.left);

      setOverflowVars({
        '--tab-overflow-top': `${Math.round(rect.bottom + 4)}px`,
        '--tab-overflow-start': `${Math.round(startPos)}px`,
        '--tab-overflow-width': '12rem',
      });
    };

    updatePos();
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !overflowBtnRef.current?.contains(target) &&
        !overflowPanelRef.current?.contains(target)
      ) {
        setOverflowOpen(false);
      }
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOverflowOpen(false);
        overflowBtnRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);

    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
    };
  }, [overflowOpen]);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    // INFERRED / TODO-VERIFY exact keyboard handling against tabs.js
    const isRtl =
      typeof document !== 'undefined' &&
      (document.documentElement.getAttribute('dir') === 'rtl' ||
        getComputedStyle(e.currentTarget).direction === 'rtl');

    const prevKey = vertical ? 'ArrowUp' : isRtl ? 'ArrowRight' : 'ArrowLeft';
    const nextKey = vertical ? 'ArrowDown' : isRtl ? 'ArrowLeft' : 'ArrowRight';

    let targetIndex = -1;
    if (e.key === nextKey) {
      targetIndex = (currentIndex + 1) % visibleTabs.length;
    } else if (e.key === prevKey) {
      targetIndex = (currentIndex - 1 + visibleTabs.length) % visibleTabs.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = visibleTabs.length - 1;
    }

    if (targetIndex >= 0) {
      e.preventDefault();
      const targetTab = visibleTabs[targetIndex];
      if (targetTab && !targetTab.disabled) {
        selectTab(targetTab.id);
        tabRefs.current[targetTab.id]?.focus();
      }
    }
  };

  if (!isVisible || visibleTabs.length === 0) {
    return null;
  }

  const overflowSet = new Set(overflowIds);
  const overflowTabs = visibleTabs.filter((t) => overflowSet.has(t.id));

  const rootClasses = [
    'fi-sc-tabs',
    contained ? 'fi-contained' : '',
    vertical ? 'fi-vertical' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const stripClasses = [
    'fi-tabs',
    contained ? 'fi-contained' : '',
    vertical ? 'fi-vertical' : '',
    scrollable ? 'fi-sc-tabs-scrollable' : '',
    isDisabled ? 'fi-sc-tabs-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const renderBadge = (tab: SchemaTabDefinition, active: boolean) => {
    if (tab.badgeLoading) {
      return <LoadingIndicator size="sm" />;
    }
    if (tab.badge === null || tab.badge === undefined || tab.badge === false) {
      return null;
    }
    if (typeof tab.badge === 'string' || typeof tab.badge === 'number') {
      return (
        <Badge
          color={tab.badgeColor ?? (active ? 'primary' : 'gray')}
          size="sm"
          icon={tab.badgeIcon}
        >
          {tab.badge}
        </Badge>
      );
    }
    return tab.badge;
  };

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
      <div id={id} className={rootClasses}>
        <div
          ref={stripWrapRef}
          className={`fi-sc-tabs-strip-wrap ${vertical ? 'shrink-0' : 'w-full'}`.trim()}
        >
          <div className={`${stripClasses} ${vertical ? '' : 'w-full'}`.trim()}>
            {startSlot}
            <div
              ref={tabListRef}
              role="tablist"
              aria-label={label}
              aria-orientation={vertical ? 'vertical' : 'horizontal'}
              className="fi-sc-tabs-tablist"
            >
              {visibleTabs.map((tab, idx) => {
                const active = tab.id === activeId;
                const isOverflowed = overflowSet.has(tab.id);
                const tabId = `${baseId}-tab-${tab.id}`;
                const panelId = `${baseId}-panel-${tab.id}`;
                const tabDisabled = isDisabled || Boolean(tab.disabled);
                const iconNode = tab.icon ? <Icon name={tab.icon} size="md" /> : null;

                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={tabId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={tabPanels ? panelId : undefined}
                    aria-disabled={tabDisabled || undefined}
                    tabIndex={active ? 0 : -1}
                    disabled={tabDisabled}
                    onClick={() => selectTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={[
                      'fi-tabs-item',
                      active ? 'fi-active' : '',
                      isOverflowed ? 'fi-hidden' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {(tab.iconPosition ?? 'before') === 'before' && iconNode}
                    <span className="fi-tabs-item-label">{tab.label}</span>
                    {tab.iconPosition === 'after' && iconNode}
                    {renderBadge(tab, active)}
                  </button>
                );
              })}
            </div>

            {overflowTabs.length > 0 && (
              <button
                ref={overflowBtnRef}
                type="button"
                className="fi-sc-tabs-overflow-btn ms-auto"
                aria-haspopup="menu"
                aria-expanded={overflowOpen}
                onClick={() => setOverflowOpen((open) => !open)}
              >
                <span>More ({overflowTabs.length})</span>
                <Icon name="chevron-down" size="sm" />
              </button>
            )}
            {endSlot}
          </div>

          {overflowOpen && overflowTabs.length > 0 && (
            <div
              ref={overflowPanelRef}
              role="menu"
              className="fi-sc-tabs-overflow-panel"
              style={overflowVars}
            >
              {overflowTabs.map((tab) => {
                const active = tab.id === activeId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="menuitem"
                    disabled={isDisabled || Boolean(tab.disabled)}
                    className={`fi-sc-tabs-overflow-item ${active ? 'fi-active' : ''}`.trim()}
                    onClick={() => {
                      selectTab(tab.id);
                      setOverflowOpen(false);
                    }}
                  >
                    <span className="flex items-center gap-x-2 truncate">
                      {tab.icon && <Icon name={tab.icon} size="sm" />}
                      <span className="truncate">{tab.label}</span>
                    </span>
                    {renderBadge(tab, active)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {tabPanels &&
          visibleTabs.map((tab) => {
            const active = tab.id === activeId;
            const tabId = `${baseId}-tab-${tab.id}`;
            const panelId = `${baseId}-panel-${tab.id}`;
            const panelColumns = tab.columns ?? columns;
            const gridConfig = resolveGridProps(panelColumns, 1);
            const panelGap = tab.gap ?? parent.gap;
            const panelDense = tab.dense ?? parent.dense;

            return (
              <div
                key={tab.id}
                ref={(el) => {
                  panelRefs.current[tab.id] = el;
                }}
                id={panelId}
                role="tabpanel"
                aria-labelledby={tabId}
                tabIndex={active ? 0 : -1}
                className={`fi-sc-tabs-tab ${active ? 'fi-active' : ''}`.trim()}
              >
                <SchemaContext.Provider
                  value={{
                    ...parent,
                    disabled: isDisabled || Boolean(tab.disabled),
                    columns: panelColumns ?? parent.columns,
                    gap: panelGap,
                    dense: panelDense,
                  }}
                >
                  <div className="fi-grid-ctn">
                    <div
                      className={[
                        'fi-sc',
                        'fi-grid',
                        panelGap ? 'fi-sc-has-gap' : '',
                        panelDense ? 'fi-sc-dense' : '',
                        gridConfig.className,
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={gridConfig.style}
                    >
                      {tab.content}
                    </div>
                  </div>
                </SchemaContext.Provider>
              </div>
            );
          })}
      </div>
    </MaybeSchemaCol>
  );
}

/** Tabs with fallback schema state so panel fields bind by name. */
export function Tabs(props: SchemaTabsProps) {
  return (
    <SchemaStateProvider>
      <TabsInner {...props} />
    </SchemaStateProvider>
  );
}
