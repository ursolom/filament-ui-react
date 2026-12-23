'use client';

/** Live examples for navigation, adapted from the former gallery. */
import { useState } from 'react';
import {
  BreadcrumbsUsage,
  GlobalSearch,
  MenuItemList,
  PanelBreadcrumbs,
  Sidebar,
  SidebarNavigationGroup,
  SidebarNavigationItem,
  SubNavigation,
  TenantMenu,
  Topbar,
  TopbarItem,
  UserMenu,
  type NavigationItemDef,
  type TenantDef,
} from '../../components/navigation';
import { Badge, Button } from '../../components/primitives';
import { ex, type ExampleRegistry } from './types';

const wrap = { width: '100%', maxWidth: '44rem' } as const;
const USER = { name: 'Jane Cooper', email: 'jane@example.com' };
const TENANTS: TenantDef[] = [
  { id: 'acme', name: 'Acme Inc' },
  { id: 'globex', name: 'Globex Corporation' },
  { id: 'initech', name: 'Initech' },
];
const ITEMS: NavigationItemDef[] = [
  { label: 'Dashboard', icon: 'o-home', href: '/admin', sort: 1 },
  {
    label: 'Products', icon: 'o-shopping-bag', href: '/admin/shop/products',
    group: 'Shop', sort: 1,
    childItems: [
      { label: 'Categories', href: '/admin/shop/categories' },
      { label: 'Tags', href: '/admin/shop/tags', badge: '12' },
    ],
  },
  { label: 'Orders', icon: 'o-shopping-cart', href: '/admin/shop/orders', group: 'Shop', sort: 2, badge: 3, badgeColor: 'danger' },
  { label: 'Customers', icon: 'o-users', href: '/admin/shop/customers', group: 'Shop', sort: 3 },
  { label: 'Employees', icon: 'o-user-group', href: '/admin/hr/employees', group: 'HR', sort: 1 },
];
const SEARCH_GROUPS = [
  {
    label: 'Products',
    results: [
      { id: 'p1', title: 'Wireless Headphones', icon: 'o-shopping-bag', details: { SKU: 'SKU-1001', Price: '$129.00' } },
      { id: 'p2', title: 'Mechanical Keyboard', icon: 'o-shopping-bag', details: { SKU: 'SKU-1002', Price: '$89.00' } },
    ],
  },
  {
    label: 'Customers',
    results: [{ id: 'c1', title: 'Jane Cooper', icon: 'o-users', details: { Email: 'jane@example.com' } }],
  },
];

