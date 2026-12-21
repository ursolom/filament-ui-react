/**
 * Phase 4 layout barrel.
 *
 * Specs: 02-layout-system/ (PANEL_ARCHITECTURE, PANEL_LAYOUT,
 * SIDEBAR, TOPBAR, NAVIGATION, PAGE_HEADERS, BREADCRUMBS,
 * CONTENT_CONTAINERS, GRID_AND_COLUMNS, PAGE_LAYOUTS,
 * RESPONSIVE_LAYOUTS) + 04-demo-analysis/DEMO_ARCHITECTURE.md,
 * DEMO_NAVIGATION_MAP.md (DEMO-NAV-001), panels/ (DEMO-PANEL-001/002).
 *
 * Styles: layout.css (token vars only), imported once by
 * src/index.css.
 */

export { AppShell, type AppShellProps } from './AppShell';
export {
  ContentContainer,
  LayoutBreadcrumbs,
  LayoutGrid,
  LayoutGridItem,
  LayoutPage,
  LayoutPageHeader,
  SimpleLayout,
  contentContainerClassName,
  type ContentContainerProps,
  type LayoutBreadcrumbsProps,
  type LayoutBreakpoint,
  type LayoutColumnSpan,
  type LayoutColumns,
  type LayoutGridItemProps,
  type LayoutGridProps,
  type LayoutPageHeaderProps,
  type LayoutPageProps,
  type LayoutSubNavigationPosition,
  type SimpleLayoutProps,
} from './PageLayout';
export {
  adminNavigation,
  adminPanelLayout,
  buildAppPanelLayout,
  placeholderChromeData,
  searchGroupsFromNavigation,
} from './panels';
export { PlaceholderPage, type PlaceholderPageProps } from './PlaceholderPage';
export {
  isInternalPath,
  panelIdForPath,
  tenantIdForPath,
  usePathname,
  type Navigate,
} from './router';
export { ThemeControls, type ThemeControlsProps } from './ThemeControls';
export { MotionControls } from './MotionControls';
export {
  applyMotionMode,
  initSharedElementMorph,
  initSlidingIndicators,
  navDirection,
  withThemeTransition,
  isSmoothActive,
  prefersReducedMotion,
  readStoredMotionMode,
  useMotionMode,
  withPageTransition,
  MOTION_STORAGE_KEY,
  type MotionMode,
  type NavDirection,
} from './motion';
export type {
  ContentWidth,
  LayoutPanelId,
  PanelLayoutConfig,
  RenderHookSlotName,
  RenderHookSlots,
  ShellChromeData,
} from './types';
