/**
 * PANEL-001 — Panel (provider config surface)
 *
 * Spec: 03-components/panels/panel.md
 * §3 fluent configuration object defining an entire admin area: id/path,
 * auth, discovery, navigation, theme, tenancy, notifications, search,
 * middleware. §10 React translation: PanelConfig object +
 * <PanelShell config>, one config per panel (admin/app — §6 multiple
 * panels; demo admin is default, topbar off, Blue/Albert Sans, database
 * notifications, Cmd+K, SPA — §11).
 * §7 states: unauthenticated → login redirect; tenant required →
 * registration redirect. §8: discovery + plugins (HasPlugins).
 *
 * Sidebar / topbar / global-search / user-menu / database-notifications
 * chrome belongs to the navigation & notifications sections (parallel
 * work): PanelShell takes them as slots and imports nothing from
 * src/components/navigation or src/components/widgets. The shell only
 * owns the verified frame values (§5: sidebar 20rem / 4.5rem collapsed,
 * content max-width configurable default null).
 *
 * TODO-VERIFY: exact render-hook names (renderHooks map keys are
 * host-defined until the source list is inspected).
 * TODO-VERIFY: sidebar collapse persistence / mobile behavior — the
 * navigation section owns that interaction; `sidebarCollapsed` here is
 * a controlled frame state only.
 */

import {
  createContext,
  useContext,
  useEffect,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Button } from '../primitives/Button';
import { EmptyState } from '../primitives/EmptyState';
import { panelUrl, type PanelConfig } from './types';

const PanelContext = createContext<PanelConfig | null>(null);

export function PanelProvider({
  config,
  children,
}: {
  config: PanelConfig;
  children?: ReactNode;
}) {
  return (
    <PanelContext.Provider value={config}>{children}</PanelContext.Provider>
  );
}

/** Current panel config, or null outside a PanelProvider/PanelShell. */
export function usePanel(): PanelConfig | null {
  return useContext(PanelContext);
}

export interface PanelShellProps {
  config: PanelConfig;
  children?: ReactNode;
  /** Navigation-section sidebar slot (brand + nav live there). */
  sidebar?: ReactNode;
  /** Topbar slot; suppressed when config.topbar === false. */
  topbar?: ReactNode;
  /** Controlled collapsed frame state (4.5rem, §5). */
  sidebarCollapsed?: boolean;
  /** §7: unauthenticated → login redirect (host performs navigation). */
  authenticated?: boolean;
  onUnauthenticated?: () => void;
  /** §7: tenant required → registration redirect. */
  tenantRequired?: boolean;
  onTenantRequired?: () => void;
  className?: string;
}

export function PanelShell({
  config,
  children,
  sidebar,
  topbar,
  sidebarCollapsed = false,
  authenticated = true,
  onUnauthenticated,
  tenantRequired = false,
  onTenantRequired,
  className = '',
}: PanelShellProps) {
  const loginEnabled = Boolean(config.auth?.login);
  const showLoginRedirect = !authenticated && loginEnabled;
  const showTenantRedirect =
    authenticated && tenantRequired && Boolean(config.tenancy?.enabled);

  useEffect(() => {
    if (showLoginRedirect) onUnauthenticated?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showLoginRedirect]);

  useEffect(() => {
    if (showTenantRedirect) onTenantRequired?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showTenantRedirect]);

  const style = {
    ...(config.sidebarWidth
      ? { '--fi-sidebar-width': config.sidebarWidth }
      : {}),
    ...(config.sidebarCollapsedWidth
      ? { '--fi-sidebar-collapsed-width': config.sidebarCollapsedWidth }
      : {}),
    ...(config.maxContentWidth != null
      ? { '--fi-page-max-width': config.maxContentWidth }
      : {}),
  } as CSSProperties;

  const showSidebar =
    Boolean(sidebar) && config.navigation?.sidebar !== false;
  const showTopbar = Boolean(topbar) && config.topbar !== false;
  const hooks = config.renderHooks ?? {};

  return (
    <PanelProvider config={config}>
      <div
        className={`fi-panel ${sidebarCollapsed ? 'fi-panel-sidebar-collapsed' : ''} ${className}`.trim()}
        style={style}
        data-panel-id={config.id}
      >
        {hooks['body.start']}
        {showSidebar && (
          <aside className="fi-panel-sidebar" aria-label={config.brandName}>
            {sidebar}
          </aside>
        )}
        <div className="fi-panel-main">
          {showTopbar && <div className="fi-panel-topbar">{topbar}</div>}
          <main className="fi-panel-content">
            {hooks['content.start']}
            {showLoginRedirect ? (
              <EmptyState
                heading="Sign in required"
                description="You need to sign in to access this panel."
                icon="o-lock-closed"
                footer={
                  <Button href={panelUrl(config, 'login')}>Sign in</Button>
                }
              />
            ) : showTenantRedirect ? (
              <EmptyState
                heading="Register your team"
                description="A tenant is required before you can continue."
                icon="o-user-group"
                footer={
                  <Button href={panelUrl(config, 'tenant-registration')}>
                    Register
                  </Button>
                }
              />
            ) : (
              children
            )}
            {hooks['content.end']}
          </main>
        </div>
        {hooks['body.end']}
      </div>
    </PanelProvider>
  );
}
