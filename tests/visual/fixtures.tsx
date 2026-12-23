/**
 * Visual fixtures — one representative, deterministic fixture per
 * component category (10/10), plus state variants where the pinned
 * Filament source defines distinct geometry (button sizes/disabled).
 *
 * These are the SAME fixtures a future Playwright run should screenshot
 * at the SAME viewports (see harness.ts VIEWPORTS), and that a PHP
 * Filament reference app should mirror for side-by-side diffing.
 * Data is fixed: no dates, no randomness, no network.
 */
import type { ReactNode } from 'react';
import '../../src/icons'; // register Heroicons so fixtures render real glyphs
import { Action } from '../../src/components/actions/Action';
import { Checkbox } from '../../src/components/forms/Checkbox';
import { Select } from '../../src/components/forms/Select';
import { TagsInput } from '../../src/components/forms/TagsInput';
import { TextInput } from '../../src/components/forms/TextInput';
import { UserMenu } from '../../src/components/navigation/UserMenu';
import { ThemeControls } from '../../src/layout/ThemeControls';
import { TextEntry } from '../../src/components/infolists/TextEntry';
import { BreadcrumbsUsage } from '../../src/components/navigation/BreadcrumbsUsage';
import { Sidebar } from '../../src/components/navigation/Sidebar';
import { Notification } from '../../src/components/notifications/Notification';
import { NotificationProvider } from '../../src/components/notifications/NotificationProvider';
import { DashboardPage } from '../../src/components/panels/DashboardPage';
import { Badge } from '../../src/components/primitives/Badge';
import { Button } from '../../src/components/primitives/Button';
import { Callout } from '../../src/components/primitives/Callout';
import { Section } from '../../src/components/schemas/Section';
import { Tabs } from '../../src/components/schemas/Tabs';
import { DataTable } from '../../src/components/tables/DataTable';
import { StatsOverviewWidget } from '../../src/components/widgets/StatsOverviewWidget';

export interface VisualFixture {
  id: string;
  category: string;
  /** Selector of the element whose computed style is sampled. */
  probe: string;
  element: ReactNode;
}

const noop = () => {};

