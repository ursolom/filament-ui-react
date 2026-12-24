/**
 * Navigation + panels parity (pinned Filament 5a081a5): sidebar
 * list semantics, group rail dropdown, item grouped-border/badge/
 * children rules, sub-navigation forms, panel shell geometry hooks,
 * page header structure, inert-prop fixes, production vs demo
 * theme defaults, and CSS geometry assertions.
 */
import { readFileSync } from 'node:fs';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar } from '../src/components/navigation/Sidebar';
import { SidebarNavigationGroup } from '../src/components/navigation/SidebarNavigationGroup';
import { SidebarNavigationItem } from '../src/components/navigation/SidebarNavigationItem';
import { SubNavigation } from '../src/components/navigation/SubNavigation';
import { Cluster } from '../src/components/panels/Cluster';
import { CreateRecordPage } from '../src/components/panels/CreateRecordPage';
import { DashboardPage } from '../src/components/panels/DashboardPage';
import { ManageRelatedRecordsPage } from '../src/components/panels/ManageRelatedRecordsPage';
import { PanelShell } from '../src/components/panels/Panel';
import { PanelPage } from '../src/components/panels/Page';
import {
  RelationManagers,
} from '../src/components/panels/RelationManager';
import { SimpleLayout } from '../src/components/panels/CustomPage';
import { EmailVerificationPromptPage, RequestPasswordResetPage } from '../src/components/panels/AuthPages';
import { definePanel, PANELS_RENDER_HOOKS } from '../src/components/panels/types';
import { DEFAULT_THEME_VARIANT } from '../src/tokens/theme';

const navCss = readFileSync('src/components/navigation/navigation.css', 'utf8');
const panelsCss = readFileSync('src/components/panels/panels.css', 'utf8');
const tokensCss = readFileSync('src/tokens/tokens.css', 'utf8');

