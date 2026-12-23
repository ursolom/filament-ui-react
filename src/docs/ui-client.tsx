'use client';

/**
 * Client islands for the docs shell: Cmd+K search, sidebar active
 * state + mobile drawer, TOC scrollspy, tabs, install tabs, copy
 * buttons, and the existing theme/motion controls. Everything else
 * in the docs is server-rendered (SSG/ISR).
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
import { DOC_SECTIONS } from './sections';
import { PACKAGE_MANAGERS } from './install';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  DOC_ORDER,
  componentsInCategory,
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

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    navRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: 'center' });
  }, [pathname]);

  const link = (href: string, label: string, count?: number) => (
    <Link
      key={href}
      href={href}
      // ~200 sidebar links: default prefetch preloads every linked
      // page's CSS chunk, which the browser then warns was preloaded
      // but unused. Docs pages are SSG, so navigation stays fast.
      prefetch={false}
      onClick={onNavigate}
      aria-current={pathname === href ? 'page' : undefined}
    >
      {label}
      {count !== undefined ? (
        <span className="docs-sidebar-count">{count}</span>
      ) : null}
    </Link>
  );

  return (
    <nav ref={navRef} aria-label="Documentation">
      <div className="docs-sidebar-group">
        <p className="docs-sidebar-group-title">Getting Started</p>
        {link('/docs', 'Introduction')}
        {DOC_SECTIONS.map((s) => link(`/docs/${s.slug}`, s.title))}
      </div>
      <div className="docs-sidebar-group">
        <p className="docs-sidebar-group-title">Components</p>
        {link('/docs/components', 'All components')}
      </div>
      {CATEGORY_ORDER.map((category) => (
        <div key={category} className="docs-sidebar-group">
          <p className="docs-sidebar-group-title">
            {CATEGORY_LABELS[category]}
          </p>
          {componentsInCategory(category).map((c) =>
            link(`/docs/components/${c.slug}`, c.name),
          )}
        </div>
      ))}
      <div className="docs-sidebar-group">
        <p className="docs-sidebar-group-title">For AI agents</p>
        <a href="/llms.txt">llms.txt</a>
        <a href="/llms-full.txt">llms-full.txt</a>
        <a href="/ai/index.md">Component markdown index</a>
      </div>
      <div className="docs-sidebar-group">
        <p className="docs-sidebar-group-title">App</p>
        {link('https://filament-ui-react-demo.vercel.app/admin', 'Dashboard')}
        {link('https://filament-ui-react-demo.vercel.app/app', 'App panel')}
      </div>
    </nav>
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open ]);
  return (
    <>
      <button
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
          <div className="docs-drawer" role="dialog" aria-label="Documentation menu">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span className="docs-logo">
                <span className="docs-logo-mark" aria-hidden="true">F</span>
                filament-ui-react
              </span>
              <button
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
  haystack: string;
}

const SEARCH_ENTRIES: SearchEntry[] = DOC_ORDER.map((page) => ({
  title: page.title,
  href: page.href,
  group: page.group,
  haystack: `${page.title} ${page.group} ${page.href}`.toLowerCase(),
}));

export function DocsSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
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
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = tokens.length
      ? SEARCH_ENTRIES.filter((entry) =>
          tokens.every((token) => entry.haystack.includes(token)),
        )
      : SEARCH_ENTRIES.slice(0, 24);
    return matched.slice(0, 40);
  }, [query]);

  useEffect(() => setSelected(0), [query]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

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
                    setSelected((s) => Math.min(s + 1, results.length - 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSelected((s) => Math.max(s - 1, 0));
                  } else if (e.key === 'Enter' && results[selected]) {
                    go(results[selected].href);
                  }
                }}
                aria-label="Search documentation"
              />
              <span className="docs-kbd" aria-hidden="true"><kbd>esc</kbd></span>
            </div>
            <div className="docs-search-results" role="listbox" aria-label="Search results">
              {results.length === 0 ? (
                <p className="docs-search-empty">
                  No results for “{query}”.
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
                        role="option"
                        aria-selected={index === selected}
                        className="docs-search-result"
                        onMouseEnter={() => setSelected(index)}
                        onClick={() => go(entry.href)}
                      >
                        {entry.title}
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
  items: { id: string; label: string }[];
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
          aria-current={active === item.id ? 'true' : undefined}
        >
          {item.label}
        </a>
      ))}
    </aside>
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
    items: { name: string; slug: string }[];
  }[];
}) {
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const visible = groups
    .map((group) => ({
      ...group,
      items: normalized
        ? group.items.filter(
            (item) =>
              item.name.toLowerCase().includes(normalized) ||
              item.slug.includes(normalized) ||
              group.label.toLowerCase().includes(normalized),
          )
        : group.items,
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <input
        className="docs-filter-input"
        type="search"
        placeholder="Filter components…"
        aria-label="Filter components"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {visible.length === 0 ? (
        <p className="docs-preview-note">No components match “{query}”.</p>
      ) : (
        visible.map((group) => (
          <section key={group.category} id={group.category}>
            <h2>
              {group.label}{' '}
              <span className="docs-muted" style={{ fontSize: '0.9375rem', fontWeight: 500 }}>
                {group.items.length}
              </span>
            </h2>
            <p>{group.description}</p>
            <ul className="docs-component-list">
              {group.items.map((item) => (
                <li key={item.slug}>
                  <Link href={`/docs/components/${item.slug}`} prefetch={false}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
