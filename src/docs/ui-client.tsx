'use client';

/**
 * Client islands for the docs shell: Cmd+K search, the reorganized
 * sidebar (hierarchy, collapsible categories with subgroups,
 * filter, persisted open state) + mobile drawer, TOC scrollspy,
 * tabs, install tabs, copy buttons, the feature-matrix filter, and
 * the existing theme/motion controls. Everything else in the docs
 * is server-rendered (SSG/ISR).
 */

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { PACKAGE_MANAGERS } from './install';
import type { FeatureGroup } from './features';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  DOC_ORDER,
  NAV_SECTIONS_AFTER,
  NAV_SECTIONS_BEFORE,
  componentsInCategory,
  subgroupsInCategory,
  type NavLink,
  type NavSection,
} from './nav';

/* Existing Classic/Smooth + light/dark/system controls. Client-only:
   they read localStorage for the persisted mode. ThemeControls also
   renders MotionControls, so one component covers both toggles. */
const ThemeControls = dynamic(
  () =>
    import('../layout/ThemeControls').then((m) => ({
      default: m.ThemeControls,
    })),
  { ssr: false, loading: () => <span style={{ width: '11rem' }} /> },
);

export function DocsControls() {
  return (
    <div className="docs-controls" role="group" aria-label="Theme and motion">
      <ThemeControls collapsed />
    </div>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="docs-copy-button"
      aria-label="Copy code"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

/** Copy this component's machine-readable markdown for an AI agent. */
export function CopyForAiButton({ slug }: { slug: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  return (
    <button
      type="button"
      className="docs-badge docs-badge-button"
      onClick={async () => {
        try {
          const response = await fetch(`/ai/${slug}.md`);
          if (!response.ok) throw new Error(String(response.status));
          await navigator.clipboard.writeText(await response.text());
          setState('copied');
        } catch {
          setState('failed');
        }
        window.setTimeout(() => setState('idle'), 2000);
      }}
    >
      {state === 'copied'
        ? 'Copied for AI'
        : state === 'failed'
          ? 'Copy failed'
          : 'Copy for AI'}
    </button>
  );
}

export function DocsTabs({
  labels,
  children,
  ariaLabel,
}: {
  labels: string[];
  children: ReactNode[];
  ariaLabel: string;
}) {
  const [active, setActive] = useState(0);
  return (
    <div className="docs-tabs">
      <div className="docs-tablist" role="tablist" aria-label={ariaLabel}>
        {labels.map((label, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={active === index}
            className="docs-tab"
            onClick={() => setActive(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{children[active]}</div>
    </div>
  );
}


/** Installation tabs; `code` renders a highlighted block server-side. */
export function InstallTabs({
  packageName = 'filament-ui-react',
  blocks,
}: {
  packageName?: string;
  /** Pre-rendered code blocks, one per package manager, in tab order. */
  blocks: ReactNode[];
}) {
  void packageName;
  return (
    <DocsTabs
      labels={PACKAGE_MANAGERS.map((m) => m.id)}
      ariaLabel="Package manager"
    >
      {blocks}
    </DocsTabs>
  );
}


/* ---------------- Sidebar ---------------- */

const NAV_OPEN_KEY = 'docs-nav-open-categories';

function activeCategory(pathname: string): string | null {
  const match = pathname.match(/^\/docs\/components\/([a-z0-9-]+)$/);
  if (!match) return null;
  for (const category of CATEGORY_ORDER) {
    if (componentsInCategory(category).some((c) => c.slug === match[1])) {
      return category;
    }
  }
  return null;
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className="docs-nav-chevron"
      data-open={open || undefined}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      aria-hidden="true"
    >
      <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Reorganized documentation navigation:
 * Getting started → Components (collapsible categories, each split
 * into named subgroups) → Backend & data → Concepts → Resources.
 * A filter narrows the whole tree; open categories persist; the
 * active page's category opens automatically and scrolls into view
 * inside the sidebar only (never the page).
 */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState('');
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    () => new Set(),
  );
  const [hydrated, setHydrated] = useState(false);

  // Restore persisted open categories, always including the active one.
  useEffect(() => {
    let stored: string[] = [];
    try {
      stored = JSON.parse(
        window.localStorage.getItem(NAV_OPEN_KEY) ?? '[]',
      ) as string[];
    } catch {
      stored = [];
    }
    const active = activeCategory(pathname);
    setOpenCategories(
      new Set([...stored, ...(active ? [active] : [])]),
    );
    setHydrated(true);
    // Only on mount: later navigations add the active category below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const active = activeCategory(pathname);
    if (active) {
      setOpenCategories((prev) =>
        prev.has(active) ? prev : new Set([...prev, active]),
      );
    }
  }, [pathname]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        NAV_OPEN_KEY,
        JSON.stringify([...openCategories]),
      );
    } catch {
      // Private mode etc.: navigation still works without persistence.
    }
  }, [openCategories, hydrated]);

  // Keep the active link visible inside the sidebar scroll container.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    const scroller = nav?.closest<HTMLElement>('.docs-sidebar, .docs-drawer');
    if (!active || !scroller) return;
    const top = active.offsetTop;
    const bottom = top + active.clientHeight;
    const viewTop = scroller.scrollTop;
    const viewBottom = viewTop + scroller.clientHeight;
    if (top < viewTop + 72 || bottom > viewBottom - 24) {
      scroller.scrollTop = Math.max(
        0,
        top - scroller.clientHeight / 2 + active.clientHeight / 2,
      );
    }
  }, [pathname, openCategories]);

  const query = filter.trim().toLowerCase();
  const matches = (text: string) =>
    !query || text.toLowerCase().includes(query);

  const toggleCategory = (category: string) =>
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });

  const navLink = (link: NavLink, className?: string) => {
    if (!matches(`${link.title} ${link.href}`)) return null;
    if (link.external) {
      return (
        <a
          key={link.href}
          href={link.href}
          className={className}
          onClick={onNavigate}
        >
          <span className="docs-nav-link-label">{link.title}</span>
          <span className="docs-nav-external" aria-hidden="true">
            ↗
          </span>
        </a>
      );
    }
    return (
      <Link
        key={link.href}
        href={link.href}
        // ~200 sidebar links: default prefetch preloads every linked
        // page's CSS chunk. Docs pages are SSG, so navigation stays
        // fast without it.
        prefetch={false}
        onClick={onNavigate}
        className={className}
        aria-current={pathname === link.href ? 'page' : undefined}
      >
        <span className="docs-nav-link-label">{link.title}</span>
      </Link>
    );
  };

  const renderSection = (section: NavSection) => {
    const links = section.links
      .map((link) => navLink(link))
      .filter(Boolean);
    if (!links.length) return null;
    return (
      <div key={section.id} className="docs-sidebar-group">
        <p className="docs-sidebar-group-title">{section.label}</p>
        <div className="docs-nav-links">{links}</div>
      </div>
    );
  };

  const allOpen = CATEGORY_ORDER.every((c) => openCategories.has(c));
  const visibleCategories = CATEGORY_ORDER.map((category) => {
    const subgroups = subgroupsInCategory(category)
      .map((group) => ({
        label: group.label,
        items: group.items.filter((item) =>
          matches(
            `${item.name} ${item.slug} ${CATEGORY_LABELS[category]} ${group.label}`,
          ),
        ),
      }))
      .filter((group) => group.items.length > 0);
    return { category, subgroups };
  }).filter(({ subgroups }) => subgroups.length > 0);

  const matchCount = query
    ? visibleCategories.reduce(
        (sum, { subgroups }) =>
          sum + subgroups.reduce((s, g) => s + g.items.length, 0),
        0,
      )
    : null;

  return (
    <nav ref={navRef} aria-label="Documentation" className="docs-nav">
      <div className="docs-nav-filter">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter navigation…"
          aria-label="Filter navigation"
        />
        {filter ? (
          <button
            type="button"
            className="docs-nav-filter-clear"
            aria-label="Clear navigation filter"
            onClick={() => setFilter('')}
          >
            ×
          </button>
        ) : null}
      </div>
      {matchCount !== null ? (
        <p className="docs-nav-filter-count" role="status">
          {matchCount} component{matchCount === 1 ? '' : 's'} match
        </p>
      ) : null}

      {NAV_SECTIONS_BEFORE.map(renderSection)}

      <div className="docs-sidebar-group docs-nav-components">
        <div className="docs-sidebar-group-head">
          <p className="docs-sidebar-group-title">Components</p>
          {!query ? (
            <button
              type="button"
              className="docs-nav-expand-all"
              onClick={() =>
                setOpenCategories(
                  allOpen ? new Set() : new Set(CATEGORY_ORDER),
                )
              }
            >
              {allOpen ? 'Collapse all' : 'Expand all'}
            </button>
          ) : null}
        </div>
        <div className="docs-nav-links">
          {navLink({ title: 'All components', href: '/docs/components' })}
        </div>
        {visibleCategories.map(({ category, subgroups }) => {
          const open = Boolean(query) || openCategories.has(category);
          const isActiveCategory = activeCategory(pathname) === category;
          const count = componentsInCategory(category).length;
          return (
            <div
              key={category}
              className="docs-nav-category"
              data-active={isActiveCategory || undefined}
            >
              <button
                type="button"
                className="docs-nav-category-button"
                aria-expanded={open}
                onClick={() => toggleCategory(category)}
              >
                <Chevron open={open} />
                <span className="docs-nav-category-label">
                  {CATEGORY_LABELS[category]}
                </span>
                <span className="docs-sidebar-count">{count}</span>
              </button>
              {open ? (
                <div className="docs-nav-category-panel">
                  {subgroups.map((group) => (
                    <div key={group.label} className="docs-nav-subgroup">
                      <p className="docs-nav-subgroup-title">{group.label}</p>
                      <div className="docs-nav-links docs-nav-links-nested">
                        {group.items.map((item) =>
                          navLink({
                            title: item.name,
                            href: `/docs/components/${item.slug}`,
                          }),
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
        {query && visibleCategories.length === 0 ? (
          <p className="docs-nav-empty">
            No components match “{filter}”.
          </p>
        ) : null}
      </div>

      {NAV_SECTIONS_AFTER.map(renderSection)}
    </nav>
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      openButtonRef.current?.focus();
    };
  }, [open ]);

  return (
    <>
      <button
        ref={openButtonRef}
        type="button"
        className="docs-icon-button docs-mobile-menu-button"
        aria-label="Open documentation menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
        </svg>
      </button>
      {open ? (
        <>
          <div
            className="docs-drawer-backdrop"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            className="docs-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Documentation menu"
          >
            <div className="docs-drawer-head">
              <span className="docs-logo">
                <span className="docs-logo-mark" aria-hidden="true">F</span>
                filament-ui-react
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                className="docs-icon-button"
                aria-label="Close documentation menu"
                onClick={() => setOpen(false)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="docs-sidebar">
              <SidebarNav onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}

/* ---------------- Search (Cmd+K) ---------------- */

interface SearchEntry {
  title: string;
  href: string;
  group: string;
  kind: 'Guide' | 'Component' | 'Index';
  haystack: string;
  order: number;
}

const SEARCH_ENTRIES: SearchEntry[] = DOC_ORDER.map((page, order) => {
  const slug = page.href.split('/').pop() ?? '';
  const isComponent = page.href.startsWith('/docs/components/');
  return {
    title: page.title,
    href: page.href,
    group: page.group,
    kind: isComponent
      ? 'Component'
      : page.href === '/docs/components'
        ? 'Index'
        : 'Guide',
    haystack:
      `${page.title} ${page.group} ${slug.replace(/-/g, ' ')} ${slug}`.toLowerCase(),
    order,
  };
});

/** Rank: exact title, title prefix, word prefix, substring, group/slug. */
function searchScore(entry: SearchEntry, query: string): number {
  const title = entry.title.toLowerCase();
  if (title === query) return 0;
  if (title.startsWith(query)) return 1;
  if (title.split(/\s+/).some((word) => word.startsWith(query))) return 2;
  if (title.includes(query)) return 3;
  return 4;
}

function HighlightedTitle({ title, query }: { title: string; query: string }) {
  const index = query ? title.toLowerCase().indexOf(query) : -1;
  if (index === -1) return <>{title}</>;
  return (
    <>
      {title.slice(0, index)}
      <mark className="docs-search-mark">
        {title.slice(index, index + query.length)}
      </mark>
      {title.slice(index + query.length)}
    </>
  );
}

export function DocsSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open ]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const tokens = normalized.split(/\s+/).filter(Boolean);
    if (!tokens.length) return SEARCH_ENTRIES.slice(0, 24);
    return SEARCH_ENTRIES.filter((entry) =>
      tokens.every((token) => entry.haystack.includes(token)),
    )
      .sort(
        (a, b) =>
          searchScore(a, normalized) - searchScore(b, normalized) ||
          a.order - b.order,
      )
      .slice(0, 40);
  }, [query]);

  useEffect(() => setSelected(0), [query]);

  useEffect(() => {
    resultsRef.current
      ?.querySelector(`[data-search-index="${selected}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const normalized = query.trim().toLowerCase();
  let lastGroup = '';

  return (
    <>
      <button
        type="button"
        className="docs-search-button"
        onClick={() => setOpen(true)}
        aria-label="Search docs…"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <span className="docs-search-label">Search docs…</span>
        <span className="docs-kbd" aria-hidden="true">
          <kbd>⌘</kbd>
          <kbd>K</kbd>
        </span>
      </button>
      {open ? (
        <div
          className="docs-search-backdrop"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            className="docs-search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search documentation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="docs-search-input-row">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                className="docs-search-input"
                placeholder="Search components and guides…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setOpen(false);
                  else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setSelected((s) =>
                      results.length ? (s + 1) % results.length : 0,
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSelected((s) =>
                      results.length
                        ? (s - 1 + results.length) % results.length
                        : 0,
                    );
                  } else if (e.key === 'Enter' && results[selected]) {
                    go(results[selected].href);
                  }
                }}
                aria-label="Search documentation"
                aria-activedescendant={
                  results[selected]
                    ? `docs-search-option-${selected}`
                    : undefined
                }
              />
              <span className="docs-kbd" aria-hidden="true"><kbd>esc</kbd></span>
            </div>
            <div
              ref={resultsRef}
              className="docs-search-results"
              role="listbox"
              aria-label="Search results"
            >
              {results.length === 0 ? (
                <p className="docs-search-empty">
                  No results for “{query}”. Try a component name like
                  “FileUpload” or a guide like “backend”.
                </p>
              ) : (
                results.map((entry, index) => {
                  const showGroup = entry.group !== lastGroup;
                  lastGroup = entry.group;
                  return (
                    <div key={entry.href}>
                      {showGroup ? (
                        <p className="docs-search-group">{entry.group}</p>
                      ) : null}
                      <button
                        type="button"
                        id={`docs-search-option-${index}`}
                        data-search-index={index}
                        role="option"
                        aria-selected={index === selected}
                        className="docs-search-result"
                        onMouseEnter={() => setSelected(index)}
                        onClick={() => go(entry.href)}
                      >
                        <span className="docs-search-result-title">
                          <HighlightedTitle
                            title={entry.title}
                            query={normalized}
                          />
                        </span>
                        <span className="docs-search-result-kind">
                          {entry.kind}
                        </span>
                        <span className="docs-search-result-group">
                          {entry.group}
                        </span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
            <div className="docs-search-footer">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>esc close</span>
              <span className="docs-search-footer-count">
                {results.length} result{results.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/* ---------------- Table of contents ---------------- */

export function DocsToc({
  items,
}: {
  items: { id: string; label: string; level?: 2 | 3 }[];
}) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!headings.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-80px 0px -70% 0px' },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [items]);

  if (!items.length) return null;
  return (
    <aside className="docs-toc" aria-label="On this page">
      <p className="docs-toc-title">On this page</p>
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          data-level={item.level ?? 2}
          aria-current={active === item.id ? 'true' : undefined}
        >
          {item.label}
        </a>
      ))}
    </aside>
  );
}

/* ---------------- Feature matrix ---------------- */

const MATRIX_FILTERS = [
  { id: 'all', label: 'All features' },
  { id: 'variant', label: 'Variants' },
  { id: 'toggle', label: 'Toggles' },
  { id: 'callback', label: 'Callbacks' },
  { id: 'required', label: 'Required' },
  { id: 'examples', label: 'In examples' },
] as const;

/**
 * Searchable, filterable feature matrix: every prop grouped by
 * feature area, with variant values, type, default and whether the
 * page's live examples exercise it. Groups collapse individually.
 */
export function FeatureMatrix({ groups }: { groups: FeatureGroup[] }) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<(typeof MATRIX_FILTERS)[number]['id']>('all');
  const [closed, setClosed] = useState<Set<string>>(new Set());

  const normalized = query.trim().toLowerCase();
  const visible = groups
    .map((group) => ({
      ...group,
      rows: group.rows.filter((row) => {
        if (kind === 'required' && !row.required) return false;
        if (kind === 'examples' && !row.inExamples) return false;
        if (
          kind !== 'all' &&
          kind !== 'required' &&
          kind !== 'examples' &&
          row.kind !== kind
        ) {
          return false;
        }
        if (!normalized) return true;
        return `${row.name} ${row.type} ${row.variants.join(' ')} ${group.label}`
          .toLowerCase()
          .includes(normalized);
      }),
    }))
    .filter((group) => group.rows.length > 0);

  const totalVisible = visible.reduce((sum, g) => sum + g.rows.length, 0);
  const filtering = Boolean(normalized) || kind !== 'all';

  return (
    <div className="docs-matrix">
      <div className="docs-matrix-toolbar">
        <input
          type="search"
          className="docs-matrix-search"
          placeholder="Filter features…"
          aria-label="Filter features"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="docs-matrix-filters" role="group" aria-label="Feature kind">
          {MATRIX_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className="docs-matrix-filter"
              aria-pressed={kind === filter.id}
              onClick={() => setKind(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
      {filtering ? (
        <p className="docs-matrix-count" role="status">
          {totalVisible} feature{totalVisible === 1 ? '' : 's'} match
        </p>
      ) : null}
      {visible.length === 0 ? (
        <p className="docs-preview-note">
          No features match “{query}”.
        </p>
      ) : (
        visible.map((group) => {
          const open = filtering || !closed.has(group.id);
          return (
            <section key={group.id} className="docs-matrix-group">
              <button
                type="button"
                className="docs-matrix-group-head"
                aria-expanded={open}
                onClick={() =>
                  setClosed((prev) => {
                    const next = new Set(prev);
                    if (next.has(group.id)) next.delete(group.id);
                    else next.add(group.id);
                    return next;
                  })
                }
              >
                <Chevron open={open} />
                <span className="docs-matrix-group-label">{group.label}</span>
                <span className="docs-sidebar-count">{group.rows.length}</span>
              </button>
              {open ? (
                <>
                  <p className="docs-matrix-group-description">
                    {group.description}
                  </p>
                  <div className="docs-table-wrap">
                    <table className="docs-table docs-matrix-table">
                      <thead>
                        <tr>
                          <th>Feature</th>
                          <th>Variants / type</th>
                          <th>Default</th>
                          <th>Examples</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.rows.map((row) => (
                          <tr key={row.name}>
                            <td className="docs-prop-name">
                              <code>{row.name}</code>
                              {row.required ? (
                                <span className="docs-required" title="Required">
                                  *
                                </span>
                              ) : null}
                              <span className="docs-matrix-kind">
                                {row.kind}
                              </span>
                            </td>
                            <td>
                              {row.variants.length ? (
                                <span className="docs-matrix-variants">
                                  {row.variants.map((variant) => (
                                    <code key={variant}>{variant}</code>
                                  ))}
                                </span>
                              ) : (
                                <code>{row.type}</code>
                              )}
                            </td>
                            <td>
                              {row.default !== undefined ? (
                                <code>{row.default}</code>
                              ) : (
                                <span className="docs-muted">—</span>
                              )}
                            </td>
                            <td>
                              {row.inExamples ? (
                                <span
                                  className="docs-matrix-in-examples"
                                  title="Exercised in a live example on this page"
                                >
                                  ✓
                                </span>
                              ) : (
                                <span className="docs-muted">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : null}
            </section>
          );
        })
      )}
    </div>
  );
}

/* ---------------- Components index filter ---------------- */

export function ComponentsFilter({
  groups,
}: {
  groups: {
    category: string;
    label: string;
    description: string;
    subgroups: {
      label: string;
      items: { name: string; slug: string }[];
    }[];
  }[];
}) {
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const visible = groups
    .map((group) => ({
      ...group,
      subgroups: group.subgroups
        .map((subgroup) => ({
          ...subgroup,
          items: normalized
            ? subgroup.items.filter(
                (item) =>
                  item.name.toLowerCase().includes(normalized) ||
                  item.slug.includes(normalized) ||
                  group.label.toLowerCase().includes(normalized) ||
                  subgroup.label.toLowerCase().includes(normalized),
              )
            : subgroup.items,
        }))
        .filter((subgroup) => subgroup.items.length > 0),
    }))
    .filter((group) => group.subgroups.length > 0);

  const matchCount = visible.reduce(
    (sum, group) =>
      sum +
      group.subgroups.reduce((s, subgroup) => s + subgroup.items.length, 0),
    0,
  );

  return (
    <>
      <div className="docs-filter-row">
        <input
          className="docs-filter-input"
          type="search"
          placeholder="Filter components…"
          aria-label="Filter components"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query ? (
          <span className="docs-filter-count" role="status">
            {matchCount} match{matchCount === 1 ? '' : 'es'}
          </span>
        ) : null}
      </div>
      {visible.length === 0 ? (
        <p className="docs-preview-note">No components match “{query}”.</p>
      ) : (
        visible.map((group) => (
          <section key={group.category} id={group.category}>
            <h2>
              {group.label}{' '}
              <span className="docs-muted" style={{ fontSize: '0.9375rem', fontWeight: 500 }}>
                {group.subgroups.reduce((s, sub) => s + sub.items.length, 0)}
              </span>
            </h2>
            <p>{group.description}</p>
            {group.subgroups.map((subgroup) => (
              <div key={subgroup.label} className="docs-index-subgroup">
                <h3 className="docs-index-subgroup-title">{subgroup.label}</h3>
                <ul className="docs-component-list">
                  {subgroup.items.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/docs/components/${item.slug}`}
                        prefetch={false}
                      >
                        <span>{item.name}</span>
                        <code className="docs-component-slug">{item.slug}</code>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))
      )}
    </>
  );
}
