/**
 * Phase 4 app shell — PANEL_LAYOUT.md §1 verified shell tree.
 *
 * Specs: 02-layout-system/PANEL_LAYOUT.md (LAYOUT-SHELL-001..005,
 * LAYOUT-SIDEBAR-001..009, LAYOUT-TOPBAR-001..006,
 * LAYOUT-CONTENT-001), PANEL_ARCHITECTURE.md §1-§4, SIDEBAR.md,
 * TOPBAR.md, NAVIGATION.md, CONTENT_CONTAINERS.md,
 * RESPONSIVE_LAYOUTS.md; 04-demo-analysis/panels/admin-panel.md
 * (DEMO-PANEL-001), panels/app-panel.md (DEMO-PANEL-002).
 *
 * Tree (no-topbar Demo admin):
 *   skip link -> #fi-main-content            LAYOUT-SHELL-001
 *   sidebar-toggle container (below lg)      LAYOUT-SHELL-002
 *   .fi-layout                               LAYOUT-SHELL-003
 *     sidebar close overlay                  LAYOUT-SIDEBAR-002
 *     sidebar (search header controls, nav,
 *       notifications + user menu footer)    LAYOUT-SIDEBAR-001/005/009
 *     .fi-main-ctn > main.fi-main            LAYOUT-SHELL-004/CONTENT-001
 *   toast stack                              LAYOUT-SHELL-005
 * With a topbar (app panel) the toggle container is replaced by
 * the sticky topbar (LAYOUT-TOPBAR-001) and search / notifications
 * / user menu relocate to its end cluster — placement is derived
 * from panel.topbar per PANEL_ARCHITECTURE §1, never hard-coded.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  GlobalSearch,
  Sidebar,
  TenantMenu,
  Topbar,
  UserMenu,
  type NavigationItemDef,
} from '../components/navigation';
import {
  DatabaseNotificationsBell,
  NotificationProvider,
  ToastViewport,
  useDatabaseNotifications,
} from '../components/notifications';
import { Badge, Icon } from '../components/primitives';
import { applyThemeVariant } from '../tokens/theme';
import { contentContainerClassName } from './PageLayout';
import { ThemeControls } from './ThemeControls';
import { isInternalPath, type Navigate } from './router';
import type {
  PanelLayoutConfig,
  RenderHookSlots,
  ShellChromeData,
} from './types';

/**
 * TODO-VERIFY: sidebar collapse persistence key is not transcribed
 * in the specs (group collapse uses
 * localStorage['filament:sidebar:collapsed_groups'], SIDEBAR §2).
 * This key mirrors that shape, scoped per panel.
 */
function collapsedStorageKey(panelId: string): string {
  return `filament:sidebar:collapsed:${panelId}`;
}

function readStoredCollapsed(panelId: string): boolean {
  try {
    return window.localStorage.getItem(collapsedStorageKey(panelId)) === '1';
  } catch {
    return false;
  }
}

