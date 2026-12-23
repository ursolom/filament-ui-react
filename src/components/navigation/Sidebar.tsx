/**
 * Sidebar — NAV-001 (Navigation Overview assembly)
 *
 * Spec: 03-components/navigation/navigation-overview.md
 * Source: packages/panels/src/Navigation/{NavigationManager,
 * NavigationBuilder}.php, Panel/Concerns/HasNavigation.php.
 *
 * Groups → sidebar rendering (NAV-001 §4): registration order + sort, group
 * order from panel navigationGroups(), visibility closures, active item /
 * parent highlighting (§7/§8). Variants: collapsible sidebar (desktop) /
 * off-canvas (mobile) (§6). Top navigation is the Topbar `items` variant.
 *
 * VERIFIED (NAV-001 §5): width 20rem (320px), collapsed 4.5rem (72px) via
 * --sidebar-width / --sidebar-collapsed-width tokens.
 *
 * Demo admin (NAV-001 §11): sidebar only, topbar(false) — global-search and
 * user-menu triggers relocate into the sidebar header/footer slots
 * (NAV-004 §8). Pass them via `header`/`footer`.
 */

import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Icon } from '../primitives/Icon';
import { SidebarNavigationGroup } from './SidebarNavigationGroup';
import {
  buildNavigationGroups,
  resolveVisibility,
  sortNavigation,
  type NavigationGroupDef,
  type NavigationItemDef,
} from './types';

export interface SidebarProps {
  /** Pre-grouped navigation (NAV-003 groups). */
  groups?: NavigationGroupDef[];
  /** Flat items assembled via buildNavigationGroups (NAV-001 §8). */
  items?: NavigationItemDef[];
  /** Panel navigationGroups() order for flat `items`. */
  groupOrder?: readonly string[];
  groupDefs?: readonly Omit<NavigationGroupDef, 'items'>[];
  currentUrl?: string;
  /** Desktop collapsed (icon-only) state — sidebarCollapsibleOnDesktop(). */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show the desktop collapse toggle (default: when onCollapsedChange set). */
  collapsibleOnDesktop?: boolean;
  /** Mobile off-canvas open state (NAV-001 §6); omit for static rendering. */
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  /** Logo / brand slot. */
  logo?: ReactNode;
  /** Panel has a topbar: sidebar header gets the white/ring mobile
   * treatment and hides at lg (sidebar.css .fi-body-has-topbar). */
  hasTopbar?: boolean;
  /** Panel collapsibleNavigationGroups() setting (default true). */
  collapsibleNavigationGroups?: boolean;
  /** Slot under the logo — e.g. GlobalSearch when topbar(false) (NAV-004 §8). */
  header?: ReactNode;
  /** Footer slot — e.g. UserMenu when topbar(false) (NAV-004 §8). */
  footer?: ReactNode;
  /** Nav landmark label; source: nav[aria-label=Navigation] (SIDEBAR §1). */
  ariaLabel?: string;
  /** Sidebar element id (source: #fi-main-sidebar). Hosts that wrap the
   * sidebar in their own #fi-main-sidebar element omit this. */
  id?: string;
  className?: string;
  onNavigate?: (item: NavigationItemDef, event: MouseEvent) => void;
}

