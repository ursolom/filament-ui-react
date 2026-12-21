/**
 * Phase 6 — Demo dashboards.
 *
 * DEMO-DASHBOARD-001 Welcome (Account + FilamentInfo + FeaturesOverview),
 * DEMO-DASHBOARD-002 Shop (filters form + DEMO-WIDGET-001..008),
 * DEMO-DASHBOARD-003 HR (DEMO-WIDGET-009..013).
 * All widget data is computed from the Phase 5 store; Shop widgets
 * react to the page filters except FlaggedOrders (spec-verified).
 * Exact per-widget queries are TODO-VERIFY in the spec; shapes and
 * filter reactivity follow DEMO_WIDGET_INDEX / dashboards/*.md.
 */

import { useMemo, useState } from 'react';
import { DatePicker, Select } from '../components/forms';
import { DashboardPage } from '../components/panels';
import { Badge, Icon, LoadingSection } from '../components/primitives';
import type { IconName } from '../components/primitives/Icon';
import { Section } from '../components/schemas/Section';
import { AccountWidget } from '../components/widgets/AccountWidget';
import {
  BarChartWidget,
  DoughnutChartWidget,
  LineChartWidget,
  ScatterChartWidget,
} from '../components/widgets/ChartWidget';
import { FilamentInfoWidget } from '../components/widgets/FilamentInfoWidget';
import { StatsOverviewWidget } from '../components/widgets/StatsOverviewWidget';
import { TableWidget } from '../components/widgets/TableWidget';
import { WidgetGrid } from '../components/widgets/Widget';
import { ORDER_STATUS } from '../state/enums';
import { flaggedOrders, sessionUser } from '../state/selectors';
import type { DemoCtx, DemoRecord } from './types';
import { useSimulatedLoading } from './latency';

/** Widget loading placeholders while simulated data latency runs. */
function DashboardLoading() {
  return (
    <WidgetGrid columns={{ default: 1, lg: 2 }}>
      <LoadingSection />
      <LoadingSection />
      <div className="fi-demo-widget-full">
        <LoadingSection />
      </div>
    </WidgetGrid>
  );
}

const num = (value: unknown): number =>
  typeof value === 'number' ? value : Number(value ?? 0) || 0;
const money = (value: number): string =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const pct = (value: number): string => `${value.toFixed(1)}%`;

function monthLabels(count = 12): string[] {
  const labels: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(d.toLocaleString('en-US', { month: 'short' }));
  }
  return labels;
}

function byMonth(
  records: DemoRecord[],
  dateField: string,
  count = 12,
  yearOffset = 0,
): number[] {
  const now = new Date();
  const buckets = new Array<number>(count).fill(0);
  for (const record of records) {
    const raw = record[dateField];
    if (!raw) continue;
    const date = new Date(String(raw));
    const monthsAgo =
      (now.getFullYear() - yearOffset - date.getFullYear()) * 12 +
      (now.getMonth() - date.getMonth());
    if (monthsAgo >= 0 && monthsAgo < count) {
      buckets[count - 1 - monthsAgo] += 1;
    }
  }
  return buckets;
}