describe('Sidebar / group / item structure', () => {
  it('renders ul.fi-sidebar-nav-groups > li.fi-sidebar-group with items', () => {
    const { container } = render(
      <Sidebar
        currentUrl="/admin/shop/orders"
        groups={[
          { items: [{ label: 'Welcome', icon: 'o-home', href: '/admin' }] },
          {
            label: 'Shop',
            items: [
              { label: 'Orders', icon: 'o-shopping-bag', href: '/admin/shop/orders', badge: 3 },
              { label: 'Products', href: '/admin/shop/products' },
            ],
          },
        ]}
      />,
    );
    const groups = container.querySelectorAll(
      'ul.fi-sidebar-nav-groups > li.fi-sidebar-group',
    );
    expect(groups).toHaveLength(2);
    expect(groups[1]).toHaveAttribute('data-group-label', 'Shop');
    expect(groups[1]).toHaveClass('fi-collapsible');
    const orders = screen.getByRole('link', { name: /Orders/ });
    expect(orders).toHaveClass('fi-sidebar-item-btn');
    expect(orders.closest('li')).toHaveClass(
      'fi-sidebar-item',
      'fi-active',
      'fi-sidebar-item-has-url',
    );
    expect(orders).toHaveAttribute('aria-current', 'page');
    // Iconless item in a labelled group gets the grouped border.
    const products = screen.getByRole('link', { name: 'Products' });
    expect(
      products.querySelector('.fi-sidebar-item-grouped-border-part'),
    ).not.toBeNull();
  });

  it('group collapse persists as JSON array of labels', async () => {
    render(
      <ul>
        <SidebarNavigationGroup
          label="Shop"
          items={[{ label: 'Orders', href: '/orders' }]}
        />
      </ul>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Shop' }));
    expect(
      JSON.parse(localStorage.getItem('filament:sidebar:collapsed_groups')!),
    ).toEqual(['Shop']);
    expect(screen.queryByRole('link', { name: 'Orders' })).not.toBeInTheDocument();
  });

  it('collapsed rail: labelled group with icon becomes dropdown trigger', async () => {
    render(
      <Sidebar
        collapsed
        currentUrl="/orders"
        groups={[
          {
            label: 'Shop',
            icon: 'o-shopping-bag',
            items: [
              { label: 'Orders', href: '/orders', badge: 2 },
              { label: 'Products', href: '/products' },
            ],
          },
          {
            label: 'HR',
            items: [{ label: 'Employees', icon: 'o-users', href: '/employees', badge: 5 }],
          },
        ]}
      />,
    );
    const trigger = screen.getByRole('button', { name: 'Shop' });
    expect(trigger).toHaveClass('fi-sidebar-group-dropdown-trigger-btn');
    // Items are not in the rail until the dropdown opens.
    expect(screen.queryByRole('link', { name: /Orders/ })).not.toBeInTheDocument();
    await userEvent.click(trigger);
    expect(await screen.findByText('Orders')).toBeInTheDocument();
    // Iconless group keeps item icons in rail; badge hidden, no dot.
    const employees = screen.getByRole('link', { name: 'Employees' });
    expect(employees.querySelector('.fi-sidebar-item-badge-ctn')).toBeNull();
    expect(document.querySelector('.fi-sidebar-item-badge-dot')).toBeNull();
  });

  it('item children follow the source rule (no url / active / active child)', () => {
    const { rerender } = render(
      <ul>
        <SidebarNavigationItem
          label="Parent"
          href="/parent"
          currentUrl="/elsewhere"
          childItems={[{ label: 'Child', href: '/parent/child' }]}
        />
      </ul>,
    );
    expect(screen.queryByRole('link', { name: 'Child' })).not.toBeInTheDocument();

    rerender(
      <ul>
        <SidebarNavigationItem
          label="Parent"
          href="/parent"
          currentUrl="/parent/child"
          childItems={[{ label: 'Child', href: '/parent/child' }]}
        />
      </ul>,
    );
    expect(screen.getByRole('link', { name: 'Child' })).toBeInTheDocument();
    expect(
      document.querySelector('ul.fi-sidebar-sub-group-items'),
    ).not.toBeNull();

    rerender(
      <ul>
        <SidebarNavigationItem
          label="Parent"
          childItems={[{ label: 'Child', href: '/parent/child' }]}
        />
      </ul>,
    );
    expect(screen.getByRole('link', { name: 'Child' })).toBeInTheDocument();
  });
});

describe('SubNavigation forms', () => {
  const items = [
    { label: 'View', icon: 'o-eye' as const, href: '/admin/posts/1' },
    { label: 'Edit', icon: 'o-pencil-square' as const, href: '/admin/posts/1/edit' },
  ];

  it('desktop start column is the w-72 sidebar container with groups', () => {
    const { container } = render(
      <SubNavigation
        variant="desktop"
        currentUrl="/admin/posts/1/edit"
        groups={[{ label: 'Post', items }]}
      />,
    );
    expect(
      container.querySelector('.fi-page-sub-navigation-sidebar-ctn'),
    ).not.toBeNull();
    expect(
      container.querySelector('ul.fi-page-sub-navigation-sidebar'),
    ).not.toBeNull();
    expect(screen.getByRole('link', { name: /Edit/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: /View/ })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('top position renders tabs', () => {
    const { container } = render(
      <SubNavigation variant="desktop" position="top" items={items} currentUrl="/admin/posts/1" />,
    );
    expect(container.querySelector('.fi-page-sub-navigation-tabs')).not.toBeNull();
  });

  it('mobile form is a full-width dropdown button with active label', async () => {
    render(
      <SubNavigation variant="mobile" items={items} currentUrl="/admin/posts/1/edit" />,
    );
    const trigger = screen.getByRole('button', { name: /Edit/ });
    expect(trigger).toHaveClass('fi-sub-navigation-mobile-trigger');
    await userEvent.click(trigger);
    expect(await screen.findByText('View')).toBeInTheDocument();
  });
});

describe('Panel shell + page geometry', () => {
  it('definePanel production defaults; demo is explicit opt-in', () => {
    const panel = definePanel({ id: 'admin', path: 'admin' });
    expect(panel.topbar).toBe(true);
    expect(panel.themeVariant).toBe('production');
    expect(panel.colors?.primary).toBe('amber');
    expect(panel.font).toBe('Inter Variable');
    expect(panel.globalSearchKeyBindings).toEqual([]);
    expect(panel.globalSearchFieldKeyBindingSuffix).toBe(false);
    expect(panel.globalSearchDebounceMs).toBe(500);
    expect(panel.databaseNotifications).toBe(false);
    expect(DEFAULT_THEME_VARIANT).toBe('production');

    const demo = definePanel({
      id: 'admin',
      path: 'admin',
      themeVariant: 'demo',
      topbar: false,
      colors: { primary: 'blue' },
      font: 'Albert Sans',
      globalSearchKeyBindings: ['command+k', 'ctrl+k'],
      globalSearchFieldKeyBindingSuffix: true,
      databaseNotifications: true,
    });
    expect(demo.themeVariant).toBe('demo');
    expect(demo.topbar).toBe(false);
  });

  it('PanelShell: topbar above layout, exact render hooks, data-theme', () => {
    const config = definePanel({
      id: 'admin',
      path: 'admin',
      renderHooks: {
        [PANELS_RENDER_HOOKS.bodyStart]: <div>body-start-hook</div>,
        [PANELS_RENDER_HOOKS.contentStart]: <div>content-start-hook</div>,
      },
    });
    const { container } = render(
      <PanelShell
        config={config}
        sidebar={<div>sidebar-slot</div>}
        topbar={<div>topbar-slot</div>}
      >
        <div>page-content</div>
      </PanelShell>,
    );
    const shell = container.querySelector('.fi-panel')!;
    expect(shell).toHaveAttribute('data-theme', 'production');
    const topbar = container.querySelector('.fi-topbar-ctn')!;
    const layout = container.querySelector('.fi-layout')!;
    expect(
      topbar.compareDocumentPosition(layout) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByText('body-start-hook')).toBeInTheDocument();
    expect(screen.getByText('content-start-hook')).toBeInTheDocument();
    expect(container.querySelector('main.fi-main#fi-main-content')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveClass(
      'fi-skip-link',
    );
  });

  it('PanelPage header structure + sub-navigation classes', () => {
    const { container } = render(
      <PanelPage
        heading="Orders"
        subheading="All orders"
        breadcrumbs={[{ label: 'Shop', href: '/shop' }, { label: 'Orders' }]}
        actions={<button type="button">New</button>}
        subNavigation={<div>sub-nav</div>}
        subNavigationPosition="start"
      >
        <div>table</div>
      </PanelPage>,
    );
    expect(container.querySelector('.fi-page')).toHaveClass(
      'fi-page-has-sub-navigation',
      'fi-page-has-sub-navigation-start',
    );
    expect(container.querySelector('.fi-page-header-main-ctn')).not.toBeNull();
    const header = container.querySelector('header.fi-header')!;
    expect(header).toHaveClass('fi-header-has-subheading');
    expect(screen.getByRole('heading', { name: 'Orders' })).toHaveClass(
      'fi-header-heading',
    );
    expect(screen.getByText('All orders')).toHaveClass('fi-header-subheading');
    expect(
      container.querySelector('.fi-header-actions-ctn'),
    ).not.toBeNull();
    expect(container.querySelector('.fi-page-content')).toHaveTextContent('table');
  });

  it('SimpleLayout structure; theme stamps only when known', () => {
    const { container, rerender } = render(
      <SimpleLayout heading="Sign in">
        <div>form</div>
      </SimpleLayout>,
    );
    // No panel/prop: inherit the host theme instead of forcing
    // production (amber login inside the blue demo panel).
    expect(
      container.querySelector('.fi-simple-layout'),
    ).not.toHaveAttribute('data-theme');
    expect(container.querySelector('.fi-simple-main-ctn > main.fi-simple-main')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'Sign in' })).toHaveClass(
      'fi-simple-header-heading',
    );
    rerender(
      <SimpleLayout heading="Sign in" themeVariant="demo">
        <div>form</div>
      </SimpleLayout>,
    );
    expect(container.querySelector('.fi-simple-layout')).toHaveAttribute(
      'data-theme',
      'demo',
    );
  });
});

describe('Inert props now wired', () => {
  it('DashboardPage navigation + separate widget columns', () => {
    const { container } = render(
      <DashboardPage
        navigation={{ navigationLabel: 'Welcome', canAccess: true }}
        widgets={<div>main-widget</div>}
        headerWidgets={<div>header-widget</div>}
        columns={3}
        headerWidgetsColumns={4}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Welcome' })).toBeInTheDocument();
    const grids = container.querySelectorAll('.fi-widget-grid');
    expect(grids).toHaveLength(2);
    const vars = Array.from(grids).map((grid) =>
      (grid as HTMLElement).style.getPropertyValue('--fi-widget-columns'),
    );
    expect(vars).toContain('3');
    expect(vars).toContain('4');
  });

  it('CreateRecordPage redirectTo reaches onSubmit and onRedirect', async () => {
    const onSubmit = vi.fn(async () => {});
    const onRedirect = vi.fn();
    render(
      <CreateRecordPage
        heading="Create order"
        redirectTo="edit"
        onSubmit={onSubmit}
        onRedirect={onRedirect}
        form={<div>fields</div>}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        createAnother: false,
        redirectTo: 'edit',
      }),
    );
    expect(onRedirect).toHaveBeenCalledWith('edit');
  });

  it('ManageRelatedRecordsPage parent/relationship name the page + table', () => {
    render(
      <ManageRelatedRecordsPage
        parent={{ id: 1 }}
        relationship="comments"
        table={{ columns: [{ name: 'body', label: 'Body' }], records: [] }}
      />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Comments' })).toBeInTheDocument();
    expect(document.querySelector('[data-relationship="comments"]')).not.toBeNull();
  });

  it('RelationGroup is one tab stacking its managers', async () => {
    render(
      <RelationManagers
        managers={[
          {
            label: 'Content',
            managers: [
              { id: 'comments', title: 'Comments', content: <div>comments-table</div> },
              { id: 'tags', title: 'Tags', content: <div>tags-table</div> },
            ],
          },
          { id: 'media', title: 'Media', content: <div>media-table</div> },
        ]}
      />,
    );
    // Group tab active by default: both managers stacked.
    expect(screen.getByText('comments-table')).toBeInTheDocument();
    expect(screen.getByText('tags-table')).toBeInTheDocument();
    expect(screen.queryByText('media-table')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Media/ }));
    expect(await screen.findByText('media-table')).toBeInTheDocument();
  });

  it('Cluster fallback column for start, tabs for top', () => {
    const cluster = {
      id: 'shop',
      label: 'Shop',
      items: [
        { id: 'products', label: 'Products', href: '/shop/products' },
        { id: 'orders', label: 'Orders', href: '/shop/orders' },
      ],
    };
    const { container, rerender } = render(
      <Cluster cluster={cluster} activeItemId="orders" />,
    );
    expect(
      container.querySelector('.fi-page-sub-navigation-sidebar-ctn'),
    ).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Orders' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    rerender(
      <Cluster cluster={cluster} activeItemId="orders" subNavigationPosition="top" />,
    );
    expect(container.querySelector('.fi-page-sub-navigation-tabs')).not.toBeNull();
  });
});

