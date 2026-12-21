/**
 * Phase 3 — Navigation Gallery (/gallery/navigation)
 * NAV-001..NAV-009: sidebar assembly/groups/items, topbar + items,
 * user menu, global search (Cmd+K/Ctrl+K), tenant menu, breadcrumbs
 * usage, sub-navigation. Demo shell has NO topbar (NAV-004 §11) — search
 * and user menu live in the sidebar; the app-panel shell shows the topbar.
 * Both themes, light/dark, LTR/RTL.
 *
 * navigation.css is imported here because src/index.css wiring is owned by
 * the app shell; remove this import once index.css includes it.
 */

import { useEffect, useMemo, useState } from 'react';
import {
  GlobalSearch,
  PanelBreadcrumbs,
  Sidebar,
  SubNavigation,
  TenantMenu,
  Topbar,
  UserMenu,
  type GlobalSearchGroupDef,
  type NavigationItemDef,
  type SubNavigationPosition,
  type TenantDef,
} from '../components/navigation';
import { Badge, Button, ButtonGroup, IconButton, Link, Section } from '../components/primitives';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

const USER = {
  name: 'Jane Cooper',
  email: 'jane@example.com',
  avatarUrl: 'https://i.pravatar.cc/80?img=47',
};

const TENANTS: TenantDef[] = [
  { id: 'acme', name: 'Acme Inc' },
  { id: 'globex', name: 'Globex Corporation' },
  { id: 'initech', name: 'Initech' },
];

const SEARCH_GROUPS: GlobalSearchGroupDef[] = [
  {
    label: 'Products',
    results: [
      {
        id: 'product-1',
        title: 'Wireless Headphones',
        icon: 'o-shopping-bag',
        details: { SKU: 'SKU-1001', Price: '$129.00' },
        actions: [{ label: 'Edit', icon: 'o-pencil-square' }],
      },
      {
        id: 'product-2',
        title: 'Mechanical Keyboard',
        icon: 'o-shopping-bag',
        details: { SKU: 'SKU-1002', Price: '$89.00' },
        actions: [{ label: 'Edit', icon: 'o-pencil-square' }],
      },
      {
        id: 'product-3',
        title: 'USB-C Docking Station',
        icon: 'o-shopping-bag',
        details: { SKU: 'SKU-1003', Price: '$199.00' },
      },
    ],
  },
  {
    label: 'Customers',
    results: [
      {
        id: 'customer-1',
        title: 'Jane Cooper',
        icon: 'o-users',
        details: { Email: 'jane@example.com', Orders: '12' },
      },
      {
        id: 'customer-2',
        title: 'Wade Warren',
        icon: 'o-users',
        details: { Email: 'wade@example.com', Orders: '4' },
      },
    ],
  },
  {
    label: 'Orders',
    results: [
      {
        id: 'order-1',
        title: 'Order #1042',
        icon: 'o-shopping-cart',
        details: { Status: 'Processing', Total: '$129.00' },
      },
      {
        id: 'order-2',
        title: 'Order #1043',
        icon: 'o-shopping-cart',
        details: { Status: 'Shipped', Total: '$89.00' },
      },
    ],
  },
  {
    label: 'Pages',
    results: [
      { id: 'page-dashboard', title: 'Dashboard', icon: 'o-home' },
      { id: 'page-settings', title: 'Settings', icon: 'o-cog-6-tooth' },
    ],
  },
];

function navLink(href: string, label: string) {
  return (
    <Link href={href} size="sm">
      {label}
    </Link>
  );
}

