/**
 * Anchored global search (source global-search.blade.php): inline
 * field + dropdown results, async onSearch (debounce, abort/stale
 * guard, error), production defaults, demo key-binding opt-in, and
 * AppShell wiring through ShellChromeData.
 */
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GlobalSearch } from '../src/components/navigation/GlobalSearch';
import type { GlobalSearchGroupDef } from '../src/components/navigation/types';
import { AppShell } from '../src/layout/AppShell';
import { adminPanelLayout } from '../src/layout/panels';

function groupsFor(title: string): GlobalSearchGroupDef[] {
  return [{ label: 'Products', results: [{ id: title, title }] }];
}

function searchInput() {
  return screen.getByLabelText('Global search');
}

describe('GlobalSearch anchored dropdown', () => {
  it('renders an inline field, no modal, results only after typing', async () => {
    render(
      <GlobalSearch
        groups={[
          {
            label: 'Products',
            results: [
              { id: '1', title: 'Alpha Widget', href: '/admin/products/1', details: { SKU: 'A-1' } },
              { id: '2', title: 'Beta Widget', href: '/admin/products/2' },
            ],
          },
        ]}
      />,
    );
    const input = searchInput();
    expect(input).toHaveAttribute('type', 'search');
    expect(input).toHaveAttribute('placeholder', 'Search');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // No query -> no results (source behaviour).
    expect(screen.queryByText('Alpha Widget')).not.toBeInTheDocument();

    await userEvent.type(input, 'alpha');
    const link = await screen.findByRole('link', { name: /Alpha Widget/ });
    expect(link).toHaveAttribute('href', '/admin/products/1');
    expect(link.closest('.fi-global-search-results-ctn')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'Products' })).toHaveClass(
      'fi-global-search-result-group-header',
    );
    expect(screen.getByText('SKU:')).toBeInTheDocument();
    expect(screen.queryByText('Beta Widget')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('1 result shown.');
  });

  it('shows the source no-results copy', async () => {
    render(<GlobalSearch groups={groupsFor('Alpha')} />);
    await userEvent.type(searchInput(), 'zzz');
    await waitFor(() =>
      expect(
        document.querySelector('.fi-global-search-no-results-message'),
      ).toHaveTextContent('No search results found.'),
    );
  });

  it('production defaults: no key binding, no suffix; demo opt-in focuses', async () => {
    const { unmount } = render(<GlobalSearch groups={groupsFor('Alpha')} />);
    await userEvent.keyboard('{Control>}k{/Control}');
    expect(searchInput()).not.toHaveFocus();
    expect(screen.queryByText('⌘K')).not.toBeInTheDocument();
    unmount();

    render(
      <GlobalSearch
        groups={groupsFor('Alpha')}
        keyBindings={['command+k', 'ctrl+k']}
        showKeyBindingSuffix
      />,
    );
    // Official demo renders the ⌘K glyph suffix even on Windows.
    expect(screen.getByText('⌘K')).toBeInTheDocument();
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(searchInput()).toHaveFocus());
  });

  it('ArrowDown focuses first result, arrows wrap, Escape dismisses to field', async () => {
    render(
      <GlobalSearch
        groups={[
          {
            label: 'Products',
            results: [
              { id: '1', title: 'Alpha', href: '/a' },
              { id: '2', title: 'Alpine', href: '/b' },
            ],
          },
        ]}
      />,
    );
    const input = searchInput();
    await userEvent.type(input, 'alp');
    await screen.findByRole('link', { name: /Alpha/ });
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(screen.getByRole('link', { name: /Alpha/ })).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('link', { name: /Alpine/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('link', { name: /Alpha/ })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(input).toHaveFocus());
    const alpha = screen.queryByRole('link', { name: /Alpha/ });
    expect(alpha === null || !alpha.checkVisibility?.()).toBe(true);
    expect(
      document.querySelector('.fi-global-search-results-ctn'),
    ).toHaveAttribute('hidden');
  });

  it('caps results per group at 50 by default', async () => {
    render(
      <GlobalSearch
        groups={[
          {
            label: 'Products',
            results: Array.from({ length: 60 }, (_, i) => ({
              id: String(i),
              title: `Item ${i}`,
              href: `/i/${i}`,
            })),
          },
        ]}
      />,
    );
    await userEvent.type(searchInput(), 'item');
    await screen.findByText('Item 0');
    expect(screen.getAllByRole('link')).toHaveLength(50);
  });
});