describe('Auth copy + resend throttle', () => {
  it('request password reset uses source copy', () => {
    render(<RequestPasswordResetPage loginUrl="/login" />);
    expect(
      screen.getByRole('heading', { name: 'Forgot password?' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send email' })).toBeInTheDocument();
  });

  it('email verification resend throttles after 2 attempts', async () => {
    const onResend = vi.fn(async () => {});
    render(
      <EmailVerificationPromptPage email="a@example.com" onResend={onResend} />,
    );
    expect(
      screen.getByText(/We've sent an email to a@example\.com/),
    ).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Resend it.' });
    await userEvent.click(button);
    expect(await screen.findByText("We've resent the email.")).toBeInTheDocument();
    await userEvent.click(button);
    expect(
      await screen.findByText(/Too many resend attempts/),
    ).toBeInTheDocument();
    expect(onResend).toHaveBeenCalledTimes(2);
  });
});

describe('CSS geometry + demo isolation', () => {
  it('navigation.css carries source dropdown/sub-nav/sidebar geometry', () => {
    expect(navCss).toContain('max-height: 24rem'); // max-h-96
    expect(navCss).toContain('max-width: 24rem'); // topbar sm:max-w-sm
    expect(navCss).toContain('width: 18rem'); // sub-nav w-72
    expect(navCss).not.toContain('width: 14rem');
    expect(navCss).toContain('.fi-sidebar-group-dropdown-trigger-btn');
    expect(navCss).toContain('.fi-global-search-result-group-header');
    expect(navCss).toContain('position: sticky');
    // Modal shell exists only for the icon trigger (collapsed
    // rail); the field trigger stays an anchored dropdown.
    expect(navCss).toContain('.fi-global-search-modal');
    expect(navCss).not.toContain('.fi-global-search-overlay');
  });

  it('panels.css carries source page/layout geometry', () => {
    expect(panelsCss).toContain('.fi-page-header-main-ctn');
    expect(panelsCss).toContain('max-width: var(--fi-page-max-width, 80rem)');
    expect(panelsCss).toContain('.fi-header-subheading');
    expect(panelsCss).toContain('max-width: 42rem'); // subheading max-w-2xl
    expect(panelsCss).toContain('.fi-simple-main-ctn');
    expect(panelsCss).toContain('max-width: 32rem'); // simple max-w-lg
  });

  it('demo measured values are scoped to data-theme=demo', () => {
    // Font comes from the theme token everywhere (demo = Albert Sans,
    // production = Inter) — no hard-coded family in panels.css.
    expect(panelsCss).not.toMatch(/font-family:\s*'(Albert Sans|Inter)/);
    expect(tokensCss).toContain("--font-sans: 'Albert Sans'");
    // Warm tint only under demo.
    const warmIdx = panelsCss.indexOf('oklch(0.985 0.005 85)');
    expect(panelsCss.slice(Math.max(0, warmIdx - 200), warmIdx)).toContain(
      "data-theme='demo'",
    );
    // Tokens: production is :root, demo is the override selector.
    expect(tokensCss).toContain(':root,');
    expect(tokensCss).toContain("[data-theme='demo']");
    expect(tokensCss.indexOf("'Inter Variable'")).toBeLessThan(
      tokensCss.indexOf("'Albert Sans'"),
    );
  });
});
