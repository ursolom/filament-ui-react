/**
 * Phase 3 — Widgets Gallery (/gallery/widgets)
 * WIDGET-001..015: dashboard grid registry (sort/canView/lazy/polling),
 * StatsOverview + Stat (sparklines, trends, link, placeholder),
 * ChartWidget base + line/bar/pie/doughnut/polarArea/radar/scatter/bubble
 * (SVG renderer; filter select changes data, legend toggles datasets,
 * hover tooltips, collapsible, maxHeight, empty state), TableWidget over
 * DataTable, AccountWidget, FilamentInfoWidget.
 * Both themes, light/dark, LTR/RTL.
 */

import { useEffect, useMemo, useState } from 'react';
import { NotificationProvider } from '../components/notifications';
import { Badge, Button, ButtonGroup, Link, Section } from '../components/primitives';
import type { ColumnDef } from '../components/tables/types';
import {
  AccountWidget,
  BarChartWidget,
  BubbleChartWidget,
  ChartWidget,
  DoughnutChartWidget,
  FilamentInfoWidget,
  LineChartWidget,
  PieChartWidget,
  PolarAreaChartWidget,
  RadarChartWidget,
  ScatterChartWidget,
  StatsOverviewWidget,
  TableWidget,
  WidgetGrid,
  type ChartData,
} from '../components/widgets';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

const REVENUE_BY_RANGE: Record<string, ChartData> = {
  '7d': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      { label: 'Revenue', data: [12, 19, 15, 25, 22, 30, 28], fill: true },
      { label: 'Orders', data: [8, 11, 9, 14, 12, 17, 15], color: 'success' },
    ],
  },
  '30d': {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      { label: 'Revenue', data: [84, 102, 96, 128], fill: true },
      { label: 'Orders', data: [52, 61, 58, 74], color: 'success' },
    ],
  },
  '12m': {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      { label: 'Revenue', data: [210, 240, 225, 280, 310, 295, 340, 365, 330, 390, 420, 455], fill: true },
      { label: 'Orders', data: [140, 155, 148, 172, 190, 181, 205, 219, 201, 233, 251, 270], color: 'success' },
    ],
  },
};

interface OrderRow {
  id: string;
  number: string;
  customer: string;
  status: 'pending' | 'shipped' | 'delivered';
  total: number;
}

const ORDERS: OrderRow[] = Array.from({ length: 14 }, (_, i) => ({
  id: String(i + 1),
  number: `ORD-${2041 + i}`,
  customer: ['Acme', 'Globex', 'Initech', 'Umbrella'][i % 4],
  status: (['pending', 'shipped', 'delivered'] as const)[i % 3],
  total: 49 + ((i * 67) % 900),
}));

function navLink(href: string, label: string) {
  return (
    <Link href={href} size="sm">
      {label}
    </Link>
  );
}

