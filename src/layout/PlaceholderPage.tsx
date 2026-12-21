/**
 * Placeholder page rendered inside the Phase 4 shell.
 *
 * Specs: NAVIGATION.md §2 (Welcome heading "Welcome to the
 * Filament Demo!"), DEMO-NAV-001 (labels/routes, Posts record
 * sub-navigation View/Edit/Comments), PAGE_LAYOUTS.md §2-§3
 * (dashboard anatomy), DEMO-PANEL-002 (app panel: only the empty
 * Settings page; do not invent resources/widgets).
 *
 * This proves the layout (page header, breadcrumbs, content
 * container, grid) for every shell route. Phase 6 replaces it
 * with the real Demo resources/pages; no resource data, counts or
 * widgets are invented here.
 */

import { SubNavigation } from '../components/navigation';
import { Button, Section } from '../components/primitives';
import { LayoutGrid, LayoutGridItem, LayoutPage } from './PageLayout';
import type { Navigate } from './router';
import type { PanelLayoutConfig } from './types';

interface ResolvedPage {
  heading: string;
  group?: string;
  href: string;
  isDashboard: boolean;
}

function resolvePage(panel: PanelLayoutConfig, pathname: string): ResolvedPage {
  let best: ResolvedPage | null = null;
  for (const group of panel.navigation) {
    for (const item of group.items) {
      if (!item.href) {
        continue;
      }
      const matches =
        pathname === item.href || pathname.startsWith(`${item.href}/`);
      if (matches && (!best || item.href.length > best.href.length)) {
        best = {
          heading:
            item.id === 'welcome'
              ? 'Welcome to the Filament Demo!'
              : item.label,
          group: group.label,
          href: item.href,
          isDashboard: item.id === 'welcome' || item.href.endsWith('/shop') || item.href.endsWith('/hr'),
        };
      }
    }
  }
  if (best) {
    // Record sub-routes keep the resource heading; Phase 6 owns
    // create/edit/view headings.
    return best;
  }
  const segment = pathname.split('/').filter(Boolean).pop() ?? panel.id;
  const heading = segment
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  return { heading, href: pathname, isDashboard: false };
}

export interface PlaceholderPageProps {
  panel: PanelLayoutConfig;
  pathname: string;
  onNavigate: Navigate;
}

export function PlaceholderPage({
  panel,
  pathname,
  onNavigate,
}: PlaceholderPageProps) {
  const page = resolvePage(panel, pathname);

  const breadcrumbs = [
    {
      label: panel.id === 'admin' ? 'Welcome' : 'App',
      href: panel.basePath,
    },
    ...(page.group ? [{ label: page.group }] : []),
    ...(pathname === panel.basePath ? [] : [{ label: page.heading }]),
  ];

  // Posts record sub-navigation (DEMO-NAV-001 §3): View / Edit /
  // Comments tabs on record pages.
  const postRecord = pathname.match(/^\/admin\/blog\/posts\/([^/]+)/);
  const subNavigation = postRecord ? (
    <SubNavigation
      position="top"
      currentUrl={pathname}
      items={[
        { label: 'View', href: `/admin/blog/posts/${postRecord[1]}` },
        { label: 'Edit', href: `/admin/blog/posts/${postRecord[1]}/edit` },
        {
          label: 'Comments',
          href: `/admin/blog/posts/${postRecord[1]}/comments`,
        },
      ]}
      onNavigate={(item, event) => {
        if (item.href) {
          event.preventDefault();
          onNavigate(item.href);
        }
      }}
    />
  ) : undefined;

  return (
    <LayoutPage
      breadcrumbs={breadcrumbs}
      heading={page.heading}
      subheading={
        page.isDashboard
          ? 'Phase 4 layout shell — dashboard widgets arrive in Phase 6.'
          : undefined
      }
      actions={
        <Button
          color="gray"
          outlined
          icon="o-squares-2x2"
          onClick={() => onNavigate('/gallery')}
        >
          Component gallery
        </Button>
      }
      onNavigate={onNavigate}
      subNavigation={subNavigation}
      subNavigationPosition="top"
    >
      <LayoutGrid columns={{ default: 1, md: 2 }}>
        <LayoutGridItem>
          <Section
            heading="Layout shell"
            description={
              panel.topbar
                ? 'Production defaults: topbar shown, Amber / Inter, tenant menu in the sidebar.'
                : 'Demo admin: no topbar, Blue / Albert Sans, search in the sidebar header, notifications and user menu in the sidebar footer.'
            }
          >
            <p className="fi-layout-placeholder-text">
              Sidebar 320px, collapsed rail 72px on desktop with
              persistence; below lg it becomes an off-canvas drawer
              with overlay. Content is capped at the 7xl width
              (1280px) with 16 / 24 / 32px inline padding.
            </p>
          </Section>
        </LayoutGridItem>
        <LayoutGridItem>
          <Section
            heading="Phase 6 placeholder"
            description="Resources, records and widgets are not part of Phase 4."
          >
            <p className="fi-layout-placeholder-text">
              {panel.globalSearch
                ? 'Press Cmd+K / Ctrl+K for global search over the navigation tree. '
                : ''}
              Dark / light / system mode and RTL toggles live in the{' '}
              {panel.topbar ? 'topbar' : 'sidebar footer'} and are
              wired to the token theme system.
            </p>
          </Section>
        </LayoutGridItem>
      </LayoutGrid>
    </LayoutPage>
  );
}