export const FIXTURES: VisualFixture[] = [
  {
    id: 'primitives-button-badge-callout',
    category: 'primitives',
    probe: '.fi-btn',
    element: (
      <div>
        <Button color="primary">Save changes</Button>
        <Button color="gray" outlined>
          Cancel
        </Button>
        <Button disabled>Disabled</Button>
        <Badge color="success">Shipped</Badge>
        <Badge color="gray">Draft</Badge>
        <Callout
          color="warning"
          icon="o-exclamation-triangle"
          heading="Storage almost full"
          description="You have used 92% of your workspace storage."
        />
      </div>
    ),
  },
  {
    id: 'actions-action',
    category: 'actions',
    probe: '.fi-btn',
    element: (
      <NotificationProvider>
        <Action
          def={{ name: 'publish', label: 'Publish', icon: 'o-bolt', color: 'success', onRun: noop }}
        />
        <Action
          def={{
            name: 'delete',
            label: 'Delete',
            color: 'danger',
            requiresConfirmation: true,
            modal: { heading: 'Delete record?' },
            onRun: noop,
          }}
        />
      </NotificationProvider>
    ),
  },
  {
    id: 'forms-text-checkbox-select',
    category: 'forms',
    probe: 'input',
    element: (
      <form aria-label="Fixture form">
        <TextInput name="email" label="Email" value="ada@example.com" onChange={noop} required />
        <TextInput
          name="name"
          label="Name"
          value=""
          onChange={noop}
          error="Name is required"
        />
        <Checkbox name="terms" label="Accept the terms" checked onChange={noop} />
        <Select
          name="role"
          label="Role"
          value="editor"
          onChange={noop}
          options={[
            { value: 'admin', label: 'Admin' },
            { value: 'editor', label: 'Editor' },
          ]}
        />
      </form>
    ),
  },
  {
    // Deep-QA states: numeric option keys with a string stored value
    // must still render selected; tags render as badges.
    id: 'forms-deep-qa-select-tags',
    category: 'forms',
    probe: '.fi-fo-tags-input',
    element: (
      <form aria-label="Deep QA fixture form">
        <Select
          name="category_id"
          label="Category"
          value="2"
          onChange={noop}
          options={[
            { value: 1, label: 'Shoes' },
            { value: 2, label: 'Café gear' },
          ]}
        />
        <TagsInput
          name="tags"
          label="Tags"
          value={['urgent', 'café']}
          onChange={noop}
        />
        <TextInput name="price" label="Price" type="number" value={12.5} onChange={noop} />
      </form>
    ),
  },
  {
    // Sidebar footer user menu (dark-mode clipped/cramped report):
    // nav badges above, user trigger pinned to the sidebar bottom.
    // Screenshot scripts click .fi-user-menu-trigger to open it.
    id: 'navigation-sidebar-user-menu',
    category: 'navigation',
    probe: '.fi-user-menu-trigger',
    element: (
      <div
        className="fi-sidebar"
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          width: 256,
          height: 560,
          padding: 16,
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px' }}>
          <span>Orders</span>
          <Badge color="primary" size="sm">12</Badge>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px' }}>
          <span>Customers</span>
          <Badge color="success" size="sm">3</Badge>
        </div>
        <div style={{ marginTop: 'auto' }}>
          <UserMenu
            user={{ name: 'Soliman Ramadan', email: 'soliman@example.com' }}
            variant="sidebar"
            profileHref="#profile"
            themeSwitcher={<ThemeControls labeled />}
            onLogout={noop}
          />
        </div>
      </div>
    ),
  },
  {
    // Collapsed rail: ungrouped item, labelled group with an icon
    // (rail dropdown trigger), labelled group without one (item
    // icons stay), and the sidebar user menu pinned below.
    id: 'navigation-sidebar-collapsed',
    category: 'navigation',
    probe: '.fi-sidebar.fi-collapsed',
    element: (
      <div style={{ height: 560, display: 'flex' }}>
        <Sidebar
          collapsed
          groups={[
            {
              items: [
                { label: 'Dashboard', icon: 'o-home', href: '/admin' },
              ],
            },
            {
              label: 'Shop',
              icon: 'o-shopping-bag',
              items: [
                { label: 'Orders', icon: 'o-shopping-cart', href: '/admin/shop/orders', badge: 3 },
                { label: 'Products', icon: 'o-cube', href: '/admin/shop/products' },
              ],
            },
            {
              label: 'Content',
              items: [
                { label: 'Posts', icon: 'o-document-text', href: '/admin/posts' },
                { label: 'Authors', icon: 'o-users', href: '/admin/authors' },
              ],
            },
          ]}
          currentUrl="/admin/shop/orders"
          logo="f"
          onCollapsedChange={noop}
          footer={
            <UserMenu
              user={{ name: 'Soliman Ramadan' }}
              variant="sidebar"
              collapsed
              profileHref="#profile"
              themeSwitcher={<ThemeControls labeled />}
              onLogout={noop}
            />
          }
          onNavigate={noop}
        />
      </div>
    ),
  },
  {
    // Profile-style form (dark-label report): section + labelled
    // fields exactly as a profile page composes them.
    id: 'forms-profile',
    category: 'forms',
    probe: '.fi-fo-field-label',
    element: (
      <Section heading="Profile" description="Your account details.">
        <form aria-label="Profile form">
          <TextInput name="name" label="Name" value="Soliman Ramadan" onChange={noop} required />
          <TextInput name="email" label="Email" value="soliman@example.com" onChange={noop} required />
          <Select
            name="locale"
            label="Locale"
            value="en"
            onChange={noop}
            options={[{ value: 'en', label: 'English' }]}
          />
        </form>
      </Section>
    ),
  },
  {
    id: 'infolists-text-entry',
    category: 'infolists',
    probe: '.fi-in-text',
    element: (
      <div>
        <TextEntry name="order_number" label="Order number" value="ORD-2026-0042" copyable />
        <TextEntry name="status" label="Status" value="Processing" badge color="warning" />
        <TextEntry name="notes" label="Notes" value={null} placeholder="No notes recorded" />
      </div>
    ),
  },
  {
    id: 'navigation-sidebar-breadcrumbs',
    category: 'navigation',
    probe: '.fi-sidebar',
    element: (
      <div>
        <BreadcrumbsUsage
          panelLabel="Admin"
          panelHref="/admin"
          resourceLabel="Orders"
          resourceHref="/admin/shop/orders"
          recordTitle="Order #1042"
          pageLabel="Edit"
        />
        <Sidebar
          items={[
            { label: 'Dashboard', icon: 'o-home', href: '/admin' },
            {
              label: 'Orders',
              icon: 'o-shopping-cart',
              group: 'Shop',
              href: '/admin/shop/orders',
              badge: 3,
              badgeColor: 'danger',
            },
            { label: 'Products', icon: 'o-shopping-bag', group: 'Shop', href: '/admin/shop/products' },
          ]}
          groupOrder={['Shop']}
          currentUrl="/admin/shop/orders"
          logo="Filament Demo"
          onNavigate={noop}
        />
      </div>
    ),
  },
  {
    id: 'notifications-notification',
    category: 'notifications',
    probe: '.fi-no-notification',
    element: (
      <Notification
        title="Order #1042 shipped"
        body="Carrier scanned the package at the Amsterdam hub."
        status="success"
        closeButton
        onClose={noop}
      />
    ),
  },
  {
    id: 'panels-dashboard-page',
    category: 'panels',
    probe: '.fi-page',
    element: (
      <DashboardPage
        heading="Dashboard"
        subheading="Widget slots in a columns-configured grid."
        columns={3}
        widgets={[
          <Section key="total" heading="Total records">
            <span>1284</span>
          </Section>,
          <Section key="active" heading="Active">
            <span>2</span>
          </Section>,
        ]}
      />
    ),
  },
  {
    id: 'schemas-section-tabs',
    category: 'schemas',
    probe: '.fi-section',
    element: (
      <div>
        <Section heading="Customer" description="Who placed this order.">
          <TextInput name="customer" label="Customer" defaultValue="Ada Lovelace" />
        </Section>
        <Tabs
          label="Order tabs"
          tabs={[
            { id: 'details', label: 'Details', content: <p>Order details panel</p> },
            { id: 'history', label: 'History', content: <p>Order history panel</p> },
          ]}
        />
      </div>
    ),
  },
  {
    id: 'tables-data-table',
    category: 'tables',
    probe: 'table',
    element: (
      <NotificationProvider>
        <DataTable
          columns={[
            { name: 'name', label: 'Name', searchable: true },
            { name: 'price', label: 'Price', sortable: true },
            { name: 'status', label: 'Status' },
          ]}
          records={[
            { id: 1, name: 'Alpha Widget', price: 49, status: 'In stock' },
            { id: 2, name: 'Beta Widget', price: 99, status: 'Low stock' },
            { id: 3, name: 'Gamma Widget', price: 149, status: 'In stock' },
          ]}
          searchable
        />
      </NotificationProvider>
    ),
  },
  {
    id: 'widgets-stats-overview',
    category: 'widgets',
    probe: '.fi-wi-stats-overview-stat',
    element: (
      <StatsOverviewWidget
        heading="Shop KPIs"
        stats={[
          {
            label: 'Revenue',
            value: '$48,210',
            icon: 'o-banknotes',
            description: '+12.5% vs last month',
            color: 'success',
            chart: [12, 19, 15, 25, 22, 30, 28],
          },
          { label: 'Orders', value: '1,284', icon: 'o-shopping-cart' },
        ]}
      />
    ),
  },
];

export const CATEGORIES = [
  'actions',
  'forms',
  'infolists',
  'navigation',
  'notifications',
  'panels',
  'primitives',
  'schemas',
  'tables',
  'widgets',
] as const;
