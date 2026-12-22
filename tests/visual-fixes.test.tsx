/**
 * Visual-parity fixes: sparkline wave, table skeleton/search/filters
 * panel, square product thumb, lazy page skeleton.
 */
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PageFallback } from '../src/App';
import { NotificationProvider } from '../src/components/notifications';
import { DataTable } from '../src/components/tables/DataTable';
import { Stat } from '../src/components/widgets/StatsOverviewWidget';
import { setSimulatedLatencyMs, useSimulatedLoading } from '../src/demo/lib/latency';

interface Row {
  id: string;
  name: string;
  image: string;
}

const rows: Row[] = [{ id: '1', name: 'Alpha', image: 'https://example.test/a.png' }];

afterEach(() => setSimulatedLatencyMs(0));

describe('visual fixes', () => {
  it('flat sparkline series renders a wavy visible path, not a flat bar', () => {
    const { container } = render(
      <Stat label="Revenue" value="$1" color="success" chart={[0, 0, 0, 0, 0, 0, 0]} />,
    );
    const line = container.querySelector('.fi-wi-chart-line');
    const d = line?.getAttribute('d') ?? '';
    expect(d).toContain('C');
    const ys = [...d.matchAll(/[MLC]\s*[\d.]+\s+([\d.]+)/g)].map((m) => Number(m[1]));
    expect(new Set(ys.map((y) => y.toFixed(1))).size).toBeGreaterThan(3);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(8);
    // Pinned to the card bottom by the chart strip class.
    expect(container.querySelector('.fi-wi-stats-overview-stat-chart')).not.toBeNull();
  });

  it('route/data loading paints skeleton bars synchronously for >=100ms', () => {
    vi.useFakeTimers();
    try {
      setSimulatedLatencyMs(100);
      function Probe({ route }: { route: string }) {
        const loading = useSimulatedLoading(route);
        return (
          <NotificationProvider>
            <DataTable<Row>
              records={loading ? [] : rows}
              isLoading={loading}
              paginated={false}
              columns={[{ name: 'name', label: 'Name', searchable: true }]}
            />
          </NotificationProvider>
        );
      }
      const { rerender } = render(<Probe route="products" />);
      // First paint already has skeleton bars in the table area.
      expect(screen.getAllByTestId('table-skeleton-bar').length).toBeGreaterThan(0);
      act(() => vi.advanceTimersByTime(99));
      expect(screen.getAllByTestId('table-skeleton-bar').length).toBeGreaterThan(0);
      act(() => vi.advanceTimersByTime(1));
      expect(screen.queryAllByTestId('table-skeleton-bar')).toHaveLength(0);
      expect(screen.getByText('Alpha')).toBeInTheDocument();
      // Navigation to another route re-enters synchronously.
      rerender(<Probe route="customers" />);
      expect(screen.getAllByTestId('table-skeleton-bar').length).toBeGreaterThan(0);
      act(() => vi.advanceTimersByTime(100));
      expect(screen.queryAllByTestId('table-skeleton-bar')).toHaveLength(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('filters panel is above the toolbar, compact, Reset top-right, no query chrome', async () => {
    const { container } = render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          paginated={false}
          searchable
          filtersLayout="above-content-collapsible"
          columns={[{ name: 'name', label: 'Name', searchable: true }]}
          filters={[
            {
              name: 'queryBuilder',
              kind: 'query-builder',
              label: 'Query builder',
              constraints: [{ name: 'name', label: 'Name', type: 'text' }],
            },
          ]}
        />
      </NotificationProvider>,
    );
    // Collapsed: funnel icon only, no Filters header bar/panel.
    expect(screen.queryByTestId('filters-panel-above')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /filters/i }));
    const panel = screen.getByTestId('filters-panel-above');
    const toolbar = container.querySelector('.fi-ta-header-toolbar');
    expect(toolbar).not.toBeNull();
    // Expanded panel sits above the content, after the toolbar.
    expect(
      (toolbar as Node).compareDocumentPosition(panel) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    expect(screen.queryByText('Query builder')).not.toBeInTheDocument();
    expect(screen.queryByText('And')).not.toBeInTheDocument();
    expect(screen.queryByText('Or')).not.toBeInTheDocument();
    expect(screen.queryByText('Add group')).not.toBeInTheDocument();
    expect(panel.textContent).toContain('Add rule');
  });

  it('table search shows magnifier icon and Search placeholder', () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          paginated={false}
          searchable
          columns={[{ name: 'name', label: 'Name', searchable: true }]}
        />
      </NotificationProvider>,
    );
    expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();
    const field = screen.getByTestId('table-search');
    expect(field.querySelector('svg')).not.toBeNull();
  });

  it('square image column renders radius-0 thumbnail', () => {
    const { container } = render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          paginated={false}
          columns={[
            { name: 'image', kind: 'image', label: 'Image', square: true },
            { name: 'name', label: 'Name' },
          ]}
        />
      </NotificationProvider>,
    );
    const img = container.querySelector('img');
    expect(img?.className).toContain('rounded-none');
    expect(img?.className).not.toContain('rounded-md');
  });

  it('lazy page fallback is a visible skeleton, not blank', () => {
    render(<PageFallback />);
    expect(screen.getByTestId('page-skeleton')).toBeInTheDocument();
    expect(screen.getAllByTestId('page-skeleton-bar').length).toBeGreaterThan(3);
  });
});