describe('GlobalSearch async onSearch', () => {
  it('debounces, renders returned groups, aborts stale queries', async () => {
    const pending = new Map<
      string,
      { resolve: (groups: GlobalSearchGroupDef[]) => void; signal: AbortSignal }
    >();
    const onSearch = vi.fn(
      (query: string, signal: AbortSignal) =>
        new Promise<GlobalSearchGroupDef[]>((resolve) => {
          pending.set(query, { resolve, signal });
        }),
    );
    render(<GlobalSearch onSearch={onSearch} debounceMs={0} />);
    const input = searchInput();
    await userEvent.type(input, 'a');
    await waitFor(() => expect(pending.has('a')).toBe(true));
    await userEvent.type(input, 'b');
    await waitFor(() => expect(pending.has('ab')).toBe(true));
    expect(pending.get('a')?.signal.aborted).toBe(true);
    expect(pending.get('ab')?.signal.aborted).toBe(false);
    // Empty query is never searched.
    expect(pending.has('')).toBe(false);

    await act(async () => pending.get('ab')?.resolve(groupsFor('AB result')));
    expect(await screen.findByText('AB result')).toBeInTheDocument();
    await act(async () => pending.get('a')?.resolve(groupsFor('A result')));
    expect(screen.queryByText('A result')).not.toBeInTheDocument();
  });

  it('renders the source failure copy and reports it, then recovers', async () => {
    const onSearchError = vi.fn();
    const onSearch = vi
      .fn()
      .mockRejectedValueOnce(new Error('Search backend down'))
      .mockResolvedValue(groupsFor('Recovered'));
    render(
      <GlobalSearch
        onSearch={onSearch}
        onSearchError={onSearchError}
        debounceMs={0}
      />,
    );
    const input = searchInput();
    await userEvent.type(input, 'x');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Search has not completed. Reload the page to try again.',
    );
    expect(onSearchError).toHaveBeenCalledTimes(1);

    await userEvent.type(input, 'y');
    expect(await screen.findByText('Recovered')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('AppShell global search wiring', () => {
  it('routes chrome.onSearch through the shell and reports selection', async () => {
    const onSearch = vi.fn(async (query: string) =>
      query
        ? [
            {
              label: 'Orders',
              results: [
                { id: 'o1', title: `Order ${query}`, href: '/admin/orders/o1' },
              ],
            },
          ]
        : [],
    );
    const onSearchSelect = vi.fn();
    const onNavigate = vi.fn();
    render(
      <AppShell
        panel={adminPanelLayout}
        pathname="/admin"
        onNavigate={onNavigate}
        chrome={{
          user: { name: 'Demo User' },
          searchGroups: groupsFor('Static fallback'),
          onSearch,
          searchDebounceMs: 0,
          onSearchSelect,
        }}
      >
        <div>Page</div>
      </AppShell>,
    );
    await userEvent.type(searchInput(), '42');
    const result = await screen.findByText('Order 42');
    expect(screen.queryByText('Static fallback')).not.toBeInTheDocument();

    await userEvent.click(result);
    expect(onSearchSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'o1', title: 'Order 42' }),
      expect.objectContaining({ label: 'Orders' }),
    );
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('uses chrome.searchGroups when no onSearch is supplied', async () => {
    render(
      <AppShell
        panel={adminPanelLayout}
        pathname="/admin"
        onNavigate={vi.fn()}
        chrome={{
          user: { name: 'Demo User' },
          searchGroups: [
            {
              label: 'Pages',
              results: [
                { id: 'p1', title: 'Products page', href: '/admin/products' },
                { id: 'p2', title: 'Orders page', href: '/admin/orders' },
              ],
            },
          ],
        }}
      >
        <div>Page</div>
      </AppShell>,
    );
    await userEvent.type(searchInput(), 'orders');
    expect(await screen.findByText('Orders page')).toBeInTheDocument();
    expect(screen.queryByText('Products page')).not.toBeInTheDocument();
  });
});
