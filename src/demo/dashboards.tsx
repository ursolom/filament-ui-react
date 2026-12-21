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
    <div aria-busy="true" data-testid="dashboard-loading">
      <WidgetGrid columns={{ default: 1, lg: 2 }}>
        <LoadingSection height="10rem" label="Loading…" />
        <LoadingSection height="10rem" label="Loading…" />
        <div className="fi-demo-widget-full">
          <LoadingSection height="16rem" label="Loading…" />
        </div>
      </WidgetGrid>
    </div>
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
    labels.push(d.toLocaleString('en-US', { month: 'short', year: 'numeric' }));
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
function sumByMonth(
  records: DemoRecord[],
  dateField: string,
  valueField: string,
  count = 12,
): number[] {
  const now = new Date();
  const buckets = new Array<number>(count).fill(0);
  for (const record of records) {
    const raw = record[dateField];
    if (!raw) continue;
    const date = new Date(String(raw));
    const monthsAgo =
      (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
    if (monthsAgo >= 0 && monthsAgo < count) {
      buckets[count - 1 - monthsAgo] += num(record[valueField]);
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
 * FeaturesOverview (DEMO-WIDGET-014): transcribed row-for-row from the
 * official filamentphp/demo FeaturesOverview widget — 7 categories,
 * 13/11/5/13/3/6/10 = 61 features, exact names/descriptions/resources.
 * Record-dependent rows deep-link to the first local record and are
 * omitted when none exists (same array_filter behaviour as upstream).
 */
const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    name: "Tables & Columns",
    icon: 'o-table-cells',
    color: 'blue',
    features: [
      { name: "Searchable & sortable", resource: "Products", description: "Full-text search with sortable column headers", href: () => '/admin/shop/products' },
      { name: "Responsive mobile tables", resource: "Customers", description: "Text-heavy tables without special column alignment stack into readable record cards on small screens", href: () => '/admin/shop/customers' },
      { name: "Image columns", resource: "Products", description: "Thumbnails from Spatie Media Library", href: () => '/admin/shop/products' },
      { name: "USD money formatting", resource: "Orders", description: "Order amounts use consistent USD formatting without a redundant currency field", href: () => '/admin/shop/orders' },
      { name: "Column summarizers", resource: "Orders", description: "Scroll to the table footer to see summed order totals and shipping costs", href: () => '/admin/shop/orders' },
      { name: "Inline editing", resource: "Leave Requests", description: "Click a status cell to change it inline", href: () => '/admin/hr/leave-requests' },
      { name: "Table grouping", resource: "Orders", description: "Toggle grouping using the group icon in table header", href: () => '/admin/shop/orders' },
      { name: "Toggleable columns", resource: "Employees", description: "Click the column toggle icon in the table header", href: () => '/admin/hr/employees' },
      { name: "Color columns", resource: "Employees", description: "Hidden by default \u2014 enable \"Team color\" via the column toggle icon to see swatches", href: () => '/admin/hr/employees' },
      { name: "Column layouts", resource: "Authors", description: "Custom multi-row layouts with split and stack", href: () => '/admin/blog/authors' },
      { name: "Drag-and-drop reordering", resource: "Brands", description: "Click the reorder toggle in the table header, then drag rows", href: () => '/admin/shop/brands' },
      { name: "Truncated text tooltips", resource: "Tasks", description: "Hover over a shortened task title to reveal the complete value", href: () => '/admin/tasks' },
      { name: "Copyable columns", resource: "Orders", description: "Click identifiers such as order numbers, SKUs, references, and emails to copy them", href: () => '/admin/shop/orders' },
    ],
  },
  {
    name: "Forms",
    icon: 'o-pencil-square',
    color: 'emerald',
    features: [
      { name: "Wizard", resource: "Orders", description: "The create form uses a step wizard at the top", href: () => '/admin/shop/orders/create' },
      { name: "Repeater", resource: "Orders", description: "See the order items table with existing line items", href: (ctx) => { const id = firstId(ctx, 'orders'); return id ? `/admin/shop/orders/${id}/edit` : null; } },
      { name: "Builder blocks", resource: "Projects", description: "See the \"Plan\" tab for existing milestone and task group blocks", href: (ctx) => { const id = firstId(ctx, 'projects'); return id ? `/admin/projects/${id}/edit` : null; } },
      { name: "Rich editor", resource: "Posts", description: "WYSIWYG content editing with existing content", href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}/edit` : null; } },
      { name: "Media uploads", resource: "Products", description: "Multiple images with reordering", href: (ctx) => { const id = firstId(ctx, 'products'); return id ? `/admin/shop/products/${id}/edit` : null; } },
      { name: "Color picker", resource: "Departments", description: "Open the create/edit modal to see the color field", href: () => '/admin/hr/departments' },
      { name: "Inline create", resource: "Orders", description: "Click the \"+\" icon in the Customer select to create a new customer inline", href: () => '/admin/shop/orders/create' },
      { name: "Conditional fields", resource: "Employees", description: "Change \"Employment type\" to see salary vs hourly rate toggle", href: (ctx) => { const id = firstId(ctx, 'employees'); return id ? `/admin/hr/employees/${id}/edit` : null; } },
      { name: "Tags input", resource: "Posts", description: "See existing tags on the post form", href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}/edit` : null; } },
      { name: "Reactive fields", resource: "Expenses", description: "Edit line items and watch the total auto-calculate as you type", href: (ctx) => { const id = firstId(ctx, 'expenses'); return id ? `/admin/hr/expenses/${id}/edit` : null; } },
      { name: "Form tabs", resource: "Employees", description: "See Personal, Employment & Documents tabs with existing data", href: (ctx) => { const id = firstId(ctx, 'employees'); return id ? `/admin/hr/employees/${id}/edit` : null; } },
    ],
  },
  {
    name: "Filters",
    icon: 'o-funnel',
    color: 'violet',
    features: [
      { name: "Query builder", resource: "Products", description: "Click the filter icon above the table", href: () => '/admin/shop/products' },
      { name: "Select filters", resource: "Employees", description: "Open the filter panel to see select-based filters for type, department & more", href: () => '/admin/hr/employees' },
      { name: "Ternary filter", resource: "Employees", description: "Open the filter panel to find the three-state \"Is active\" toggle", href: () => '/admin/hr/employees' },
      { name: "Trashed filter", resource: "Orders", description: "Open the filter panel to toggle soft-deleted record visibility", href: () => '/admin/shop/orders' },
      { name: "Filters above content", resource: "Products", description: "Click the collapsed filter bar above the table to expand it", href: () => '/admin/shop/products' },
    ],
  },
  {
    name: "Table Actions",
    icon: 'o-bolt',
    color: 'amber',
    features: [
      { name: "Action groups", resource: "Products", description: "Dropdown menu grouping multiple actions \u2014 click the \"...\" button on any row", href: () => '/admin/shop/products' },
      { name: "Slide-over modals", resource: "Orders", description: "Click \"Ship\" on a processing order to see a full-height slide-over panel", href: () => '/admin/shop/orders' },
      { name: "Modal forms", resource: "Customers", description: "Click \"Send email\" on any row to open a form modal", href: () => '/admin/shop/customers' },
      { name: "Modal icon & color", resource: "Products", description: "Click \"...\" then \"Adjust price\" on any row to see the custom modal icon and color", href: () => '/admin/shop/products' },
      { name: "Custom confirmation", resource: "Projects", description: "Click \"Put on hold\" on an active project row", href: () => '/admin/projects' },
      { name: "URL actions", resource: "Brands", description: "Click the globe icon to visit the brand's website", href: () => '/admin/shop/brands' },
      { name: "Tooltips", resource: "Brands", description: "Hover over the row action icons to see tooltips", href: () => '/admin/shop/brands' },
      { name: "Dynamic state", resource: "Employees", description: "Click \"...\" on any row \u2014 the toggle action shows different icon, label & color per record", href: () => '/admin/hr/employees' },
      { name: "Lifecycle hooks", resource: "Expenses", description: "Click \"Submit\" on a draft expense row \u2014 validates total > 0 before running", href: () => '/admin/hr/expenses' },
      { name: "Infolist modals", resource: "Employees", description: "Click \"View profile\" in the row dropdown for a read-only slide-over", href: () => '/admin/hr/employees' },
      { name: "Bulk actions", resource: "Products", description: "Select rows with checkboxes, then use the bulk action dropdown", href: () => '/admin/shop/products' },
      { name: "Conditional logic", resource: "Orders", description: "Click \"...\" on different order rows \u2014 each status shows different actions", href: () => '/admin/shop/orders' },
      { name: "Extra modal footer actions", resource: "Orders", description: "Additional buttons in modal footer \u2014 click \"Ship\" then see \"Ship & notify\"", href: () => '/admin/shop/orders' },
    ],
  },
  {
    name: "Infolists",
    icon: 'o-eye',
    color: 'cyan',
    features: [
      { name: "Rich text entries", resource: "Posts", description: "Formatted text, icons, badges & prose", href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}` : null; } },
      { name: "Media entries", resource: "Posts", description: "Display Spatie Media Library images", href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}` : null; } },
      { name: "Repeatable entries", resource: "Expenses", description: "Table-style related record display", href: (ctx) => { const id = firstId(ctx, 'expenses'); return id ? `/admin/hr/expenses/${id}` : null; } },
    ],
  },
  {
    name: "Page & Header Actions",
    icon: 'o-rectangle-stack',
    color: 'rose',
    features: [
      { name: "Replicate action", resource: "Orders", description: "Click \"Replicate\" in the edit page header", href: (ctx) => { const id = firstId(ctx, 'orders'); return id ? `/admin/shop/orders/${id}/edit` : null; } },
      { name: "Keyboard shortcuts", resource: "Posts", description: "Press Cmd+Shift+P on the view page to quick-publish (only on unpublished posts)", href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}` : null; } },
      { name: "Export action", resource: "Authors", description: "Click \"Export\" in the page header", href: () => '/admin/blog/authors' },
      { name: "Import action", resource: "Blog Categories", description: "Click \"Import\" in the page header", href: () => '/admin/blog/categories' },
      { name: "Badge on action", resource: "Employees", description: "Dynamic count badge on action buttons \u2014 see \"Leave requests\" in the page header", href: () => '/admin/hr/employees' },
      { name: "Status workflow", resource: "Expenses", description: "Actions shown depend on expense status \u2014 try a submitted expense's view page", href: (ctx) => { const id = firstId(ctx, 'expenses'); return id ? `/admin/hr/expenses/${id}` : null; } },
    ],
  },
  {
    name: "Navigation & Pages",
    icon: 'o-squares-2-x-2',
    color: 'gray',
    features: [
      { name: "Navigation badges", resource: "Orders", description: "Live record counts on sidebar items", href: () => '/admin/shop/orders' },
      { name: "Sub-navigation", resource: "Posts", description: "See the tabs at the top switching between View, Edit, and Comments", href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}` : null; } },
      { name: "Page tabs", resource: "Employees", description: "Filter table content with tab toggles", href: () => '/admin/hr/employees' },
      { name: "Deferred tab badges", resource: "Orders", description: "Status counts load after the page so tabs stay informative without delaying the table", href: () => '/admin/shop/orders' },
      { name: "Dashboard widgets", resource: "Shop", description: "See the stats, line charts, and order table on this page", href: () => '/admin/shop' },
      { name: "Manage records", resource: "Authors", description: "Create, edit, and delete authors without leaving the list page", href: () => '/admin/blog/authors' },
      { name: "Relation managers", resource: "Products", description: "Scroll below the form to see the Comments relation manager", href: (ctx) => { const id = firstId(ctx, 'products'); return id ? `/admin/shop/products/${id}/edit` : null; } },
      { name: "Soft deletes", resource: "Orders", description: "See Restore & Force Delete in the edit page header, and TrashedFilter in filters", href: () => '/admin/shop/orders' },
      { name: "Global search", resource: "Try it!", description: "Focus the sidebar search with Cmd+K or Ctrl+K", href: () => '/admin' },
      { name: "Manage related records", resource: "Posts", description: "Dedicated page for child records \u2014 see the Comments tab in sub-navigation", href: (ctx) => { const id = firstId(ctx, 'posts'); return id ? `/admin/blog/posts/${id}/comments` : null; } },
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
  // Official blade: mt-6 space-y-6, category cards sit directly in the
  // masonry (no outer section/inset card). Exact row metrics are inline
  // because demo.css is outside this change's file scope: 68px row pitch,
  // 14.5px/500 feature title, 13.5px description, pale 5px dot.
  return (
    <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="fi-demo-features-header" style={{ marginBottom: 0 }}>
        <span
          className="fi-demo-features-tile"
          aria-hidden="true"
          style={{ width: 48, height: 48 }}
        >
          <Icon name="o-sparkles" size="lg" />
        </span>
        <div className="fi-demo-features-heading">
          <h2 style={{ fontWeight: 500 }}>Features Overview</h2>
          <p>Click any feature to see it in action across the demo</p>
        </div>
        <Badge color="primary">
          <span
            className="fi-demo-features-dot"
            aria-hidden="true"
            style={{ width: 6, height: 6 }}
          />
          {total} features
        </Badge>
      </div>
      <div className="fi-demo-features-masonry">
        {categories.map((category) => (
          <div
            key={category.name}
            className="fi-demo-features-card"
            style={{ background: 'var(--role-surface-bg, transparent)' }}
          >
            <div
              className="fi-demo-features-accent"
              data-color={category.color}
              aria-hidden="true"
              style={{ height: 4 }}
            />
            <div
              className="fi-demo-features-card-header"
              style={{ padding: '16px 20px 12px' }}
            >
              <span
                className="fi-demo-features-card-tile"
                data-color={category.color}
                style={{ width: 40, height: 40, borderRadius: 8 }}
              >
                <Icon name={category.icon} size="md" />
              </span>
              <div>
                <div
                  className="fi-demo-features-card-title"
                  style={{ fontSize: 14, lineHeight: '20px' }}
                >
                  {category.name}
                </div>
                <div
                  className="fi-demo-features-card-count"
                  style={{ fontSize: 12, lineHeight: '16px' }}
                >
                  {category.rows.length} feature{category.rows.length === 1 ? '' : 's'}
                </div>
              </div>
            </div>
            <div
              aria-hidden="true"
              style={{
                marginInline: 20,
                borderTop: '1px solid var(--role-border, transparent)',
              }}
            />
            <ul className="fi-demo-features-list" style={{ padding: 8 }}>
              {category.rows.map((row) => (
                <li key={row.name}>
                  <button
                    type="button"
                    className="fi-demo-features-row"
                    style={{
                      minHeight: 68,
                      alignItems: 'center',
                      gap: 12,
                      padding: '10px 12px',
                      boxSizing: 'border-box',
                    }}
                    onClick={() => row.target && ctx.navigate(row.target)}
                  >
                    <span
                      className="fi-demo-features-row-dot"
                      data-color={category.color}
                      aria-hidden="true"
                      style={{
                        width: 5,
                        height: 5,
                        marginTop: 0,
                        opacity: 0.4,
                      }}
                    />
                    <span className="fi-demo-features-row-main" style={{ gap: 2 }}>
                      <span
                        className="fi-demo-features-row-name"
                        style={{
                          fontSize: 14.5,
                          lineHeight: '20px',
                          fontWeight: 500,
                          flexWrap: 'nowrap',
                        }}
                      >
                        <span
                          style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {row.name}
                        </span>
                        <span
                          style={{
                            flexShrink: 0,
                            borderRadius: 6,
                            padding: '2px 6px',
                            fontSize: 10,
                            fontWeight: 500,
                            lineHeight: 1.25,
                            background: 'var(--gray-100, transparent)',
                            color: 'var(--gray-500, inherit)',
                          }}
                        >
                          {row.resource}
                        </span>
                      </span>
                      <span
                        className="fi-demo-features-row-desc"
                        style={{ fontSize: 13.5, lineHeight: '18px' }}
                      >
                        {row.description}
                      </span>
                    </span>
                    <Icon name="o-chevron-right" size="sm" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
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
          heading="Welcome"
          subline={user?.name === 'Admin' ? 'Demo User' : user?.name}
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
  const [filters, setFilters] = useState<ShopFilters>({
    startDate: null,
    endDate: null,
    orderStatuses: [],
    productCategory: null,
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
    .slice(0, 10);

  const segments = [0, 0, 0, 0];
  for (const customer of customers) {
    const count = ordersByCustomer.get(customer.id) ?? 0;
    if (count === 0) continue;
    else if (count === 1) segments[0] += 1;
    else if (count <= 3) segments[1] += 1;
    else if (count <= 9) segments[2] += 1;
    else segments[3] += 1;
  }

  const buckets = [0, 0, 0, 0, 0, 0];
  for (const order of orders) {
    const total = num(order.totalPrice);
    if (total < 50) buckets[0] += 1;
    else if (total < 100) buckets[1] += 1;
    else if (total < 250) buckets[2] += 1;
    else if (total < 500) buckets[3] += 1;
    else if (total < 1000) buckets[4] += 1;
    else buckets[5] += 1;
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
            name="startDate"
            label="Start date"
            placeholder="mm/dd/yyyy"
            suffixIcon="o-calendar-days"
            value={filters.startDate}
            onChange={(v) => setFilters((f) => ({ ...f, startDate: v }))}
          />
          <DatePicker
            name="endDate"
            label="End date"
            placeholder="mm/dd/yyyy"
            suffixIcon="o-calendar-days"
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
                description: `${repeatCustomers} of ${customers.length} customers`,
                descriptionIcon: 'o-arrow-path',
                color: 'success',
                chart: byMonth(customers, 'createdAt', 7),
              },
              {
                label: 'Avg Items / Order',
                value: orders.length
                  ? (items.reduce((s, i) => s + num(i.qty), 0) / orders.length).toFixed(1)
                  : '0',
                description: `${items.reduce((sum, i) => sum + num(i.qty), 0)} items, ${orders.length} orders`,
                descriptionIcon: 'o-shopping-cart',
                color: 'info',
                chart: byMonth(orders, 'createdAt', 7),
              },
              {
                label: 'Cancellation Rate',
                value: pct(orders.length ? (cancelled / orders.length) * 100 : 0),
                description: `${cancelled} cancelled orders`,
                descriptionIcon: 'o-x-circle',
                color:
                  orders.length && (cancelled / orders.length) * 100 > 10
                    ? 'danger'
                    : 'warning',
                chart: byMonth(
                  orders.filter((o) => o.status === 'cancelled'),
                  'createdAt',
                  7,
                ),
              },
              {
                label: 'Revenue / Customer',
                value: money(customers.length ? revenue / customers.length : 0),
                description: `${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(revenue)} total revenue`,
                descriptionIcon: 'o-currency-dollar',
                color: 'success',
                chart: sumByMonth(orders, 'createdAt', 'totalPrice', 7),
              },
            ]}
          />
        </div>
        <LineChartWidget
          heading="Orders Year-over-Year"
          data={{
            labels: monthLabels(),
            datasets: [
              { label: 'Last 12 Months', data: byMonth(orders, 'createdAt'), color: 'primary', fill: true },
              {
                label: 'Prior 12 Months',
                data: byMonth(data.ordersAll, 'createdAt', 12, 1),
                color: 'gray',
                borderDash: [5, 5],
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
                label: 'New Customers',
                data: byMonth(customers, 'createdAt'),
                color: 'success',
                fill: true,
              },
            ],
          }}
        />
        <div className="fi-demo-widget-full">
          <TableWidget<DemoRecord>
            heading="Flagged Orders"
            records={flagged}
            filters={[]}
            columnManager={false}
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
            labels: topProducts.map(([id]) => {
              const name = ctx.rel('products', id);
              return name.length > 25 ? `${name.slice(0, 25)}...` : name;
            }),
            datasets: [
              {
                label: 'Revenue',
                data: topProducts.map(([, v]) => Math.round(v)),
                color: 'primary',
              },
            ],
          }}
        />
        <DoughnutChartWidget
          heading="Customer Segments"
          data={{
            labels: ['One-time (1)', 'Occasional (2-3)', 'Regular (4-9)', 'VIP (10+)'],
            datasets: [
              {
                label: 'Customers',
                data: segments,
                color: ['gray', 'primary', 'warning', 'success'],
              },
            ],
          }}
        />
        <BarChartWidget
          heading="Order Value Distribution"
          data={{
            labels: ['$0-50', '$50-100', '$100-250', '$250-500', '$500-1k', '$1k+'],
            datasets: [
              {
                label: 'Orders',
                data: buckets,
                color: ['success', 'primary', 'info', 'warning', 'danger', 'danger'],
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
                color: 'primary',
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
                description: `${active.length} active employees`,
                descriptionIcon: 'o-clock',
                color: 'primary',
                chart: byMonth(active, 'hireDate'),
              },
              {
                label: 'Turnover Rate',
                value: pct(employees.length ? (inactive / employees.length) * 100 : 0),
                description: `${inactive} departed of ${employees.length}`,
                descriptionIcon: 'o-arrow-right-on-rectangle',
                color:
                  employees.length && (inactive / employees.length) * 100 > 20
                    ? 'danger'
                    : 'warning',
                chart: byMonth(
                  employees.filter((e) => !e.isActive),
                  'createdAt',
                ),
              },
              {
                label: 'Open Capacity',
                value: String(Math.max(0, capacity - active.length)),
                description: `Limit: ${capacity}, filled: ${active.length}`,
                descriptionIcon: 'o-user-plus',
                color: capacity - active.length > 0 ? 'success' : 'gray',
                chart: byMonth(active, 'hireDate'),
              },
              {
                label: 'Contractor Ratio',
                value: pct(employees.length ? (contractors / employees.length) * 100 : 0),
                description: `${contractors} contractors`,
                descriptionIcon: 'o-briefcase',
                color: 'info',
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
            datasets: [{ label: 'Leave Days', data: leaveByDepartment, color: 'info' }],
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
                label: 'Utilization %',
                data: hoursByMonth.map((h) => Math.round(h)),
                color: 'info',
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
                borderDash: [5, 5],
              },
              {
                label: 'Cumulative Expenses',
                color: 'danger',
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
