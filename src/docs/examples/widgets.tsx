'use client';

/** Live examples for dashboard widgets, adapted from the former gallery. */
import { useState } from 'react';
import {
  AccountWidget,
  BarChartWidget,
  BubbleChartWidget,
  ChartSvg,
  ChartWidget,
  DoughnutChartWidget,
  FilamentInfoWidget,
  LineChartWidget,
  PieChartWidget,
  PolarAreaChartWidget,
  RadarChartWidget,
  ScatterChartWidget,
  Stat,
  StatsOverviewWidget,
  TableWidget,
  Widget,
  WidgetGrid,
} from '../../components/widgets';
import { Button } from '../../components/primitives';
import { AnimatedStatValue } from '../../components/widgets/StatsOverviewWidget';
import { NotificationProvider } from '../../components/notifications';
import { ex, type ExampleRegistry } from './types';

const wrap = { width: '100%', maxWidth: '42rem' } as const;
const REVENUE = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [{ label: 'Revenue', data: [42, 55, 48, 72, 66, 90, 84], fill: true }],
};
const ORDERS = [
  { id: '1', number: 'ORD-1042', customer: 'Ada Lovelace', status: 'delivered', total: 129 },
  { id: '2', number: 'ORD-1043', customer: 'Grace Hopper', status: 'shipped', total: 89 },
  { id: '3', number: 'ORD-1044', customer: 'Linus Torvalds', status: 'pending', total: 199 },
  { id: '4', number: 'ORD-1045', customer: 'Margaret Hamilton', status: 'delivered', total: 249 },
];

const chartCode = (name: string, heading: string) =>
  `import { ${name} } from 'filament-ui-react/components/widgets';\n\n<${name} heading="${heading}" data={{\n  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],\n  datasets: [{ label: 'Revenue', data: [42, 55, 48, 72, 66] }],\n}} />`;