const DESKTOP_QUERY = '(min-width: 64rem)';

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia(DESKTOP_QUERY).matches
      : true,
  );
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setIsDesktop(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

/**
 * Official brand wordmark (~120x27): lowercase "filament" with a
 * dotted ı. Gradient stops are themed in layout.css — amber/orange
 * gradient in dark mode, dark olive in light mode. textLength pins
 * the rendered width to the measured 120px box regardless of font
 * fallback metrics (the previous 102x26 svg shrank to ~75x19).
 */
function BrandWordmark() {
  const gradientId = `fi-brand-gradient-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      className="fi-layout-brand-wordmark"
      viewBox="0 0 120 27"
      width="120"
      height="27"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" className="fi-brand-logo-stop-start" />
          <stop offset="100%" className="fi-brand-logo-stop-end" />
        </linearGradient>
      </defs>
      <text
        x="0"
        y="23"
        textLength="105"
        lengthAdjust="spacingAndGlyphs"
        fontSize="27"
        fontWeight="700"
        letterSpacing="-0.5"
        fill={`url(#${gradientId})`}
        fontFamily="'Albert Sans', ui-sans-serif, system-ui, sans-serif"
      >
        f&#305;lament
      </text>
      <circle cx="15" cy="5" r="2.6" className="fi-brand-logo-dot" />
    </svg>
  );
}

export interface AppShellProps {
  panel: PanelLayoutConfig;
  pathname: string;
  onNavigate: Navigate;
  chrome: ShellChromeData;
  /** Named render-hook slots (see types.ts RenderHookSlots). */
  slots?: RenderHookSlots;
  children?: ReactNode;
}

export function AppShell({
  panel,
  pathname,
  onNavigate,
  chrome,
  slots = {},
  children,
}: AppShellProps) {
  const isDesktop = useIsDesktop();
  const [collapsed, setCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? readStoredCollapsed(panel.id) : false,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarWrapRef = useRef<HTMLDivElement>(null);
  const mainCtnRef = useRef<HTMLDivElement>(null);
  const topbarCtnRef = useRef<HTMLDivElement>(null);
  const skipLinkRef = useRef<HTMLAnchorElement>(null);

  const localNotifications = useDatabaseNotifications({
    initialItems: chrome.notifications ?? [],
    pollInterval: null,
  });
  // Phase 6: store-backed controlled notifications when handlers given.
  const notifications = chrome.notificationHandlers
    ? {
        items: [...(chrome.notifications ?? [])],
        loading: false,
        markAsRead: chrome.notificationHandlers.markAsRead,
        markAsUnread: () => undefined,
        markAllAsRead: chrome.notificationHandlers.markAllAsRead,
        removeNotification: chrome.notificationHandlers.remove,
        clearNotifications: chrome.notificationHandlers.clearAll,
      }
    : localNotifications;

  // The collapsed 72px rail is a desktop state (SIDEBAR §2:
  // lg:w-(--sidebar-collapsed-width)); the mobile drawer is always
  // the full 320px with labels.
  const effectiveCollapsed =
    collapsed && isDesktop && panel.sidebarCollapsibleOnDesktop;
  const mobileSidebarOpen = mobileOpen && !isDesktop;

  // Per-panel theme variant: admin Demo Blue/Albert Sans, app
  // production Amber/Inter (PANEL_ARCHITECTURE §2 asymmetry).
  useEffect(() => {
    applyThemeVariant(panel.themeVariant);
  }, [panel.themeVariant]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        collapsedStorageKey(panel.id),
        collapsed ? '1' : '0',
      );
    } catch {
      // Storage unavailable — collapse still applies this session.
    }
  }, [collapsed, panel.id]);

  // SPA navigation closes the mobile drawer.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isDesktop) {
      setMobileOpen(false);
    }
  }, [isDesktop]);

  // Mobile-open state (PANEL_LAYOUT §3): main + topbar + skip link
  // inert, Esc closes, focus trapped in the sidebar, initial focus
  // to the navigation.
  useEffect(() => {
    const inertTargets = [
      mainCtnRef.current,
      topbarCtnRef.current,
      skipLinkRef.current,
    ];
    for (const target of inertTargets) {
      if (target) {
        (target as HTMLElement & { inert: boolean }).inert =
          mobileSidebarOpen;
      }
    }
    if (!mobileSidebarOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const sidebar = sidebarWrapRef.current?.querySelector('aside');
    sidebar
      ?.querySelector<HTMLElement>('nav a, nav button, button, a')
      ?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !sidebar) {
        return;
      }
      const focusable = Array.from(
        sidebar.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileSidebarOpen]);

  const navigateItem = (item: NavigationItemDef, event: MouseEvent) => {
    if (item.href && isInternalPath(item.href)) {
      event.preventDefault();
      onNavigate(item.href);
    }
  };

  // SPA mode (admin spa()): same-origin anchor clicks anywhere in
  // the shell navigate in-place instead of reloading.
  const interceptAnchors = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const anchor = (event.target as HTMLElement).closest('a');
    const href = anchor?.getAttribute('href');
    if (
      anchor &&
      href &&
      isInternalPath(href) &&
      anchor.target !== '_blank' &&
      !anchor.hasAttribute('download')
    ) {
      event.preventDefault();
      onNavigate(href);
    }
  };

  const brand = (
    <button
      type="button"
      className="fi-layout-brand"
      aria-label={`${panel.brandName} home`}
      onClick={() => onNavigate(panel.basePath)}
    >
      {/* Official logo is the lowercase filament wordmark (~120x27);
          the collapsed rail keeps only its initial. */}
      <BrandWordmark />
      <span className="fi-layout-brand-initial" aria-hidden="true">
        f
      </span>
    </button>
  );

  const globalSearch = panel.globalSearch ? (
    <GlobalSearch
      groups={chrome.searchGroups ?? []}
      trigger={effectiveCollapsed && !panel.topbar ? 'icon' : 'field'}
      keyBindings={['command+k', 'ctrl+k']}
      showKeyBindingSuffix
      onSelect={(result) => {
        if (result.href && isInternalPath(result.href)) {
          onNavigate(result.href);
        }
      }}
    />
  ) : null;

  const databaseNotifications = panel.databaseNotifications ? (
    <DatabaseNotificationsBell
      items={notifications.items}
      loading={notifications.loading}
      onMarkAsRead={notifications.markAsRead}
      onMarkAsUnread={notifications.markAsUnread}
      onMarkAllAsRead={notifications.markAllAsRead}
      onRemove={notifications.removeNotification}
      onClearAll={notifications.clearNotifications}
      trigger={
        panel.topbar
          ? undefined
          : ({ unreadCount, onClick }) => (
              // Sidebar footer trigger (SIDEBAR §2): full-width row,
              // label like a nav item, unread badge at the end.
              <button
                type="button"
                className="fi-layout-db-notifications-btn"
                aria-label="Open notifications"
                title={effectiveCollapsed ? 'Notifications' : undefined}
                onClick={onClick}
              >
                <Icon name="o-bell" size="md" />
                {!effectiveCollapsed && (
                  <span className="fi-layout-db-notifications-label">
                    Notifications
                  </span>
                )}
                {/* Badge count comes from the notifications data
                    (unreadCount = items with readAt === null in
                    DatabaseNotificationsBell), never hard-coded. */}
                {unreadCount > 0 && (
                  <Badge
                    color="primary"
                    size="sm"
                    className="fi-layout-db-notifications-badge"
                  >
                    {unreadCount}
                  </Badge>
                )}
              </button>
            )
      }
    />
  ) : null;

  const userMenu = (
    <UserMenu
      user={chrome.user}
      items={chrome.userMenuItems ?? []}
      variant={panel.topbar ? 'topbar' : 'sidebar'}
      collapsed={effectiveCollapsed && !panel.topbar}
      // Theme switcher lives inside the user-menu dropdown
      // (user-menu.blade.php), never in the topbar/sidebar chrome.
      themeSwitcher={<ThemeControls collapsed />}
      onLogout={chrome.onLogout ?? (() => onNavigate('/gallery'))}
    />
  );

  const tenantMenu =
    panel.tenancy && chrome.currentTenant ? (
      <TenantMenu
        current={chrome.currentTenant}
        tenants={chrome.tenants ?? [chrome.currentTenant]}
        variant="sidebar"
        collapsed={effectiveCollapsed}
        registerLabel="New team"
        onRegister={() => onNavigate('/app/new')}
        onSwitch={(tenant) =>
          onNavigate(tenant.href ?? `/app/${tenant.id}/settings`)
        }
      />
    ) : null;

  // Sidebar header controls (LAYOUT-SIDEBAR-005). Verified at the
  // pinned SHA: with sidebar navigation the tenant menu lives here
  // (sidebar.blade.php; tenant-menu.css mx-4 mt-3), NOT in the
  // topbar — it only enters the topbar under top navigation / no
  // navigation (topbar.blade.php). The app panel is sidebar-nav.
  const sidebarHeaderControls =
    tenantMenu || (!panel.topbar && globalSearch) ? (
      <div className="fi-layout-sidebar-header-controls">
        {slots.sidebarStart}
        {tenantMenu}
        {!panel.topbar && globalSearch}
      </div>
    ) : (
      slots.sidebarStart
    );

  // Sidebar footer (LAYOUT-SIDEBAR-009): database notifications +
  // user menu when they live in the sidebar.
  // No Collapse row in the footer (official footer is notifications +
  // user menu only); the desktop collapse toggle lives in the sidebar
  // header next to the logo (Sidebar collapsibleOnDesktop below).
  const sidebarFooter = !panel.topbar ? (
    <div className="fi-layout-sidebar-footer">
      {databaseNotifications}
      {userMenu}
      {slots.sidebarEnd}
    </div>
  ) : (
    slots.sidebarEnd
  );

  return (
    <NotificationProvider>
      <div
        className="fi-layout-shell"
        data-panel-id={panel.id}
        data-has-navigation="true"
        data-has-topbar={panel.topbar || undefined}
        data-sidebar-collapsed={effectiveCollapsed || undefined}
        onClickCapture={interceptAnchors}
      >
        {slots.bodyStart}
        <a
          ref={skipLinkRef}
          href="#fi-main-content"
          className="fi-layout-skip-link"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById('fi-main-content')?.focus();
          }}
        >
          Skip to content
        </a>

        {panel.topbar ? (
          <div ref={topbarCtnRef} className="fi-layout-topbar-ctn">
            <Topbar
              onSidebarToggle={() => setMobileOpen(true)}
              mobileSidebarOpen={mobileSidebarOpen}
              onSidebarClose={() => setMobileOpen(false)}
              sidebarCollapsed={effectiveCollapsed}
              onSidebarCollapsedChange={
                panel.sidebarCollapsibleOnDesktop ? setCollapsed : undefined
              }
              collapsibleOnDesktop={panel.sidebarCollapsibleOnDesktop}
              // Sidebar navigation: tenant menu stays in the sidebar
              // header controls; end cluster is search / notifications
              // / user menu only (topbar.blade.php).
              topNavigation={false}
              logo={brand}
              currentUrl={pathname}
              search={globalSearch}
              notifications={databaseNotifications}
              userMenu={userMenu}
              startSlot={slots.topbarStart}
              endSlot={slots.topbarEnd}
              onNavigate={navigateItem}
            />
          </div>
        ) : null}

        <div className="fi-layout">
          <div
            ref={sidebarWrapRef}
            id="fi-main-sidebar"
            className="fi-layout-sidebar-wrap"
          >
            <Sidebar
              groups={panel.navigation}
              currentUrl={pathname}
              collapsed={effectiveCollapsed}
              onCollapsedChange={
                panel.sidebarCollapsibleOnDesktop ? setCollapsed : undefined
              }
              collapsibleOnDesktop={
                panel.sidebarCollapsibleOnDesktop && !panel.topbar
              }
              mobileOpen={mobileOpen}
              onMobileClose={() => setMobileOpen(false)}
              logo={brand}
              header={sidebarHeaderControls}
              footer={sidebarFooter}
              ariaLabel="Navigation"
              onNavigate={navigateItem}
            />
          </div>

          <div ref={mainCtnRef} className="fi-layout-main-ctn">
            {!panel.topbar && (
              <div className="fi-layout-sidebar-toggle-btn-ctn">
                <button
                  type="button"
                  className="fi-layout-sidebar-toggle-btn"
                  aria-label="Open sidebar"
                  aria-controls="fi-main-sidebar"
                  aria-expanded={mobileOpen}
                  onClick={() => setMobileOpen(true)}
                >
                  <Icon name="o-bars-3" size="lg" />
                </button>
              </div>
            )}
            <main
              id="fi-main-content"
              tabIndex={-1}
              className={contentContainerClassName(panel.maxContentWidth)}
            >
              {slots.contentStart}
              {children}
              {slots.contentEnd}
            </main>
          </div>
        </div>

        {/* Toast stack at shell root, outside main (LAYOUT-SHELL-005). */}
        <ToastViewport />
        {slots.bodyEnd}
      </div>
    </NotificationProvider>
  );
}