/** Monthly sums of a numeric field, aligned with monthLabels(). */
function sumByMonth(records: DemoRecord[], dateField: string, valueField: string): number[] {
  const now = new Date();
  const buckets = new Array<number>(12).fill(0);
  for (const record of records) {
    const raw = record[dateField];
    if (!raw) continue;
    const date = new Date(String(raw));
    const monthsAgo =
      (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
    if (monthsAgo >= 0 && monthsAgo < 12) {
      buckets[11 - monthsAgo] += num(record[valueField]);
    }
  }
  return buckets.map((v) => Math.round(v));
}

/* ------------------------------------------------------------------ */
/* DEMO-DASHBOARD-001 — Welcome                                        */
/* ------------------------------------------------------------------ */

interface FeatureRow {
  name: string;
  resource: string;
  description: string;
  href: (ctx: DemoCtx) => string | null;
}
interface FeatureCategory {
  name: string;
  icon: IconName;
  color: string;
  features: FeatureRow[];
}

const firstId = (ctx: DemoCtx, collection: Parameters<DemoCtx['all']>[0]) =>
  ctx.all(collection)[0]?.id ?? null;

/**
 * FeaturesOverview (DEMO-WIDGET-014): 7 categories, 61 rows matching the
 * official demo count. Exact row-for-row copy/order is TODO-VERIFY (the
 * widget class list is not transcribed in the spec); rows cover the
 * documented patterns (DEMO_DESIGN_PATTERNS) and deep-link to working
 * screens, omitting record-dependent rows when no record exists.
 */
const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    name: 'Tables & Columns',
    icon: 'o-table-cells',
    color: 'blue',
    features: [
      { name: 'Query builder filter', resource: 'Products', description: 'Text, number, boolean and date constraints', href: () => '/admin/shop/products' },
      { name: 'Grouping & summarizers', resource: 'Orders', description: 'Collapsible date groups with totals', href: () => '/admin/shop/orders' },
      { name: 'Inline status editing', resource: 'Leave Requests', description: 'Change status in-cell with a select column', href: () => '/admin/hr/leave-requests' },
      { name: 'Split / stack columns', resource: 'Authors', description: 'Multi-row stacked cells', href: () => '/admin/blog/authors' },
      { name: 'Drag reorder', resource: 'Brands', description: 'Reorder rows to persist sort', href: () => '/admin/shop/brands' },
      { name: 'Tabs with badges', resource: 'Orders', description: 'Status tabs with live counts', href: () => '/admin/shop/orders' },
      { name: 'Summary rows', resource: 'Orders', description: 'Page and selection totals in the footer', href: () => '/admin/shop/orders' },
      { name: 'Column manager', resource: 'Products', description: 'Toggle and reorder visible columns', href: () => '/admin/shop/products' },
      { name: 'Image & icon columns', resource: 'Products', description: 'Thumbnails and boolean icon states', href: () => '/admin/shop/products' },
      { name: 'Badge columns', resource: 'Orders', description: 'Status badges with semantic colors', href: () => '/admin/shop/orders' },
      { name: 'Searchable & sortable', resource: 'Customers', description: 'Global search across searchable columns', href: () => '/admin/shop/customers' },
      { name: 'Pagination options', resource: 'Employees', description: 'Per-page selector with record counts', href: () => '/admin/hr/employees' },
    ],
  },
  {
    name: 'Forms',
    icon: 'o-pencil-square',
    color: 'emerald',
    features: [
      { name: 'Wizard create', resource: 'Orders', description: 'Order Details → Order Items steps', href: () => '/admin/shop/orders/create' },
      { name: 'Table repeater', resource: 'Expenses', description: 'Line items with reactive totals', href: () => '/admin/hr/expenses/create' },
      { name: 'Builder blocks', resource: 'Projects', description: 'Milestone, task group and checkpoint blocks', href: (ctx) => { const id = firstId(ctx, 'projects'); return id ? `/admin/projects/${id}/edit` : null; } },
      { name: 'Tabbed form', resource: 'Employees', description: 'Personal / Employment / Documents tabs', href: (ctx) => { const id = firstId(ctx, 'employees'); return id ? `/admin/hr/employees/${id}/edit` : null; } },
      { name: 'Rich editor', resource: 'Posts', description: 'WYSIWYG content editing', href: () => '/admin/blog/posts/create' },
      { name: 'Color picker', resource: 'Departments', description: 'Team and department colors', href: () => '/admin/hr/departments' },
      { name: 'Relationship select', resource: 'Orders', description: 'Searchable customer and product selects', href: () => '/admin/shop/orders/create' },
      { name: 'Date & time pickers', resource: 'Leave Requests', description: 'Calendar date range selection', href: () => '/admin/hr/leave-requests' },
      { name: 'File upload', resource: 'Posts', description: 'Image upload with preview', href: () => '/admin/blog/posts/create' },
      { name: 'Tags input', resource: 'Posts', description: 'Tag entry with suggestions', href: () => '/admin/blog/posts/create' },
      { name: 'Key-value editor', resource: 'Products', description: 'Arbitrary attribute pairs', href: () => '/admin/shop/products' },
      { name: 'Toggle & checkbox', resource: 'Employees', description: 'Boolean switches with inline labels', href: () => '/admin/hr/employees' },
    ],
  },
  {
    name: 'Filters',
    icon: 'o-funnel',
    color: 'violet',
    features: [
      { name: 'Select & ternary filters', resource: 'Employees', description: 'Department, type and active filters', href: () => '/admin/hr/employees' },
      { name: 'Trashed filter', resource: 'Customers', description: 'With / only trashed records', href: () => '/admin/shop/customers' },
      { name: 'Date range filter', resource: 'Posts', description: 'Published from / until', href: () => '/admin/blog/posts' },
      { name: 'Dashboard filters', resource: 'Shop Dashboard', description: 'Widgets react to page filters', href: () => '/admin/shop' },
      { name: 'Custom filter form', resource: 'Orders', description: 'Filter form with custom fields', href: () => '/admin/shop/orders' },
      { name: 'Filter indicators', resource: 'Products', description: 'Active filter chips with reset', href: () => '/admin/shop/products' },
      { name: 'Relationship filter', resource: 'Employees', description: 'Filter by department relationship', href: () => '/admin/hr/employees' },
    ],
  },
  {
    name: 'Table Actions',
    icon: 'o-bolt',
    color: 'amber',
    features: [
      { name: 'Adjust price modal', resource: 'Products', description: 'Modal form action from the row menu', href: () => '/admin/shop/products' },
      { name: 'Ship slide-over', resource: 'Orders', description: 'Slide-over with extra footer action', href: () => '/admin/shop/orders' },
      { name: 'Send email modal', resource: 'Customers', description: 'Rich editor body in a modal', href: (ctx) => { const id = firstId(ctx, 'customers'); return id ? `/admin/shop/customers/${id}/edit` : null; } },
      { name: 'Bulk toggle visibility', resource: 'Products', description: 'Apply to all selected records', href: () => '/admin/shop/products' },
      { name: 'Import & export', resource: 'Categories', description: 'CSV import with column mapping', href: () => '/admin/shop/categories' },
      { name: 'Replicate record', resource: 'Products', description: 'Duplicate a record from the row menu', href: () => '/admin/shop/products' },
      { name: 'Delete & restore', resource: 'Customers', description: 'Soft delete with restore action', href: () => '/admin/shop/customers' },
      { name: 'Export selected', resource: 'Products', description: 'Export only the selected records', href: () => '/admin/shop/products' },
      { name: 'Confirmation modal', resource: 'Orders', description: 'Destructive actions ask first', href: () => '/admin/shop/orders' },
    ],
  },
  {
    name: 'Infolists',
    icon: 'o-eye',
    color: 'cyan',
    features: [
      { name: 'Post view page', resource: 'Posts', description: 'Sections, prose content and tags', href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}` : null; } },
      { name: 'Expense line items', resource: 'Expenses', description: 'Repeatable entry table', href: (ctx) => { const id = firstId(ctx, 'expenses'); return id ? `/admin/hr/expenses/${id}` : null; } },
      { name: 'Project overview tabs', resource: 'Projects', description: 'Overview / Budget infolist tabs', href: (ctx) => { const id = firstId(ctx, 'projects'); return id ? `/admin/projects/${id}` : null; } },
      { name: 'Key-value entries', resource: 'Orders', description: 'Structured attribute display', href: () => '/admin/shop/orders' },
      { name: 'Icon & badge entries', resource: 'Employees', description: 'Status icons with semantic colors', href: () => '/admin/hr/employees' },
      { name: 'Image entries', resource: 'Products', description: 'Product imagery in the view page', href: () => '/admin/shop/products' },
    ],
  },
  {
    name: 'Page & Header Actions',
    icon: 'o-cursor-arrow-rays',
    color: 'rose',
    features: [
      { name: 'Quick publish (Cmd+Shift+P)', resource: 'Posts', description: 'Keyboard shortcut header action', href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}` : null; } },
      { name: 'Approve / reject workflow', resource: 'Leave Requests', description: 'Status-conditional header actions', href: (ctx) => { const id = firstId(ctx, 'leaveRequests'); return id ? `/admin/hr/leave-requests/${id}` : null; } },
      { name: 'Expense workflow', resource: 'Expenses', description: 'Submit, approve, reimburse, flag', href: (ctx) => { const id = firstId(ctx, 'expenses'); return id ? `/admin/hr/expenses/${id}` : null; } },
      { name: 'Create another', resource: 'Products', description: 'Save and immediately create the next', href: () => '/admin/shop/products' },
      { name: 'Header stats', resource: 'Orders', description: 'Stats overview above the table', href: () => '/admin/shop/orders' },
      { name: 'Unsaved changes alert', resource: 'Employees', description: 'Warn before leaving a dirty form', href: () => '/admin/hr/employees' },
    ],
  },
  {
    name: 'Navigation & Pages',
    icon: 'o-bars-3',
    color: 'gray',
    features: [
      { name: 'Global search', resource: 'Try it!', description: 'Press Cmd+K / Ctrl+K anywhere', href: () => '/admin' },
      { name: 'Database notifications', resource: 'Bell', description: 'Unread badge and notification list', href: () => '/admin' },
      { name: 'Record sub-navigation', resource: 'Posts', description: 'View / Edit / Comments tabs', href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}/comments` : null; } },
      { name: 'Manage records modals', resource: 'Authors', description: 'Create and edit without leaving the list', href: () => '/admin/blog/authors' },
      { name: 'Relation managers', resource: 'Products', description: 'Comments under the edit form', href: (ctx) => { const id = firstId(ctx, 'products'); return id ? `/admin/shop/products/${id}/edit` : null; } },
      { name: 'Multi-tenancy', resource: 'App panel', description: 'Team-scoped app panel with tenant menu', href: () => '/app' },
      { name: 'Collapsible sidebar', resource: 'Try it!', description: 'Collapse navigation to icons', href: () => '/admin' },
      { name: 'Dark mode', resource: 'Try it!', description: 'Light, dark and system themes', href: () => '/admin' },
      { name: 'Keyboard shortcuts', resource: 'Try it!', description: 'Shortcuts across panels and actions', href: () => '/admin' },
    ],
  },
];

function FeaturesOverview({ ctx }: { ctx: DemoCtx }) {
  const categories = FEATURE_CATEGORIES.map((category) => ({
    ...category,
    rows: category.features
      .map((feature) => ({ ...feature, target: feature.href(ctx) }))
      .filter((row) => row.target !== null),
  })).filter((category) => category.rows.length > 0);
  const total = categories.reduce((sum, c) => sum + c.rows.length, 0);
  return (
    <Section>
      <div className="fi-demo-features-header">
        <span className="fi-demo-features-tile" aria-hidden="true">
          <Icon name="o-sparkles" size="lg" />
        </span>
        <div className="fi-demo-features-heading">
          <h2>Features Overview</h2>
          <p>Click any feature to see it in action across the demo</p>
        </div>
        <Badge color="primary">
          <span className="fi-demo-features-dot" aria-hidden="true" />
          {total} features
        </Badge>
      </div>
      <div className="fi-demo-features-masonry">
        {categories.map((category) => (
          <div key={category.name} className="fi-demo-features-card">
            <div
              className="fi-demo-features-accent"
              data-color={category.color}
              aria-hidden="true"
            />
            <div className="fi-demo-features-card-header">
              <span className="fi-demo-features-card-tile" data-color={category.color}>
                <Icon name={category.icon} size="md" />
              </span>
              <div>
                <div className="fi-demo-features-card-title">{category.name}</div>
                <div className="fi-demo-features-card-count">
                  {category.rows.length} feature{category.rows.length === 1 ? '' : 's'}
                </div>
              </div>
            </div>
            <ul className="fi-demo-features-list">
              {category.rows.map((row) => (
                <li key={row.name}>
                  <button
                    type="button"
                    className="fi-demo-features-row"
                    onClick={() => row.target && ctx.navigate(row.target)}
                  >
                    <span className="fi-demo-features-row-dot" data-color={category.color} />
                    <span className="fi-demo-features-row-main">
                      <span className="fi-demo-features-row-name">
                        {row.name}
                        <Badge color="gray" size="sm">{row.resource}</Badge>
                      </span>
                      <span className="fi-demo-features-row-desc">{row.description}</span>
                    </span>
                    <Icon name="o-chevron-right" size="sm" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function WelcomeDashboard({ ctx }: { ctx: DemoCtx }) {
  const user = sessionUser(ctx.state);
  const loading = useSimulatedLoading('dashboard:welcome');
  if (loading) {
    return (
      <DashboardPage heading="Welcome to the Filament Demo!">
        <DashboardLoading />
      </DashboardPage>
    );
  }
  return (
    <DashboardPage heading="Welcome to the Filament Demo!">
      <WidgetGrid columns={{ default: 1, lg: 2 }}>
        <AccountWidget
          user={
            user
              ? {
                  // Official demo account is "Demo User"; the seed names
                  // the same account "Admin" (sidebar name is out of scope).
                  name: user.name === 'Admin' ? 'Demo User' : user.name,
                }
              : null
          }
          subline={user?.email}
          onLogout={() => {
            ctx.store.logout();
            ctx.navigate('/admin/login');
          }}
        />
        <FilamentInfoWidget version="5.12.3" />
        <div className="fi-demo-widget-full">
          <FeaturesOverview ctx={ctx} />
        </div>
      </WidgetGrid>
    </DashboardPage>
  );
}

/* ------------------------------------------------------------------ */
/* DEMO-DASHBOARD-002 — Shop                                           */
/* ------------------------------------------------------------------ */

interface ShopFilters {
  startDate: string | null;
  endDate: string | null;
  orderStatuses: string[];
  productCategory: string | null;
}

export function ShopDashboard({ ctx }: { ctx: DemoCtx }) {
  const loading = useSimulatedLoading('dashboard:shop');
  const [filters, setFilters] = useState<ShopFilters>(() => {
    const end = new Date();
    const start = new Date(end.getFullYear() - 1, end.getMonth(), end.getDate());
    const iso = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return {
      startDate: iso(start),
      endDate: iso(end),
      orderStatuses: [],
      productCategory: null,
    };
  });

  const data = useMemo(() => {
    const ordersAll = ctx.all('orders');
    const customers = ctx.all('customers');
    const products = ctx.all('products');
    const items = ctx.all('orderItems');
    const inRange = (record: DemoRecord) => {
      const date = String(record.createdAt ?? '').slice(0, 10);
      if (filters.startDate && date < filters.startDate) return false;
      if (filters.endDate && date > filters.endDate) return false;
      return true;
    };
    let orders = ordersAll.filter(inRange);
    if (filters.orderStatuses.length) {
      orders = orders.filter((o) => filters.orderStatuses.includes(String(o.status)));
    }
    let scopedProducts = products;
    if (filters.productCategory) {
      scopedProducts = products.filter((p) =>
        Array.isArray(p.categoryIds)
          ? (p.categoryIds as string[]).includes(filters.productCategory!)
          : false,
      );
    }
    const scopedProductIds = new Set(scopedProducts.map((p) => p.id));
    const scopedItems = items.filter(
      (item) =>
        scopedProductIds.has(String(item.productId)) &&
        orders.some((o) => o.id === item.orderId),
    );
    return { orders, ordersAll, customers, products: scopedProducts, items: scopedItems };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.state, filters]);

  const { orders, customers, products, items } = data;
  const revenue = orders.reduce((sum, o) => sum + num(o.totalPrice), 0);
  const ordersByCustomer = new Map<string, number>();
  for (const order of orders) {
    if (order.customerId) {
      ordersByCustomer.set(
        String(order.customerId),
        (ordersByCustomer.get(String(order.customerId)) ?? 0) + 1,
      );
    }
  }
  const repeatCustomers = [...ordersByCustomer.values()].filter((c) => c > 1).length;
  const cancelled = orders.filter((o) => o.status === 'cancelled').length;
  const flagged = flaggedOrders(ctx.state) as unknown as DemoRecord[];

  const revenueByProduct = new Map<string, number>();
  for (const item of items) {
    revenueByProduct.set(
      String(item.productId),
      (revenueByProduct.get(String(item.productId)) ?? 0) +
        num(item.qty) * num(item.unitPrice),
    );
  }
  const topProducts = [...revenueByProduct.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const segments = [0, 0, 0, 0];
  for (const customer of customers) {
    const count = ordersByCustomer.get(customer.id) ?? 0;
    if (count === 0) segments[0] += 1;
    else if (count === 1) segments[1] += 1;
    else if (count <= 3) segments[2] += 1;
    else segments[3] += 1;
  }

  const buckets = [0, 0, 0, 0, 0];
  for (const order of orders) {
    const total = num(order.totalPrice);
    if (total < 50) buckets[0] += 1;
    else if (total < 100) buckets[1] += 1;
    else if (total < 250) buckets[2] += 1;
    else if (total < 500) buckets[3] += 1;
    else buckets[4] += 1;
  }

  if (loading) {
    return (
      <DashboardPage heading="Shop Dashboard">
        <DashboardLoading />
      </DashboardPage>
    );
  }
  return (
    <DashboardPage heading="Shop Dashboard">
      <Section>
        <div
          className="fi-demo-form-grid"
          style={{ ['--fi-demo-cols' as string]: 4 }}
        >
          <DatePicker
            native
            name="startDate"
            label="Start date"
            value={filters.startDate}
            onChange={(v) => setFilters((f) => ({ ...f, startDate: v }))}
          />
          <DatePicker
            native
            name="endDate"
            label="End date"
            value={filters.endDate}
            onChange={(v) => setFilters((f) => ({ ...f, endDate: v }))}
          />
          <Select
            name="orderStatuses"
            label="Order status"
            value={filters.orderStatuses}
            onChange={(v) =>
              setFilters((f) => ({ ...f, orderStatuses: (v as string[]) ?? [] }))
            }
            options={ORDER_STATUS.map((o) => ({ value: o.value, label: o.label }))}
            multiple
            searchable
          />
          <Select
            name="productCategory"
            label="Product category"
            value={filters.productCategory}
            onChange={(v) =>
              setFilters((f) => ({ ...f, productCategory: (v as string) ?? null }))
            }
            options={ctx
              .all('productCategories')
              .map((c) => ({ value: c.id, label: String(c.name) }))}
            searchable
          />
        </div>
      </Section>
      <WidgetGrid columns={{ default: 1, lg: 2 }}>
        <div className="fi-demo-widget-full">
          <StatsOverviewWidget
            stats={[
              {
                label: 'Repeat Customer Rate',
                value: pct(
                  ordersByCustomer.size
                    ? (repeatCustomers / ordersByCustomer.size) * 100
                    : 0,
                ),
                icon: 'o-users',
                description: `${repeatCustomers} of ${ordersByCustomer.size} buyers ordered again`,
                descriptionIcon: 'o-arrow-trending-up',
                color: 'success',
                chart: byMonth(orders, 'createdAt'),
              },
              {
                label: 'Avg Items / Order',
                value: orders.length
                  ? (items.reduce((s, i) => s + num(i.qty), 0) / orders.length).toFixed(2)
                  : '0',
                icon: 'o-shopping-cart',
                description: `${orders.length} orders in the selected period`,
                descriptionIcon: 'o-shopping-bag',
                color: 'info',
                chart: byMonth(orders, 'createdAt'),
              },
              {
                label: 'Cancellation Rate',
                value: pct(orders.length ? (cancelled / orders.length) * 100 : 0),
                icon: 'o-x-circle',
                description: `${cancelled} cancelled orders`,
                descriptionIcon: 'o-arrow-trending-down',
                color: 'danger',
                chart: byMonth(
                  orders.filter((o) => o.status === 'cancelled'),
                  'createdAt',
                ),
              },
              {
                label: 'Revenue / Customer',
                value: money(customers.length ? revenue / customers.length : 0),
                icon: 'o-banknotes',
                description: `${money(revenue)} total revenue`,
                descriptionIcon: 'o-arrow-trending-up',
                color: 'success',
                chart: sumByMonth(orders, 'createdAt', 'totalPrice'),
              },
            ]}
          />
        </div>
        <LineChartWidget
          heading="Orders Year-over-Year"
          data={{
            labels: monthLabels(),
            datasets: [
              { label: 'This year', data: byMonth(orders, 'createdAt'), fill: true },
              {
                label: 'Last year',
                data: byMonth(data.ordersAll, 'createdAt', 12, 1),
                color: 'gray',
                borderDash: [6, 4],
              },
            ],
          }}
        />
        <LineChartWidget
          heading="Customer Growth"
          data={{
            labels: monthLabels(),
            datasets: [
              {
                label: 'New customers',
                data: byMonth(customers, 'createdAt'),
                fill: true,
              },
            ],
          }}
        />
        <div className="fi-demo-widget-full">
          <TableWidget<DemoRecord>
            heading="Flagged Orders"
            records={flagged}
            searchable
            paginated
            defaultPerPage={5}
            pageSizeOptions={[5, 10, 25, 50]}
            defaultSort={{ column: 'days_old', direction: 'desc' }}
            columns={[
              {
                name: 'number',
                label: 'Number',
                copyable: true,
                sortable: true,
                searchable: true,
                formatState: (value) => {
                  const text = String(value ?? '');
                  return text.startsWith('ORD-') ? text : `ORD-${text}`;
                },
              },
              {
                name: 'customer',
                label: 'Customer',
                sortable: true,
                searchable: true,
                getState: (r) => ctx.rel('customers', r.customerId),
              },
              {
                name: 'status',
                label: 'Status',
                badge: true,
                sortable: true,
                options: Object.fromEntries(
                  ORDER_STATUS.map((o) => [o.value, o.label]),
                ),
                color: (value) =>
                  ORDER_STATUS.find((o) => o.value === value)?.color,
              },
              {
                name: 'totalPrice',
                label: 'Total',
                money: 'USD',
                alignment: 'end',
                sortable: true,
              },
              {
                name: 'days_old',
                label: 'Days old',
                sortable: true,
                getState: (r) =>
                  Math.floor(
                    (Date.now() - new Date(String(r.createdAt)).getTime()) / 86400000,
                  ),
                numeric: true,
                alignment: 'end',
              },
              {
                name: 'issue',
                label: 'Issue',
                badge: true,
                getState: (r) =>
                  r.status === 'new' ? 'Awaiting processing' : 'Stuck in processing',
                color: (_v, r) => (r.status === 'new' ? 'warning' : 'danger'),
              },
            ]}
            recordUrl={(r) => `/admin/shop/orders/${r.id}/edit`}
          />
        </div>
        <BarChartWidget
          heading="Top Products by Revenue"
          options={{ indexAxis: 'y' }}
          data={{
            labels: topProducts.map(([id]) => ctx.rel('products', id)),
            datasets: [
              {
                label: 'Revenue',
                data: topProducts.map(([, v]) => Math.round(v)),
                color: [
                  'primary',
                  'success',
                  'info',
                  'warning',
                  'danger',
                  'gray',
                  'primary',
                  'success',
                ],
              },
            ],
          }}
        />
        <DoughnutChartWidget
          heading="Customer Segments"
          data={{
            labels: ['No orders', '1 order', '2–3 orders', '4+ orders'],
            datasets: [
              {
                label: 'Customers',
                data: segments,
                color: ['gray', 'info', 'primary', 'success'],
              },
            ],
          }}
        />
        <BarChartWidget
          heading="Order Value Distribution"
          data={{
            labels: ['< $50', '$50–100', '$100–250', '$250–500', '$500+'],
            datasets: [
              {
                label: 'Orders',
                data: buckets,
                color: ['info', 'primary', 'success', 'warning', 'danger'],
              },
            ],
          }}
        />
        <ScatterChartWidget
          heading="Product Margin Analysis"
          data={{
            datasets: [
              {
                label: 'Products',
                data: products.map((p) => ({
                  x: num(p.price),
                  y: num(p.price) - num(p.cost),
                })),
              },
            ],
          }}
        />
      </WidgetGrid>
    </DashboardPage>
  );
}

/* ------------------------------------------------------------------ */
/* DEMO-DASHBOARD-003 — HR                                             */
/* ------------------------------------------------------------------ */

export function HrDashboard({ ctx }: { ctx: DemoCtx }) {
  const loading = useSimulatedLoading('dashboard:hr');
  const employees = ctx.all('employees');
  const departments = ctx.all('departments');
  const leave = ctx.all('leaveRequests');
  const projects = ctx.all('projects');
  const timesheets = ctx.all('timesheets');

  const active = employees.filter((e) => e.isActive);
  const tenureYears = active.length
    ? active.reduce(
        (sum, e) =>
          sum +
          (Date.now() - new Date(String(e.hireDate)).getTime()) /
            (365.25 * 86400000),
        0,
      ) / active.length
    : 0;
  const inactive = employees.length - active.length;
  const capacity = departments.reduce((sum, d) => sum + num(d.headcountLimit), 0);
  const contractors = employees.filter((e) => e.employmentType === 'contractor').length;

  const leaveByDepartment = departments.map((department) => {
    const memberIds = new Set(
      employees.filter((e) => e.departmentId === department.id).map((e) => e.id),
    );
    return leave.filter((l) => memberIds.has(String(l.employeeId))).length;
  });

  const projectStatuses = ['planning', 'active', 'on_hold', 'completed', 'cancelled'];
  const hoursByMonth = new Array<number>(12).fill(0);
  const now = new Date();
  for (const sheet of timesheets) {
    const date = new Date(String(sheet.date));
    const monthsAgo =
      (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
    if (monthsAgo >= 0 && monthsAgo < 12) {
      hoursByMonth[11 - monthsAgo] += num(sheet.hours) + num(sheet.minutes) / 60;
    }
  }
  const budget = projects.reduce((s, p) => s + num(p.budget), 0);
  const spent = projects.reduce((s, p) => s + num(p.spent), 0);

  if (loading) {
    return (
      <DashboardPage heading="HR Dashboard">
        <DashboardLoading />
      </DashboardPage>
    );
  }
  return (
    <DashboardPage heading="HR Dashboard">
      <WidgetGrid columns={{ default: 1, lg: 2 }}>
        <div className="fi-demo-widget-full">
          <StatsOverviewWidget
            stats={[
              {
                label: 'Avg Tenure',
                value: `${tenureYears.toFixed(1)} yrs`,
                icon: 'o-clock',
                description: `${active.length} active employees`,
                descriptionIcon: 'o-users',
                color: 'info',
                chart: byMonth(active, 'hireDate'),
              },
              {
                label: 'Turnover Rate',
                value: pct(employees.length ? (inactive / employees.length) * 100 : 0),
                icon: 'o-arrow-trending-down',
                description: `${inactive} inactive of ${employees.length} employees`,
                descriptionIcon: 'o-user-minus',
                color: 'warning',
                chart: byMonth(
                  employees.filter((e) => !e.isActive),
                  'createdAt',
                ),
              },
              {
                label: 'Open Capacity',
                value: String(Math.max(0, capacity - active.length)),
                icon: 'o-briefcase',
                description: `${active.length} of ${capacity} seats filled`,
                descriptionIcon: 'o-user-plus',
                color: 'success',
                chart: byMonth(active, 'hireDate'),
              },
              {
                label: 'Contractor Ratio',
                value: pct(employees.length ? (contractors / employees.length) * 100 : 0),
                icon: 'o-user-group',
                description: `${contractors} contractors on the team`,
                descriptionIcon: 'o-identification',
                color: 'primary',
                chart: byMonth(
                  employees.filter((e) => e.employmentType === 'contractor'),
                  'hireDate',
                ),
              },
            ]}
          />
        </div>
        <BarChartWidget
          heading="Department Leave Load"
          data={{
            labels: departments.map((d) => String(d.name)),
            datasets: [{ label: 'Leave requests', data: leaveByDepartment }],
          }}
        />
        <BarChartWidget
          heading="Project Health"
          data={{
            labels: projectStatuses.map(
              (s) => s.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase()),
            ),
            datasets: [
              {
                label: 'Projects',
                data: projectStatuses.map(
                  (s) => projects.filter((p) => p.status === s).length,
                ),
                color: ['gray', 'success', 'warning', 'primary', 'danger'],
              },
            ],
          }}
        />
        <LineChartWidget
          heading="Utilization Rate"
          data={{
            labels: monthLabels(),
            datasets: [
              {
                label: 'Hours logged',
                data: hoursByMonth.map((h) => Math.round(h)),
                fill: true,
              },
            ],
          }}
        />
        <LineChartWidget
          heading="Budget Burn Rate"
          data={{
            labels: monthLabels(),
            datasets: [
              {
                label: 'Budget',
                data: monthLabels().map((_, i) =>
                  Math.round((budget / 12) * (i + 1)),
                ),
                color: 'gray',
                borderDash: [6, 4],
              },
              {
                label: 'Spent',
                data: monthLabels().map((_, i) =>
                  Math.round((spent / 12) * (i + 1)),
                ),
                fill: true,
              },
            ],
          }}
        />
      </WidgetGrid>
    </DashboardPage>
  );
}