export function NavigationGalleryPage() {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => readStoredThemeMode());
  const [dir, setDir] = useState<TextDirection>('ltr');

  const [activeUrl, setActiveUrl] = useState('/admin/orders');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [ordersBadge, setOrdersBadge] = useState(3);
  const [tenant, setTenant] = useState<TenantDef>(TENANTS[0]);
  const [appSidebarCollapsed, setAppSidebarCollapsed] = useState(false);
  const [subNavPosition, setSubNavPosition] = useState<SubNavigationPosition>('start');
  const [subNavUrl, setSubNavUrl] = useState('/admin/products/1/edit');
  const [log, setLog] = useState('Interact with the shells below — actions are logged here.');

  useEffect(() => { applyThemeVariant(themeVariant); }, [themeVariant]);
  useEffect(() => { applyThemeMode(themeMode); }, [themeMode]);
  useEffect(() => { applyTextDirection(dir); }, [dir]);

  // Demo admin manifest (NAV-001 §11): groups Shop/HR/Projects/Blog.
  const demoItems = useMemo<NavigationItemDef[]>(
    () => [
      { label: 'Dashboard', icon: 'o-home', href: '/admin', sort: 1 },
      {
        label: 'Products',
        icon: 'o-shopping-bag',
        href: '/admin/products',
        group: 'Shop',
        sort: 1,
        childItems: [
          { label: 'Categories', href: '/admin/products/categories' },
          { label: 'Tags', href: '/admin/products/tags', badge: '12' },
        ],
      },
      {
        label: 'Orders',
        icon: 'o-shopping-cart',
        activeIcon: 's-shopping-cart',
        href: '/admin/orders',
        group: 'Shop',
        sort: 2,
        // Live-count badge closure (NAV-002 §8).
        badge: () => ordersBadge,
        badgeColor: 'danger',
      },
      { label: 'Customers', icon: 'o-users', href: '/admin/customers', group: 'Shop', sort: 3 },
      { label: 'Employees', icon: 'o-user-group', href: '/admin/employees', group: 'HR', sort: 1 },
      {
        label: 'Departments',
        icon: 'o-building-office',
        href: '/admin/departments',
        group: 'HR',
        sort: 2,
        badge: 'New',
        badgeColor: 'success',
      },
      { label: 'Projects', icon: 'o-folder', href: '/admin/projects', group: 'Projects', sort: 1 },
      { label: 'Tasks', icon: 'o-clipboard-document-list', href: '/admin/tasks', group: 'Projects', sort: 2, badge: 8, badgeColor: 'warning' },
      { label: 'Posts', icon: 'o-document-text', href: '/admin/posts', group: 'Blog', sort: 1 },
      { label: 'Comments', icon: 'o-chat-bubble-left-right', href: '/admin/comments', group: 'Blog', sort: 2, badge: 2 },
      // Hidden via visibility closure (NAV-001 §8) — never rendered.
      { label: 'Secret page', icon: 'o-eye-slash', href: '/admin/secret', group: 'Blog', visible: () => false },
      {
        label: 'Open in new tab',
        icon: 'o-arrow-top-right-on-square',
        href: '/gallery/navigation',
        openUrlInNewTab: true,
        group: 'Blog',
        sort: 3,
      },
    ],
    [ordersBadge],
  );

  const activeLabel =
    demoItems.find((item) => item.href === activeUrl)?.label ??
    demoItems
      .flatMap((item) => item.childItems ?? [])
      .find((item) => item.href === activeUrl)?.label ??
    'Dashboard';

  const handleNavigate = (item: NavigationItemDef) => {
    if (item.href) {
      setActiveUrl(item.href);
    }
    setLog(`Navigated to ${item.label} (${item.href ?? 'no href'})`);
  };

  const subNavItems: NavigationItemDef[] = [
    { label: 'View', icon: 'o-eye', href: '/admin/products/1' },
    { label: 'Edit', icon: 'o-pencil-square', href: '/admin/products/1/edit' },
    { label: 'Variants', icon: 'o-rectangle-stack', href: '/admin/products/1/variants', badge: 4 },
    { label: 'Media', icon: 'o-photo', href: '/admin/products/1/media' },
  ];

  return (
    <div className="min-h-screen bg-fi-body text-fi-text">
      <header className="border-b border-fi-border">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-start justify-between gap-4 px-4 py-6 md:px-6 lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" size="sm">Phase 3 · Navigation (9/9)</Badge>
              {navLink('/gallery/tables', '/gallery/tables (29/29)')}
              {navLink('/gallery/actions', '/gallery/actions (28/28)')}
              {navLink('/gallery', '/gallery (Primitives 28/28)')}
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Component Gallery — Navigation (9/9)
            </h1>
            <p className="text-sm text-fi-muted">
              NAV-001..NAV-009: sidebar (320px / 72px collapsed), groups, items
              with badges and children, topbar (64px), user/tenant menus,
              global search (Cmd+K / Ctrl+K), breadcrumbs, sub-navigation.
              Press Cmd+K or Ctrl+K anywhere on this page.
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
        <p className="rounded-lg border border-fi-border bg-fi-surface px-4 py-3 text-sm text-fi-muted" role="status">
          {log}
        </p>

        <Section
          heading="Demo admin shell — NAV-001/002/003/005/006/008 (no topbar)"
          description="Sidebar only: global search and user menu relocate into the sidebar (NAV-004 §8). Collapse the sidebar (320px → 72px icon-only), collapse groups (persisted), expand Products children, click items to move the active state. Orders badge is a live closure."
        >
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Button size="sm" color="gray" onClick={() => setSidebarCollapsed((value) => !value)}>
              {sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            </Button>
            <Button size="sm" color="gray" onClick={() => setOrdersBadge((value) => value + 1)}>
              Increment Orders badge ({ordersBadge})
            </Button>
          </div>
          <div className="flex h-[36rem] overflow-hidden rounded-xl border border-fi-border bg-fi-body">
            <Sidebar
              items={demoItems}
              groupOrder={['Shop', 'HR', 'Projects', 'Blog']}
              groupDefs={[
                { label: 'Shop', collapsible: true },
                { label: 'HR', collapsible: true },
                { label: 'Projects', collapsible: true, badge: 'Beta', badgeColor: 'info' },
                { label: 'Blog', collapsible: true, defaultCollapsed: false },
              ]}
              currentUrl={activeUrl}
              collapsed={sidebarCollapsed}
              onCollapsedChange={setSidebarCollapsed}
              logo={sidebarCollapsed ? 'F' : 'Filament Demo'}
              header={
                <GlobalSearch
                  groups={SEARCH_GROUPS}
                  trigger={sidebarCollapsed ? 'icon' : 'field'}
                  onSelect={(result, group) =>
                    setLog(`Global search: selected "${result.title}" from ${group.label}`)
                  }
                />
              }
              footer={
                <UserMenu
                  user={USER}
                  variant="sidebar"
                  collapsed={sidebarCollapsed}
                  profileLabel="Profile"
                  profileHref="/admin/profile"
                  onProfile={() => setLog('User menu: profile clicked')}
                  items={[
                    { label: 'Settings', icon: 'o-cog-6-tooth', onClick: () => setLog('User menu: Settings clicked') },
                    { label: 'Billing', icon: 'o-banknotes', badge: 'Pro', badgeColor: 'success', onClick: () => setLog('User menu: Billing clicked') },
                  ]}
                  onLogout={() => setLog('User menu: logout clicked (POST in the original)')}
                />
              }
              onNavigate={handleNavigate}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
              <PanelBreadcrumbs
                resourceLabel={activeLabel}
                resourceHref={activeUrl}
                pageLabel="List"
                onNavigate={(item) => setLog(`Breadcrumb clicked: ${item.label}`)}
              />
              <h2 className="text-xl font-bold tracking-tight">{activeLabel}</h2>
              <p className="text-sm text-fi-muted">
                Active URL: <span className="font-mono">{activeUrl}</span>. The
                Demo admin renders no topbar — this content area starts
                directly beside the sidebar.
              </p>
            </div>
          </div>
        </Section>

        <Section
          heading="App panel shell — NAV-004 topbar + NAV-007 tenant menu"
          description="Demo app panel (sidebar navigation): 64px sticky topbar with desktop collapse chevron + logo at the start and only the avatar user menu at the end (no search/notifications configured, theme switcher inside the user dropdown). The tenant menu is NOT in the topbar — it sits in the sidebar header controls above the divider, dropdown opening bottom-start: switcher list (no check on the current tenant in the source), custom items, then 'New team' register last. Collapse the sidebar from the topbar chevron to see the avatar-only tenant trigger."
        >
          <div className="overflow-hidden rounded-xl border border-fi-border bg-fi-body">
            <Topbar
              onSidebarToggle={() => setLog('Topbar: open sidebar (mobile overlay)')}
              sidebarCollapsed={appSidebarCollapsed}
              onSidebarCollapsedChange={(collapsed) => {
                setAppSidebarCollapsed(collapsed);
                setLog(`Topbar: sidebar ${collapsed ? 'collapsed to 72px rail' : 'expanded'}`);
              }}
              topNavigation={false}
              logo="Filament"
              userMenu={
                <UserMenu
                  user={USER}
                  variant="topbar"
                  profileLabel="Profile"
                  profileHref="/app/profile"
                  onProfile={() => setLog('Topbar user menu: profile clicked')}
                  onLogout={() => setLog('Topbar user menu: logout clicked')}
                />
              }
            />
            <div className="flex h-[24rem]">
              <Sidebar
                items={[
                  { label: 'Settings', icon: 'o-document-text', href: `/app/${tenant.id}/settings`, sort: 0 },
                ]}
                currentUrl={`/app/${tenant.id}/settings`}
                collapsed={appSidebarCollapsed}
                header={
                  <TenantMenu
                    current={tenant}
                    tenants={TENANTS}
                    variant="sidebar"
                    collapsed={appSidebarCollapsed}
                    onSwitch={(next) => {
                      setTenant(next);
                      setLog(`Tenant switched to ${next.name} (tenant-scoped URL /app/${next.id}/…)`);
                    }}
                    registerLabel="New team"
                    onRegister={() => setLog('Tenant menu: New team (register) clicked')}
                    items={[
                      { label: 'Team settings', icon: 'cog-6-tooth', onClick: () => setLog('Tenant menu: Team settings clicked') },
                      { label: 'Billing', icon: 'credit-card', onClick: () => setLog('Tenant menu: Billing clicked') },
                    ]}
                  />
                }
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2 overflow-y-auto p-6">
                <h2 className="text-xl font-bold tracking-tight">Settings</h2>
                <p className="text-sm text-fi-muted">
                  Current tenant: <strong>{tenant.name}</strong>. Switch
                  tenants from the sidebar tenant menu; routes are
                  tenant-scoped (NAV-007 §7). On mobile the topbar shows
                  only the hamburger + avatar, and the tenant menu moves
                  with the sidebar drawer.
                </p>
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-fi-muted">
            Top-navigation variant (not the Demo app panel): only here —
            or with no navigation — does the tenant menu enter the
            topbar, before the nav groups and hidden below lg; the end
            cluster is search, notifications, then the user menu.
          </p>
          <div className="mt-2 overflow-hidden rounded-xl border border-fi-border bg-fi-body">
            <Topbar
              topNavigation
              logo="Filament"
              items={[
                { label: 'Dashboard', icon: 'o-home', href: '/app', onClick: () => setLog('Topbar item: Dashboard') },
                { label: 'Orders', icon: 'o-shopping-cart', href: '/app/orders', badge: ordersBadge, badgeColor: 'danger', active: true },
                { label: 'Reports', icon: 'o-chart-bar', href: '/app/reports', onClick: () => setLog('Topbar item: Reports') },
              ]}
              tenantMenu={
                <TenantMenu
                  current={tenant}
                  tenants={TENANTS}
                  variant="topbar"
                  onSwitch={(next) => {
                    setTenant(next);
                    setLog(`Tenant switched to ${next.name}`);
                  }}
                  registerLabel="New team"
                  onRegister={() => setLog('Tenant menu: New team (register) clicked')}
                />
              }
              search={
                <div className="w-56">
                  <GlobalSearch
                    groups={SEARCH_GROUPS}
                    keyBindings={[]}
                    onSelect={(result, group) =>
                      setLog(`Topbar search: selected "${result.title}" from ${group.label}`)
                    }
                  />
                </div>
              }
              notifications={
                <IconButton
                  icon="o-bell"
                  label="Open notifications"
                  badge="3"
                  onClick={() => setLog('Topbar: notifications trigger clicked (NOTIF-007 slot)')}
                />
              }
              userMenu={
                <UserMenu
                  user={USER}
                  variant="topbar"
                  profileLabel="Profile"
                  profileHref="/app/profile"
                  onLogout={() => setLog('Topbar user menu: logout clicked')}
                />
              }
            />
          </div>
        </Section>

        <Section
          heading="Sub-navigation — NAV-009 (start / end / top)"
          description="Record sub-navigation (View/Edit/relation pages) in each SubNavigationPosition. Active item follows the clicked route."
        >
          <div className="mb-4">
            <ButtonGroup>
              {(['start', 'end', 'top'] as SubNavigationPosition[]).map((position) => (
                <Button
                  key={position}
                  size="sm"
                  color={subNavPosition === position ? 'primary' : 'gray'}
                  pressed={subNavPosition === position}
                  onClick={() => setSubNavPosition(position)}
                >
                  {position}
                </Button>
              ))}
            </ButtonGroup>
          </div>
          <div
            className={`flex gap-6 rounded-xl border border-fi-border bg-fi-body p-6 ${
              subNavPosition === 'top' ? 'flex-col' : 'flex-row'
            }`}
          >
            {subNavPosition !== 'end' && (
              <SubNavigation
                items={subNavItems}
                position={subNavPosition}
                currentUrl={subNavUrl}
                onNavigate={(item) => {
                  if (item.href) setSubNavUrl(item.href);
                  setLog(`Sub-navigation: ${item.label} (${item.href ?? ''})`);
                }}
              />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold">Wireless Headphones</h3>
              <p className="text-sm text-fi-muted">
                Sub-navigation position: <strong>{subNavPosition}</strong> ·
                active route <span className="font-mono">{subNavUrl}</span>
              </p>
            </div>
            {subNavPosition === 'end' && (
              <SubNavigation
                items={subNavItems}
                position={subNavPosition}
                currentUrl={subNavUrl}
                onNavigate={(item) => {
                  if (item.href) setSubNavUrl(item.href);
                  setLog(`Sub-navigation: ${item.label} (${item.href ?? ''})`);
                }}
              />
            )}
          </div>
        </Section>

        <Section
          heading="Global search — NAV-006"
          description="Grouped results with details and per-result actions, filtered as you type. Keyboard: Cmd+K/Ctrl+K opens, ↑/↓ moves, Enter selects, Esc closes. Try searching “wireless”, “jane” or “order”."
        >
          <div className="max-w-md">
            <GlobalSearch
              groups={SEARCH_GROUPS}
              keyBindings={[]}
              placeholder="Search products, customers, orders…"
              onSelect={(result, group) =>
                setLog(`Global search: selected "${result.title}" from ${group.label}`)
              }
            />
          </div>
        </Section>
      </main>
    </div>
  );
}