export function Sidebar({
  groups,
  items,
  groupOrder,
  groupDefs,
  currentUrl,
  collapsed = false,
  onCollapsedChange,
  collapsibleOnDesktop,
  mobileOpen,
  onMobileClose,
  logo,
  hasTopbar = false,
  collapsibleNavigationGroups,
  header,
  footer,
  ariaLabel = 'Navigation',
  id,
  className = '',
  onNavigate,
}: SidebarProps) {
  const resolvedGroups = sortNavigation(
    (groups ??
      buildNavigationGroups(items ?? [], groupOrder ?? [], groupDefs ?? [])
    ).filter((group) => resolveVisibility(group.visible)),
  );
  // Single active item: the longest matching href wins, so a parent
  // path (Welcome /admin, Shop Dashboard /admin/shop) does not stay
  // active alongside the resource page under it.
  const activeHref = (() => {
    if (!currentUrl) return undefined;
    const current = currentUrl.split(/[?#]/)[0].replace(/\/$/, '') || '/';
    let best: string | undefined;
    const visit = (item: NavigationItemDef) => {
      const href = item.href?.split(/[?#]/)[0].replace(/\/$/, '');
      if (href && (current === href || current.startsWith(`${href}/`))) {
        if (!best || href.length > best.length) best = href;
      }
      item.childItems?.forEach(visit);
    };
    resolvedGroups.forEach((group) => group.items.forEach(visit));
    return best;
  })();
  // Mobile drawer (PANEL_LAYOUT §3): Esc closes. The shell owns inert /
  // focus-trap / overlay for the rest of the page.
  useEffect(() => {
    if (!mobileOpen || !onMobileClose) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onMobileClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [mobileOpen, onMobileClose]);

  const asideRef = useRef<HTMLElement>(null);
  // Mobile drawer: closed off-canvas sidebar is inert below lg
  // (source binds inert to the hidden state); open drawer traps Tab.
  useEffect(() => {
    const aside = asideRef.current;
    if (!aside || mobileOpen === undefined) return;
    const media = window.matchMedia('(max-width: 63.999rem)');
    const apply = () => {
      if (media.matches && !mobileOpen) {
        aside.setAttribute('inert', '');
      } else {
        aside.removeAttribute('inert');
      }
    };
    apply();
    media.addEventListener('change', apply);
    return () => {
      media.removeEventListener('change', apply);
      aside.removeAttribute('inert');
    };
  }, [mobileOpen]);
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !asideRef.current) return;
      if (!window.matchMedia('(max-width: 63.999rem)').matches) return;
      const focusable = asideRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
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
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [mobileOpen]);

  const showToggle = collapsibleOnDesktop ?? Boolean(onCollapsedChange);
  const isOffCanvas = mobileOpen !== undefined;

  const classes = [
    'fi-sidebar',
    collapsed ? 'fi-collapsed' : '',
    isOffCanvas ? 'fi-off-canvas' : '',
    mobileOpen ? 'fi-open fi-sidebar-open' : '',
    hasTopbar ? 'fi-has-topbar' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      {isOffCanvas && mobileOpen && (
        <button
          type="button"
          className="fi-sidebar-close-overlay fi-sidebar-overlay"
          aria-label="Close sidebar"
          onClick={onMobileClose}
        />
      )}
      <aside ref={asideRef} id={id} className={classes}>
        {(logo || showToggle) && (
          <div className="fi-sidebar-header-ctn">
          <header className="fi-sidebar-header">
            {logo && (
              <div className="fi-sidebar-header-logo-ctn fi-sidebar-logo">
                {logo}
              </div>
            )}
            {showToggle && (
              <button
                type="button"
                className="fi-sidebar-collapse-btn"
                aria-expanded={!collapsed}
                aria-controls={id}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                onClick={() => onCollapsedChange?.(!collapsed)}
              >
                {/* Icon aliases verified in tokens/icons.ts registry examples */}
                <Icon
                  alias={
                    collapsed
                      ? 'panels::sidebar.expand-button'
                      : 'panels::sidebar.collapse-button'
                  }
                  size="lg"
                  className="fi-sidebar-collapse-icon fi-ltr"
                />
                <Icon
                  alias={
                    collapsed
                      ? 'panels::sidebar.expand-button.rtl'
                      : 'panels::sidebar.collapse-button.rtl'
                  }
                  size="lg"
                  className="fi-sidebar-collapse-icon fi-rtl"
                />
              </button>
            )}
          </header>
          </div>
        )}
        {header && (
          <div className="fi-sidebar-header-controls fi-sidebar-header-slot">
            {header}
          </div>
        )}
        <nav className="fi-sidebar-nav" aria-label={ariaLabel}>
          <ul className="fi-sidebar-nav-groups">
            {resolvedGroups.map((group) => (
              <SidebarNavigationGroup
                key={group.id ?? group.label ?? 'default'}
                {...group}
                currentUrl={currentUrl}
                activeHref={activeHref}
                sidebarCollapsed={collapsed}
                collapsibleNavigationGroups={collapsibleNavigationGroups}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </nav>
        {footer && <div className="fi-sidebar-footer">{footer}</div>}
      </aside>
    </>
  );
}
