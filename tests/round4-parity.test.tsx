/**
 * Round-4 parity: login card 514/p48 cascade, logo color/glyph,
 * H1 30, sidebar text, search inset, dashboard skeleton bars,
 * filters icon+badge right.
 */
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DashboardLoading } from '../src/demo/panels/admin/widgets/DashboardLoading';

const read = (path: string) => readFileSync(path, 'utf8');

describe('round-4 parity', () => {
  it('login card: inner pinned to 514 and padding media query wins cascade', () => {
    const css = read('src/components/panels/panels.css');
    // Explicit width, no flex shrink (root cause of the 297px card).
    expect(css).toContain('inline-size: min(32.125rem, calc(100vw - 2rem))');
    expect(css).toMatch(/\.fi-simple-layout-inner \{[^}]*flex: none;/);
    expect(css).toMatch(/\.fi-simple-layout \{[^}]*inline-size: 100%;/);
    // The >=640 padding-inline:48 rule must come AFTER the base
    // .fi-simple-card padding shorthand, or the shorthand wins.
    const base = css.indexOf('padding: 3rem 1.5rem;');
    const media = css.indexOf('@media (min-width: 40rem)', base);
    expect(base).toBeGreaterThan(-1);
    expect(media).toBeGreaterThan(base);
    expect(css.slice(media)).toContain('padding-inline: 3rem');
    // No earlier duplicate media rule before the base shorthand.
    expect(css.slice(0, base)).not.toContain('.fi-simple-card { padding-inline');
  });

  it('logo is olive-brown/amber, not green, with taller glyph', () => {
    const layout = read('src/layout/layout.css');
    const panels = read('src/components/panels/panels.css');
    expect(layout).not.toContain('#3f6212');
    expect(layout).not.toContain('#365314');
    expect(panels).not.toContain('#3f6212');
    expect(layout).toContain('stop-color: #44403c');
    expect(layout).toContain('stop-color: #78350f');
    expect(read('src/layout/AppShell.tsx')).toContain('fontSize="27"');
  });

  it('H1 is 30px and sidebar text is lighter 14/500', () => {
    expect(read('src/layout/layout.css')).toMatch(
      /\.fi-layout-header-heading \{\s*font-size: 1\.875rem;/,
    );
    const nav = read('src/components/navigation/navigation.css');
    const item = nav.match(/\.fi-sidebar-item \{([^}]*)\}/)?.[1] ?? '';
    expect(item).toContain('color: var(--gray-700)'); // round-6 source value
    expect(item).toContain('font-size: 0.875rem');
    expect(item).toContain('font-weight: 500');
    expect(nav).toMatch(/\.dark \.fi-sidebar-item \{\s*color: var\(--gray-200\);/); // round-6 near-white
    // Search x=10 -> w=300 in the 320px sidebar.
    expect(nav).toContain('margin-inline: 0.625rem');
  });

  it('dashboard loading paints gray skeleton bars, no spinner', () => {
    const { container } = render(<DashboardLoading />);
    expect(screen.getAllByTestId('dashboard-skeleton-bar').length).toBeGreaterThan(5);
    expect(container.querySelector('.fi-loading-indicator')).toBeNull();
    expect(container.textContent).not.toContain('Loading…');
  });

  it('above-content-collapsible is funnel-only when collapsed', () => {
    const table = read('src/components/tables/DataTable.tsx');
    // No Filters header bar toggle; the funnel trigger lives in the
    // toolbar and the panel only renders when expanded.
    expect(table).not.toContain('fi-ta-filters-toggle-end');
    expect(table).toContain("filtersLayout === 'above-content-collapsible'");
    expect(table).toContain('filtersOpen');
  });
});
