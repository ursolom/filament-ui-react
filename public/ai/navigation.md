# Navigation components

12 components. Install the category with
`npx filament-ui-react add navigation` or import from
`filament-ui-react/components/navigation`.

- [BreadcrumbsUsage](/ai/breadcrumbs-usage.md) — Breadcrumbs Usage navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).
- [GlobalSearch](/ai/global-search.md) — Field suffix from the first key binding, mirroring globalSearchFieldKeyBindingSuffix: Mac glyphs (⌘ ⌃ ⌥ ⇧), otherwise meta/alt words, uppercased.
- [MenuItemList](/ai/menu-item-list.md) — Shared by UserMenu (userMenuItems) and TenantMenu (tenantMenuItems): label, icon, url, color, badge, visibility,). Dropdown chrome is the support Dropdown primitive;
- [PanelBreadcrumbs](/ai/panel-breadcrumbs.md) — Panel Breadcrumbs navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).
- [Sidebar](/ai/sidebar.md) — Sidebar navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).
- [SidebarNavigationGroup](/ai/sidebar-navigation-group.md) — Persisted collapsed groups: localStorage ['filament:sidebar:collapsed_groups'] holds a JSON array of group default; the Alpine sidebar store toggles labels in the array). Sub-navigation groups persist under a `sub_navigation_` label
- [SidebarNavigationItem](/ai/sidebar-navigation-item.md) — Sidebar Navigation Item navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).
- [SubNavigation](/ai/sub-navigation.md) — Sub Navigation navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).
- [TenantMenu](/ai/tenant-menu.md) — Tenant Menu navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).
- [Topbar](/ai/topbar.md) — Topbar + TopbarItem — resources/css/components/topbar.css. nav.fi-topbar[aria-label=Topbar] inside sticky.fi-topbar-ctn ├─ TOPBAR_START hook ├─ [navigation] open (bars-3) / close (x-mark) icon-buttons, lg
- [TopbarItem](/ai/topbar-item.md) — Topbar + TopbarItem — resources/css/components/topbar.css. nav.fi-topbar[aria-label=Topbar] inside sticky.fi-topbar-ctn ├─ TOPBAR_START hook ├─ [navigation] open (bars-3) / close (x-mark) icon-buttons, lg
- [UserMenu](/ai/user-menu.md) — User Menu navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).