export function WidgetsGalleryPage() {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => readStoredThemeMode());
  const [dir, setDir] = useState<TextDirection>('ltr');
  const [range, setRange] = useState('7d');
  const [horizontalBar, setHorizontalBar] = useState(false);
  const [signedIn, setSignedIn] = useState(true);
  const [showInfo, setShowInfo] = useState(true);
  const [lazyLoading, setLazyLoading] = useState(false);
  const [liveVisitors, setLiveVisitors] = useState(128);
  const [lastClicked, setLastClicked] = useState<string | null>(null);

  useEffect(() => { applyThemeVariant(themeVariant); }, [themeVariant]);
  useEffect(() => { applyThemeMode(themeMode); }, [themeMode]);
  useEffect(() => { applyTextDirection(dir); }, [dir]);

  const orderColumns = useMemo<ColumnDef<OrderRow>[]>(
    () => [
      { name: 'number', label: 'Order', searchable: true, sortable: true },
      { name: 'customer', label: 'Customer', searchable: true, sortable: true },
      {
        name: 'status',
        label: 'Status',
        badge: true,
        color: (v) => (v === 'delivered' ? 'success' : v === 'shipped' ? 'info' : 'warning'),
        options: { pending: 'Pending', shipped: 'Shipped', delivered: 'Delivered' },
      },
      { name: 'total', label: 'Total', money: 'USD', sortable: true, alignment: 'end' },
    ],
    [],
  );

  const stats = (
    <StatsOverviewWidget
      heading="Shop KPIs"
      description="StatsOverviewWidget (WIDGET-003) — sparklines, trend descriptions, link stat."
      stats={[
        {
          label: 'Revenue',
          value: '$48,210',
          icon: 'o-banknotes',
          description: '+12.5% vs last month',
          descriptionIcon: 'heroicon-m-arrow-trending-up',
          color: 'success',
          chart: [12, 19, 15, 25, 22, 30, 28],
        },
        {
          label: 'Orders',
          value: '1,284',
          icon: 'o-shopping-cart',
          description: '-3.1% vs last month',
          descriptionIcon: 'heroicon-m-arrow-trending-down',
          color: 'danger',
          chart: [30, 26, 28, 21, 23, 18, 20],
        },
        {
          label: 'Conversion',
          value: '3.42%',
          description: 'View report',
          descriptionIcon: 'heroicon-m-arrow-top-right-on-square',
          descriptionIconPosition: 'after',
          color: 'info',
          href: '#conversion',
        },
        {
          label: 'Live visitors (polling 5s)',
          value: String(liveVisitors),
          description: 'Updates via CanPoll onPoll',
          descriptionIcon: 'heroicon-m-signal',
          color: 'primary',
          chart: [96, 110, 104, 121, 118, 126, liveVisitors],
        },
      ]}
      pollingInterval
      onPoll={() => setLiveVisitors((v) => Math.max(40, v + ((v * 7) % 11) - 5))}
    />
  );

  return (
    <NotificationProvider>
      <div className="min-h-screen bg-fi-body text-fi-text">
        <header className="border-b border-fi-border">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-start justify-between gap-4 px-4 py-6 md:px-6 lg:px-8">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge color="primary" size="sm">Phase 3 · Widgets (15/15)</Badge>
                {navLink('/gallery/tables', '/gallery/tables (29/29)')}
                {navLink('/gallery/actions', '/gallery/actions (28/28)')}
                {navLink('/gallery', '/gallery (Primitives 28/28)')}
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Component Gallery — Widgets (15/15)
              </h1>
              <p className="text-sm text-fi-muted">
                WIDGET-001..015 — dashboard grid, stats, 8 chart types (SVG),
                table/account/info widgets. Hover charts for tooltips, click
                legend items to toggle datasets.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonGroup>
                <Button size="sm" color={themeVariant === 'demo' ? 'primary' : 'gray'} pressed={themeVariant === 'demo'} onClick={() => setThemeVariant('demo')}>Demo (Blue)</Button>
                <Button size="sm" color={themeVariant === 'production' ? 'primary' : 'gray'} pressed={themeVariant === 'production'} onClick={() => setThemeVariant('production')}>Prod (Amber)</Button>
              </ButtonGroup>
              <ButtonGroup>
                <Button size="sm" color={themeMode === 'light' ? 'primary' : 'gray'} pressed={themeMode === 'light'} onClick={() => setThemeMode('light')}>Light</Button>
                <Button size="sm" color={themeMode === 'dark' ? 'primary' : 'gray'} pressed={themeMode === 'dark'} onClick={() => setThemeMode('dark')}>Dark</Button>
              </ButtonGroup>
              <ButtonGroup>
                <Button size="sm" color={dir === 'ltr' ? 'primary' : 'gray'} pressed={dir === 'ltr'} onClick={() => setDir('ltr')}>LTR</Button>
                <Button size="sm" color={dir === 'rtl' ? 'primary' : 'gray'} pressed={dir === 'rtl'} onClick={() => setDir('rtl')}>RTL</Button>
              </ButtonGroup>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
          <Section
            heading="Dashboard grid — WIDGET-001/002 + WIDGET-014/015/003"
            description="Registry form: sorted by sort (Account -3, FilamentInfo -2), canView filter, lazy placeholder keeps span. Stats poll every 5s."
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" color="gray" onClick={() => setLazyLoading((v) => !v)}>
                  Toggle lazy loading
                </Button>
                <Button size="sm" color="gray" onClick={() => setShowInfo((v) => !v)}>
                  Toggle FilamentInfo canView
                </Button>
                {!signedIn ? (
                  <Button size="sm" color="primary" onClick={() => setSignedIn(true)}>
                    Sign back in (AccountWidget)
                  </Button>
                ) : null}
              </div>
              <WidgetGrid
                columns={{ default: 1, lg: 2 }}
                widgets={[
                  {
                    id: 'stats',
                    sort: -1,
                    columnSpan: 'full',
                    isLoading: lazyLoading,
                    content: stats,
                  },
                  {
                    id: 'info',
                    sort: -2,
                    canView: showInfo,
                    content: <FilamentInfoWidget version="5.0.0" />,
                  },
                  {
                    id: 'account',
                    sort: -3,
                    content: (
                      <AccountWidget
                        user={signedIn ? { name: 'Soliman' } : null}
                        onLogout={() => setSignedIn(false)}
                      />
                    ),
                  },
                ]}
              />
            </div>
          </Section>

          <Section
            heading="Stat variants — WIDGET-003"
            description="Placeholder value, gray description, chartColor override, responsive columns."
          >
            <StatsOverviewWidget
              columns={{ default: 1, sm: 2, lg: 3 }}
              stats={[
                { label: 'Loading stat', value: '—', placeholder: true },
                {
                  label: 'Avg. order value',
                  value: '$37.55',
                  description: 'No trend colour',
                  chart: [31, 33, 32, 35, 34, 37, 38],
                  chartColor: 'warning',
                },
                {
                  label: 'Refunds',
                  value: '12',
                  icon: 'o-arrow-uturn-left',
                  description: '2 pending review',
                  descriptionIcon: 'heroicon-m-clock',
                  color: 'warning',
                },
              ]}
            />
          </Section>

          <Section
            heading="Charts — WIDGET-004..012"
            description="Filter select changes line data; bar toggles horizontal (indexAxis); click a data point to see the callback."
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" color="gray" pressed={horizontalBar} onClick={() => setHorizontalBar((v) => !v)}>
                  Horizontal bar
                </Button>
                {lastClicked ? <Badge color="info" size="sm">{lastClicked}</Badge> : null}
              </div>
              <WidgetGrid columns={{ default: 1, lg: 2 }}>
                <LineChartWidget
                  heading="Revenue trend"
                  description="LineChartWidget (WIDGET-005) with filter"
                  data={REVENUE_BY_RANGE[range]}
                  filters={[
                    { value: '7d', label: 'Last 7 days' },
                    { value: '30d', label: 'Last 30 days' },
                    { value: '12m', label: 'Last 12 months' },
                  ]}
                  filterValue={range}
                  onFilterChange={setRange}
                  onDataPointClick={({ label, value }) =>
                    setLastClicked(`Clicked ${label}: ${String(value)}`)
                  }
                />
                <BarChartWidget
                  heading="Orders by channel"
                  description="BarChartWidget (WIDGET-006)"
                  options={{ indexAxis: horizontalBar ? 'y' : 'x' }}
                  data={{
                    labels: ['Web', 'Mobile', 'Store', 'Partner'],
                    datasets: [
                      { label: 'This month', data: [420, 310, 180, 96] },
                      { label: 'Last month', data: [380, 265, 210, 88], color: 'gray' },
                    ],
                  }}
                />
                <PieChartWidget
                  heading="Traffic share"
                  description="PieChartWidget (WIDGET-007)"
                  data={{
                    labels: ['Organic', 'Paid', 'Social', 'Direct'],
                    datasets: [{ data: [45, 25, 18, 12] }],
                  }}
                />
                <DoughnutChartWidget
                  heading="Order status"
                  description="DoughnutChartWidget (WIDGET-008)"
                  data={{
                    labels: ['Delivered', 'Shipped', 'Pending', 'Cancelled'],
                    datasets: [
                      {
                        data: [62, 21, 12, 5],
                        color: ['success', 'info', 'warning', 'danger'],
                      },
                    ],
                  }}
                />
                <PolarAreaChartWidget
                  heading="Sales by region"
                  description="PolarAreaChartWidget (WIDGET-009)"
                  data={{
                    labels: ['North', 'South', 'East', 'West', 'Central'],
                    datasets: [{ data: [72, 48, 65, 39, 54] }],
                  }}
                />
                <RadarChartWidget
                  heading="Team skills"
                  description="RadarChartWidget (WIDGET-010)"
                  data={{
                    labels: ['Design', 'Frontend', 'Backend', 'DevOps', 'QA', 'Support'],
                    datasets: [
                      { label: 'Team A', data: [80, 90, 70, 55, 65, 75] },
                      { label: 'Team B', data: [65, 70, 85, 80, 60, 50], color: 'success' },
                    ],
                  }}
                />
                <ScatterChartWidget
                  heading="Price vs. units sold"
                  description="ScatterChartWidget (WIDGET-011)"
                  data={{
                    datasets: [
                      {
                        label: 'Products',
                        data: [
                          { x: 10, y: 120 }, { x: 25, y: 95 }, { x: 40, y: 78 },
                          { x: 55, y: 60 }, { x: 70, y: 44 }, { x: 90, y: 30 },
                          { x: 18, y: 88 }, { x: 62, y: 52 },
                        ],
                      },
                    ],
                  }}
                />
                <BubbleChartWidget
                  heading="Market segments"
                  description="BubbleChartWidget (WIDGET-012), r = segment size"
                  data={{
                    datasets: [
                      {
                        label: 'Segments',
                        data: [
                          { x: 20, y: 30, r: 14 }, { x: 45, y: 55, r: 22 },
                          { x: 70, y: 40, r: 10 }, { x: 85, y: 75, r: 18 },
                          { x: 35, y: 80, r: 8 },
                        ],
                      },
                    ],
                  }}
                />
                <ChartWidget
                  type="line"
                  heading="Collapsible + maxHeight"
                  description="ChartWidget base (WIDGET-004)"
                  isCollapsible
                  maxHeight="220px"
                  data={{
                    labels: ['A', 'B', 'C', 'D', 'E'],
                    datasets: [{ label: 'Signups', data: [5, 9, 7, 12, 15], fill: true }],
                  }}
                />
                <ChartWidget
                  type="bar"
                  heading="Empty state"
                  description="HasEmptyState (WIDGET-004 §7)"
                  data={{ labels: [], datasets: [] }}
                  emptyState={{
                    heading: 'No orders yet',
                    description: 'Orders will appear here once customers check out.',
                    icon: 'o-shopping-bag',
                    actions: (
                      <Button size="sm" color="primary">
                        Create order
                      </Button>
                    ),
                  }}
                />
              </WidgetGrid>
            </div>
          </Section>

          <Section
            heading="Table widget — WIDGET-013"
            description="DataTable embedded in the widget grid with its own heading, search and pagination."
          >
            <WidgetGrid columns={1}>
              <TableWidget<OrderRow>
                heading="Latest orders"
                description="TableWidget composing DataTable"
                records={ORDERS}
                columns={orderColumns}
                searchable
                defaultPerPage={5}
                pageSizeOptions={[5, 10, 'all']}
              />
            </WidgetGrid>
          </Section>
        </main>
      </div>
    </NotificationProvider>
  );
}