export const NAVIGATION_EXAMPLES: ExampleRegistry = {
  'breadcrumbs-usage': ex(
    () => (
      <BreadcrumbsUsage panelLabel="Admin" panelHref="/admin"
        resourceLabel="Orders" resourceHref="/admin/shop/orders"
        recordTitle="Order #1042" pageLabel="Edit" />
    ),
    `import { BreadcrumbsUsage } from 'filament-ui-react/components/navigation';\n\n<BreadcrumbsUsage panelLabel="Admin" panelHref="/admin"\n  resourceLabel="Orders" resourceHref="/admin/shop/orders"\n  recordTitle="Order #1042" pageLabel="Edit" />`,
  ),
  'global-search': ex(
    () => {
      const [selected, setSelected] = useState('Press Cmd+K / Ctrl+K or click the field');
      return (
        <div style={wrap}>
          <GlobalSearch groups={SEARCH_GROUPS}
            onSelect={(result, group) => setSelected(`${group.label}: ${result.title}`)} />
          <p style={{ marginTop: '1rem' }}><Badge color="gray">{selected}</Badge></p>
        </div>
      );
    },
    `import { GlobalSearch } from 'filament-ui-react/components/navigation';\n\n<GlobalSearch groups={[\n  { label: 'Products', results: [\n    { id: 'p1', title: 'Wireless Headphones', icon: 'o-shopping-bag',\n      details: { SKU: 'SKU-1001' } },\n  ] },\n]} onSelect={(result, group) => navigate(result)} />`,
  ),
  'menu-item-list': ex(
    () => (
      <div style={{ width: '16rem', border: '1px solid var(--role-border)', borderRadius: '0.75rem', padding: '0.375rem' }}>
        <MenuItemList items={[
          { label: 'Settings', icon: 'o-cog-6-tooth' },
          { label: 'Billing', icon: 'o-banknotes', badge: 'Pro', badgeColor: 'success' },
          { label: 'Sign out', icon: 'o-arrow-right-start-on-rectangle' },
        ]} />
      </div>
    ),
    `import { MenuItemList } from 'filament-ui-react/components/navigation';\n\n<MenuItemList items={[\n  { label: 'Settings', icon: 'o-cog-6-tooth' },\n  { label: 'Billing', icon: 'o-banknotes', badge: 'Pro' },\n]} />`,
  ),
  'panel-breadcrumbs': ex(
    () => (
      <PanelBreadcrumbs panelLabel="Admin" panelHref="/admin"
        resourceLabel="Products" resourceHref="/admin/shop/products"
        pageLabel="Create" />
    ),
    `import { PanelBreadcrumbs } from 'filament-ui-react/components/navigation';\n\n<PanelBreadcrumbs panelLabel="Admin" panelHref="/admin"\n  resourceLabel="Products" resourceHref="/admin/shop/products"\n  pageLabel="Create" />`,
  ),
  sidebar: ex(
    () => {
      const [currentUrl, setCurrentUrl] = useState('/admin/shop/orders');
      const [collapsed, setCollapsed] = useState(false);
      return (
        <div style={wrap}>
          <p style={{ marginBottom: '1rem' }}>
            <Button size="sm" color="gray" onClick={() => setCollapsed((v) => !v)}>
              {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            </Button>
          </p>
          <div style={{ border: '1px solid var(--role-border)', borderRadius: '0.875rem', overflow: 'hidden', maxWidth: collapsed ? '4.5rem' : '20rem' }}>
            <Sidebar
              items={ITEMS}
              groupOrder={['Shop', 'HR']}
              groupDefs={[
                { label: 'Shop', collapsible: true },
                { label: 'HR', collapsible: true },
              ]}
              currentUrl={currentUrl}
              collapsed={collapsed}
              onCollapsedChange={setCollapsed}
              logo={collapsed ? 'F' : 'Filament Demo'}
              onNavigate={(item) => item.href && setCurrentUrl(item.href)}
            />
          </div>
        </div>
      );
    },
    `import { Sidebar, type NavigationItemDef }\n  from 'filament-ui-react/components/navigation';\n\nconst items: NavigationItemDef[] = [\n  { label: 'Dashboard', icon: 'o-home', href: '/admin' },\n  { label: 'Orders', icon: 'o-shopping-cart', group: 'Shop',\n    href: '/admin/shop/orders', badge: 3, badgeColor: 'danger' },\n];\n\n<Sidebar items={items} groupOrder={['Shop']} currentUrl={pathname}\n  logo="Filament Demo" onNavigate={navigate} />`,
  ),
  'sidebar-navigation-group': ex(
    () => (
      <ul style={{ width: '20rem', border: '1px solid var(--role-border)', borderRadius: '0.875rem', padding: '0.75rem', listStyle: 'none', margin: 0 }}>
        <SidebarNavigationGroup
          label="Shop"
          collapsible
          currentUrl="/admin/shop/orders"
          items={[
            { label: 'Products', icon: 'o-shopping-bag', href: '/admin/shop/products' },
            { label: 'Orders', icon: 'o-shopping-cart', href: '/admin/shop/orders', badge: 3, badgeColor: 'danger' },
            { label: 'Customers', icon: 'o-users', href: '/admin/shop/customers' },
          ]}
        />
      </ul>
    ),
    `import { SidebarNavigationGroup } from 'filament-ui-react/components/navigation';\n\n<SidebarNavigationGroup label="Shop" collapsible\n  currentUrl={pathname} items={shopItems} />`,
  ),
  'sidebar-navigation-item': ex(
    () => {
      const [active, setActive] = useState('orders');
      return (
        <ul style={{ width: '20rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', listStyle: 'none', margin: 0, padding: 0 }}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: 'o-home' },
            { id: 'orders', label: 'Orders', icon: 'o-shopping-cart', badge: 3 },
            { id: 'customers', label: 'Customers', icon: 'o-users' },
          ].map((item) => (
            <SidebarNavigationItem key={item.id} label={item.label} icon={item.icon}
              badge={item.badge} badgeColor="danger" active={active === item.id}
              onClick={() => setActive(item.id)} />
          ))}
        </ul>
      );
    },
    `import { SidebarNavigationItem } from 'filament-ui-react/components/navigation';\n\n<SidebarNavigationItem label="Orders" icon="o-shopping-cart"\n  badge={3} badgeColor="danger" active href="/admin/shop/orders" />`,
  ),
  'sub-navigation': ex(
    () => {
      const [currentUrl, setCurrentUrl] = useState('/admin/shop/products/1/edit');
      return (
        <div style={wrap}>
          <SubNavigation
            items={[
              { label: 'View', icon: 'o-eye', href: '/admin/shop/products/1' },
              { label: 'Edit', icon: 'o-pencil-square', href: '/admin/shop/products/1/edit' },
              { label: 'Variants', icon: 'o-rectangle-stack', href: '/admin/shop/products/1/variants', badge: 4 },
              { label: 'Media', icon: 'o-photo', href: '/admin/shop/products/1/media' },
            ]}
            currentUrl={currentUrl}
            onNavigate={(item) => item.href && setCurrentUrl(item.href)}
          />
        </div>
      );
    },
    `import { SubNavigation } from 'filament-ui-react/components/navigation';\n\n<SubNavigation currentUrl={pathname} items={[\n  { label: 'View', icon: 'o-eye', href: '/admin/shop/products/1' },\n  { label: 'Edit', icon: 'o-pencil-square',\n    href: '/admin/shop/products/1/edit' },\n]} />`,
  ),
  'tenant-menu': ex(
    () => {
      const [tenant, setTenant] = useState<TenantDef>(TENANTS[0]);
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <TenantMenu current={tenant} tenants={TENANTS}
            onSwitch={(next) => setTenant(next)}
            items={[{ label: 'Team settings', icon: 'o-cog-6-tooth' }]}
            registerLabel="New team" />
          <Badge color="gray">Current: {tenant.name}</Badge>
        </div>
      );
    },
    `import { TenantMenu } from 'filament-ui-react/components/navigation';\n\n<TenantMenu current={tenant} tenants={tenants}\n  onSwitch={setTenant} registerLabel="New team" />`,
  ),
  topbar: ex(
    () => {
      const [log, setLog] = useState('Interact with the topbar');
      return (
        <div style={wrap}>
          <div style={{ border: '1px solid var(--role-border)', borderRadius: '0.875rem' }}>
            <Topbar
              logo="Filament"
              items={[
                { label: 'Dashboard', icon: 'o-home', href: '/app' },
                { label: 'Orders', icon: 'o-shopping-cart', href: '/app/orders', badge: 3, badgeColor: 'danger', active: true },
                { label: 'Reports', icon: 'o-chart-bar', href: '/app/reports' },
              ]}
              search={<GlobalSearch groups={SEARCH_GROUPS} />}
              userMenu={<UserMenu user={USER} onLogout={() => setLog('Logout clicked')} />}
              onNavigate={(item) => setLog(`Navigated to ${item.label}`)}
            />
          </div>
          <p style={{ marginTop: '1rem' }}><Badge color="gray">{log}</Badge></p>
        </div>
      );
    },
    `import { GlobalSearch, Topbar, UserMenu }\n  from 'filament-ui-react/components/navigation';\n\n<Topbar logo="Filament" items={topNavigationItems}\n  search={<GlobalSearch groups={groups} />}\n  userMenu={<UserMenu user={user} onLogout={logout} />} />`,
  ),
  'topbar-item': ex(
    () => {
      const [active, setActive] = useState('orders');
      return (
        <ul style={{ display: 'flex', gap: '0.25rem', listStyle: 'none', margin: 0, padding: 0 }}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: 'o-home' },
            { id: 'orders', label: 'Orders', icon: 'o-shopping-cart', badge: 3 },
            { id: 'reports', label: 'Reports', icon: 'o-chart-bar' },
          ].map((item) => (
            <TopbarItem key={item.id} label={item.label} icon={item.icon}
              badge={item.badge} badgeColor="danger" active={active === item.id}
              onClick={() => setActive(item.id)} />
          ))}
        </ul>
      );
    },
    `import { TopbarItem } from 'filament-ui-react/components/navigation';\n\n<TopbarItem label="Orders" icon="o-shopping-cart" badge={3}\n  badgeColor="danger" active href="/app/orders" />`,
  ),
  'user-menu': ex(
    () => {
      const [log, setLog] = useState('Open the menu');
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <UserMenu
            user={USER}
            items={[
              { label: 'Settings', icon: 'o-cog-6-tooth', onClick: () => setLog('Settings clicked') },
              { label: 'Billing', icon: 'o-banknotes', badge: 'Pro', badgeColor: 'success', onClick: () => setLog('Billing clicked') },
            ]}
            onLogout={() => setLog('Logout clicked')}
          />
          <Badge color="gray">{log}</Badge>
        </div>
      );
    },
    `import { UserMenu } from 'filament-ui-react/components/navigation';\n\n<UserMenu user={{ name: 'Jane Cooper', email: 'jane@example.com' }}\n  items={[{ label: 'Settings', icon: 'o-cog-6-tooth', onClick: openSettings }]}\n  onLogout={logout} />`,
  ),
};
