/** Widgets audit fixes: Chart.js options passthrough, deferred filters,
 *  SVG stacked/negative-pie/slice legend, source defaults. */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AccountWidget } from '../src/components/widgets/AccountWidget';
import { mergeChartOptions } from '../src/components/widgets/ChartJs';
import { ChartSvg } from '../src/components/widgets/ChartSvg';
import { BarChartWidget, ChartWidget, DoughnutChartWidget, LineChartWidget, PieChartWidget } from '../src/components/widgets/ChartWidget';
import { FilamentInfoWidget } from '../src/components/widgets/FilamentInfoWidget';
import { Stat, StatsOverviewWidget, statsDefaultColumns } from '../src/components/widgets/StatsOverviewWidget';
import { TableWidget } from '../src/components/widgets/TableWidget';
import { Widget, WidgetGrid } from '../src/components/widgets/Widget';
import { NotificationProvider } from '../src/components/notifications/NotificationProvider';

const data = {
  labels: ['Jan', 'Feb'],
  datasets: [
    { label: 'A', data: [10, 20] },
    { label: 'B', data: [5, 15] },
  ],
};

describe('widgets-charts', () => {
  it('mergeChartOptions deep-merges unknown keys over defaults', () => {
    const merged = mergeChartOptions(
      { plugins: { legend: { display: true, position: 'bottom' } }, scales: { y: { stacked: false } } },
      { plugins: { legend: { position: 'top' }, title: { display: true, text: 'T' } }, animation: false },
    );
    expect(merged).toEqual({
      plugins: { legend: { display: true, position: 'top' }, title: { display: true, text: 'T' } },
      scales: { y: { stacked: false } },
      animation: false,
    });
  });

  it('ChartSvg stacked bars accumulate bases', () => {
    const { container } = render(<ChartSvg type="bar" data={data} options={{ stacked: true }} />);
    const bases = [...container.querySelectorAll('rect[data-stack-base]')].map((r) => r.getAttribute('data-stack-base'));
    expect(bases).toEqual(['0', '0', '10', '20']);
  });

  it('ChartSvg negative pie values clamp to 0, not abs()', () => {
    const { container } = render(
      <ChartSvg type="pie" data={{ labels: ['Pos', 'Neg'], datasets: [{ data: [10, -10] }] }} />,
    );
    // Only the positive slice draws a path; abs() would draw two halves.
    expect(container.querySelectorAll('path').length).toBe(1);
  });

  it('ChartSvg pie legend slices toggle', async () => {
    const { container } = render(
      <ChartSvg type="pie" data={{ labels: ['A', 'B'], datasets: [{ data: [3, 1] }] }} />,
    );
    expect(container.querySelectorAll('path').length).toBe(2);
    await userEvent.click(screen.getByRole('button', { name: /A/ }));
    expect(container.querySelectorAll('path').length).toBe(1);
  });

  it('ChartWidget deferred filters show Apply/Reset and call handlers', async () => {
    const onApply = vi.fn(); const onReset = vi.fn();
    render(
      <ChartWidget type="line" heading="Sales" data={data}
        filtersForm={<span>filter form</span>} hasDeferredFilters
        onFiltersApply={onApply} onFiltersReset={onReset} />,
    );
    expect(screen.getByText('filter form')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('ChartWidget empty state copy is source default', () => {
    render(<ChartWidget type="bar" heading="Empty" data={{ labels: [], datasets: [] }} />);
    expect(screen.getByText('No data to display')).toBeInTheDocument();
  });

  it('typed chart wrappers + assistive table render', () => {
    render(<>
      <LineChartWidget heading="Line" data={data} />
      <BarChartWidget heading="Bar" data={data} />
      <PieChartWidget heading="Pie" data={{ labels: ['A'], datasets: [{ data: [1] }] }} />
      <DoughnutChartWidget heading="Doughnut" data={{ labels: ['A'], datasets: [{ data: [1] }] }} />
    </>);
    expect(screen.getByText('Line')).toBeInTheDocument();
    expect(screen.getAllByText('Chart data').length).toBeGreaterThan(0);
  });

  it('statsDefaultColumns follows StatsOverviewWidget::getColumns', () => {
    expect(statsDefaultColumns(2)).toEqual({ '@xl': 3 });
    expect(statsDefaultColumns(3)).toEqual({ '@xl': 3 });
    expect(statsDefaultColumns(4)).toEqual({ '@xl': 4 });
    expect(statsDefaultColumns(7)).toEqual({ '@xl': 4 });
    expect(statsDefaultColumns(6)).toEqual({ '@xl': 3 });
  });

  it('StatsOverviewWidget/Stat, AccountWidget, FilamentInfoWidget source copy', () => {
    render(<>
      <StatsOverviewWidget stats={[{ label: 'Users', value: '1,234' }]} />
      <Stat label="Revenue" value="$9" />
      <AccountWidget user={{ name: 'Ada Lovelace' }} onLogout={() => {}} />
      <FilamentInfoWidget version="v5.0.0" />
    </>);
    expect(screen.getByText('Users')).toBeInTheDocument();
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('v5.0.0')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Documentation/ })).toHaveAttribute('href', 'https://filamentphp.com/docs');
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/filamentphp/filament');
  });

  it('Widget/WidgetGrid/TableWidget render with source defaults', () => {
    render(
      <NotificationProvider>
        <WidgetGrid>
          <Widget><span>widget body</span></Widget>
          <TableWidget records={[{ id: '1', name: 'Alpha' }]} columns={[{ name: 'name', label: 'Name' }]} heading="Posts" />
        </WidgetGrid>
      </NotificationProvider>,
    );
    expect(screen.getByText('widget body')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
  });
});