export const WIDGETS_EXAMPLES: ExampleRegistry = {
  'account-widget': ex(
    () => {
      const [signedIn, setSignedIn] = useState(true);
      return (
        <div style={wrap}>
          <AccountWidget
            user={signedIn ? { name: 'Soliman' } : null}
            onLogout={() => setSignedIn(false)}
          />
          {!signedIn ? (
            <p style={{ marginTop: '1rem' }}>
              <Button size="sm" onClick={() => setSignedIn(true)}>Sign back in</Button>
            </p>
          ) : null}
        </div>
      );
    },
    `import { AccountWidget } from 'filament-ui-react/components/widgets';\n\n<AccountWidget user={{ name: 'Soliman' }} onLogout={logout} />`,
  ),
  'animated-stat-value': ex(
    () => {
      const [value, setValue] = useState(1284);
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '1.875rem', fontWeight: 700 }}>
            <AnimatedStatValue value={value.toLocaleString()} />
          </span>
          <Button size="sm" color="gray" onClick={() => setValue((v) => v + 137)}>
            Add orders
          </Button>
        </div>
      );
    },
    `import { AnimatedStatValue } from 'filament-ui-react/components/widgets';\n\n<AnimatedStatValue value={orders.toLocaleString()} />`,
  ),
  'bar-chart-widget': ex(
    () => (
      <div style={wrap}>
        <BarChartWidget heading="Orders by channel" data={{
          labels: ['Web', 'Mobile', 'Store', 'Partner'],
          datasets: [{ label: 'Orders', data: [320, 210, 140, 96] }],
        }} />
      </div>
    ),
    chartCode('BarChartWidget', 'Orders by channel'),
  ),
  'bubble-chart-widget': ex(
    () => (
      <div style={wrap}>
        <BubbleChartWidget heading="Market segments" data={{
          datasets: [{
            label: 'Segments',
            data: [
              { x: 20, y: 30, r: 14 }, { x: 45, y: 55, r: 22 },
              { x: 70, y: 40, r: 10 }, { x: 85, y: 75, r: 18 },
            ],
          }],
        }} />
      </div>
    ),
    `import { BubbleChartWidget } from 'filament-ui-react/components/widgets';\n\n<BubbleChartWidget heading="Market segments" data={{\n  datasets: [{ label: 'Segments',\n    data: [{ x: 20, y: 30, r: 14 }, { x: 45, y: 55, r: 22 }] }],\n}} />`,
  ),
  'chart-svg': ex(
    () => (
      <div style={wrap}>
        <ChartSvg type="line" data={REVENUE} />
      </div>
    ),
    `import { ChartSvg } from 'filament-ui-react/components/widgets';\n\n<ChartSvg type="line" data={{\n  labels: ['Mon', 'Tue', 'Wed'],\n  datasets: [{ label: 'Revenue', data: [42, 55, 48] }],\n}} />`,
  ),
  'chart-widget': ex(
    () => (
      <div style={wrap}>
        <ChartWidget type="line" heading="Signups" description="ChartWidget base with collapsible header."
          isCollapsible maxHeight="220px" data={{
            labels: ['A', 'B', 'C', 'D', 'E'],
            datasets: [{ label: 'Signups', data: [5, 9, 7, 12, 15], fill: true }],
          }} />
      </div>
    ),
    `import { ChartWidget } from 'filament-ui-react/components/widgets';\n\n<ChartWidget type="line" heading="Signups" isCollapsible data={data} />`,
  ),
  'doughnut-chart-widget': ex(
    () => (
      <div style={wrap}>
        <DoughnutChartWidget heading="Order status" data={{
          labels: ['Delivered', 'Shipped', 'Pending', 'Cancelled'],
          datasets: [{ data: [48, 22, 18, 12] }],
        }} />
      </div>
    ),
    chartCode('DoughnutChartWidget', 'Order status'),
  ),
  'filament-info-widget': ex(
    () => (
      <div style={wrap}>
        <FilamentInfoWidget version="5.0.0" />
      </div>
    ),
    `import { FilamentInfoWidget } from 'filament-ui-react/components/widgets';\n\n<FilamentInfoWidget version="5.0.0" />`,
  ),
  'line-chart-widget': ex(
    () => (
      <div style={wrap}>
        <LineChartWidget heading="Revenue" description="Last 7 days." data={REVENUE} />
      </div>
    ),
    chartCode('LineChartWidget', 'Revenue'),
  ),
  'pie-chart-widget': ex(
    () => (
      <div style={wrap}>
        <PieChartWidget heading="Traffic sources" data={{
          labels: ['Organic', 'Paid', 'Social', 'Direct'],
          datasets: [{ data: [42, 26, 18, 14] }],
        }} />
      </div>
    ),
    chartCode('PieChartWidget', 'Traffic sources'),
  ),
  'polar-area-chart-widget': ex(
    () => (
      <div style={wrap}>
        <PolarAreaChartWidget heading="Sales by region" data={{
          labels: ['North', 'South', 'East', 'West', 'Central'],
          datasets: [{ data: [72, 48, 65, 39, 54] }],
        }} />
      </div>
    ),
    chartCode('PolarAreaChartWidget', 'Sales by region'),
  ),
  'radar-chart-widget': ex(
    () => (
      <div style={wrap}>
        <RadarChartWidget heading="Team skills" data={{
          labels: ['Design', 'Frontend', 'Backend', 'DevOps', 'QA', 'Support'],
          datasets: [
            { label: 'Team A', data: [80, 90, 70, 55, 65, 75] },
            { label: 'Team B', data: [65, 70, 85, 80, 60, 50], color: 'success' },
          ],
        }} />
      </div>
    ),
    chartCode('RadarChartWidget', 'Team skills'),
  ),
  'scatter-chart-widget': ex(
    () => (
      <div style={wrap}>
        <ScatterChartWidget heading="Price vs. units sold" data={{
          datasets: [{
            label: 'Products',
            data: [
              { x: 10, y: 120 }, { x: 25, y: 95 }, { x: 40, y: 78 },
              { x: 55, y: 60 }, { x: 70, y: 44 }, { x: 90, y: 30 },
            ],
          }],
        }} />
      </div>
    ),
    `import { ScatterChartWidget } from 'filament-ui-react/components/widgets';\n\n<ScatterChartWidget heading="Price vs. units sold" data={{\n  datasets: [{ label: 'Products',\n    data: [{ x: 10, y: 120 }, { x: 25, y: 95 }] }],\n}} />`,
  ),
  stat: ex(
    () => (
      <div style={{ ...wrap, maxWidth: '20rem' }}>
        <Stat label="Revenue" value="$48,210" icon="o-banknotes"
          description="+12.5% vs last month"
          descriptionIcon="heroicon-m-arrow-trending-up"
          color="success" chart={[12, 19, 15, 25, 22, 30, 28]} />
      </div>
    ),
    `import { Stat } from 'filament-ui-react/components/widgets';\n\n<Stat label="Revenue" value="$48,210" icon="o-banknotes"\n  description="+12.5% vs last month" color="success"\n  chart={[12, 19, 15, 25, 22, 30, 28]} />`,
  ),
  'stats-overview-widget': ex(
    () => (
      <div style={wrap}>
        <StatsOverviewWidget
          heading="Shop KPIs"
          description="Sparklines, trend descriptions and a link stat."
          stats={[
            {
              label: 'Revenue', value: '$48,210', icon: 'o-banknotes',
              description: '+12.5% vs last month', color: 'success',
              chart: [12, 19, 15, 25, 22, 30, 28],
            },
            {
              label: 'Orders', value: '1,284', icon: 'o-shopping-cart',
              description: '-3.1% vs last month', color: 'danger',
              chart: [30, 26, 28, 21, 23, 18, 20],
            },
            {
              label: 'Conversion', value: '3.42%', description: 'View report',
              color: 'info', href: '#conversion',
            },
          ]}
        />
      </div>
    ),
    `import { StatsOverviewWidget } from 'filament-ui-react/components/widgets';\n\n<StatsOverviewWidget heading="Shop KPIs" stats={[\n  { label: 'Revenue', value: '$48,210', icon: 'o-banknotes',\n    description: '+12.5% vs last month', color: 'success',\n    chart: [12, 19, 15, 25, 22, 30, 28] },\n  { label: 'Orders', value: '1,284', icon: 'o-shopping-cart' },\n]} />`,
  ),
  'table-widget': ex(
    () => (
      <NotificationProvider>
        <div style={wrap}>
          <TableWidget
            heading="Latest orders"
            description="DataTable embedded in the widget grid."
            records={ORDERS}
            columns={[
              { name: 'number', label: 'Order', searchable: true, sortable: true },
              { name: 'customer', label: 'Customer', searchable: true },
              {
                name: 'status', label: 'Status', badge: true,
                color: (v) => (v === 'delivered' ? 'success' : v === 'shipped' ? 'info' : 'warning'),
              },
              { name: 'total', label: 'Total', money: 'USD', alignment: 'end' },
            ]}
            searchable
            defaultPerPage={5}
          />
        </div>
      </NotificationProvider>
    ),
    `import { TableWidget } from 'filament-ui-react/components/widgets';\n\n<TableWidget heading="Latest orders" records={orders}\n  columns={orderColumns} searchable defaultPerPage={5} />`,
  ),
  widget: ex(
    () => (
      <div style={wrap}>
        <Widget>
          <div style={{ border: "1px solid var(--role-border)", borderRadius: "0.875rem", padding: "1.25rem" }}><strong>Custom widget</strong><p style={{ margin: "0.5rem 0 0" }}>Base widget chrome handles span, sort, lazy loading and polling; content is yours.</p></div>
        </Widget>
      </div>
    ),
    `import { Widget } from 'filament-ui-react/components/widgets';\n\n<Widget heading="Custom widget" description="…">\n  <p>Dashboard content</p>\n</Widget>`,
  ),
  'widgets-widget-grid': ex(
    () => (
      <div style={wrap}>
        <WidgetGrid
          columns={{ default: 1, lg: 2 }}
          widgets={[
            { id: 'info', sort: -2, content: <FilamentInfoWidget version="5.0.0" /> },
            { id: 'account', sort: -3, content: <AccountWidget user={{ name: 'Soliman' }} onLogout={() => {}} /> },
            {
              id: 'stats', sort: -1, columnSpan: 'full',
              content: (
                <StatsOverviewWidget stats={[
                  { label: 'Revenue', value: '$48,210', color: 'success', chart: [12, 19, 15, 25, 22, 30, 28] },
                  { label: 'Orders', value: '1,284', color: 'info' },
                ]} />
              ),
            },
          ]}
        />
      </div>
    ),
    `import { AccountWidget, FilamentInfoWidget, StatsOverviewWidget, WidgetGrid }\n  from 'filament-ui-react/components/widgets';\n\n<WidgetGrid columns={{ default: 1, lg: 2 }} widgets={[\n  { id: 'account', sort: -3, content: <AccountWidget … /> },\n  { id: 'info', sort: -2, content: <FilamentInfoWidget version="5.0.0" /> },\n  { id: 'stats', sort: -1, columnSpan: 'full',\n    content: <StatsOverviewWidget stats={stats} /> },\n]} />`,
  ),
};
