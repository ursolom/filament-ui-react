/**
 * Icon Strategy & Alias Registry Contract — ICONOGRAPHY.md §1, §4, §5
 *
 * Official Heroicons v2 (@heroicons/react):
 * - Outlined name  -> outline set (24px viewBox) at any size (heroicon-o-*)
 * - Solid name     -> xs/sm: micro (16px, heroicon-c-*)
 *                     md:    mini  (20px, heroicon-m-*)
 *                     lg+:   solid (24px, heroicon-s-*)
 *
 * Source: packages/support/src/Icons/Heroicon.php#L659 — VERIFIED — SOURCE CONFIRMED
 * No silent lucide-react substitution.
 */

export type FilamentIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type HeroiconStyle = 'outlined' | 'solid';
export type HeroiconSet = 'outline' | 'micro' | 'mini' | 'solid';

export function resolveHeroiconSet(
  style: HeroiconStyle,
  size: FilamentIconSize
): HeroiconSet {
  if (style === 'outlined') {
    return 'outline';
  }
  if (size === 'xs' || size === 'sm') {
    return 'micro';
  }
  if (size === 'md') {
    return 'mini';
  }
  return 'solid';
}

export const ICON_SIZE_CLASSES: Record<FilamentIconSize, string> = {
  xs: 'size-3', // TOKEN-ICON-XS (12px)
  sm: 'size-4', // TOKEN-ICON-SM (16px)
  md: 'size-5', // TOKEN-ICON-MD (20px, default)
  lg: 'size-6', // TOKEN-ICON-LG (24px)
  xl: 'size-7', // TOKEN-ICON-XL (28px)
  '2xl': 'size-8', // TOKEN-ICON-2XL (32px)
};

/**
 * Example icon aliases with default glyphs verified at the pinned
 * call sites (5a081a5): sidebar.blade.php expand/collapse buttons,
 * global-search.blade.php prefix icon, Pages/Dashboard.php
 * navigation icon. Full alias registry remains component scope.
 */
export interface IconAliasEntry {
  alias: string;
  registry: string;
  heroiconName: string;
  style: HeroiconStyle;
  status: 'VERIFIED_ALIAS_KEY' | 'HOST_REGISTERED'; // host aliases are unverifiable upstream by definition
  note: string;
}

export const VERIFIED_ICON_ALIAS_EXAMPLES: readonly IconAliasEntry[] = [
  {
    alias: 'panels::sidebar.collapse-button',
    registry: 'PanelsIconAlias',
    heroiconName: 'OutlinedChevronLeft',
    style: 'outlined',
    status: 'VERIFIED_ALIAS_KEY',
    note: 'sidebar.blade.php collapse btn (LTR); RTL swaps to ChevronRight',
  },
  {
    alias: 'panels::sidebar.expand-button',
    registry: 'PanelsIconAlias',
    heroiconName: 'OutlinedChevronRight',
    style: 'outlined',
    status: 'VERIFIED_ALIAS_KEY',
    note: 'sidebar.blade.php expand btn (LTR); RTL swaps to ChevronLeft',
  },
  {
    alias: 'panels::sidebar.collapse-button.rtl',
    registry: 'PanelsIconAlias',
    heroiconName: 'OutlinedChevronRight',
    style: 'outlined',
    status: 'VERIFIED_ALIAS_KEY',
    note: 'sidebar.blade.php collapse btn RTL variant',
  },
  {
    alias: 'panels::sidebar.expand-button.rtl',
    registry: 'PanelsIconAlias',
    heroiconName: 'OutlinedChevronLeft',
    style: 'outlined',
    status: 'VERIFIED_ALIAS_KEY',
    note: 'sidebar.blade.php expand btn RTL variant',
  },
  {
    alias: 'panels::global-search.field',
    registry: 'PanelsIconAlias',
    heroiconName: 'MagnifyingGlass',
    style: 'solid',
    status: 'VERIFIED_ALIAS_KEY',
    note: 'global-search.blade.php prefix-icon (solid Heroicon)',
  },
  {
    alias: 'panels::pages.dashboard.navigation-item',
    registry: 'PanelsIconAlias',
    heroiconName: 'OutlinedHome',
    style: 'outlined',
    status: 'VERIFIED_ALIAS_KEY',
    note: 'Dashboard.php: OutlinedHome sidebar nav, Home top navigation',
  },
] as const;

export const ICON_ALIAS_REGISTRIES = [
  'PanelsIconAlias',
  'SupportIconAlias',
  'ActionsIconAlias',
  'FormsIconAlias',
  'InfolistsIconAlias',
  'NotificationsIconAlias',
  'TablesIconAlias',
  'WidgetsIconAlias',
  'SchemasIconAlias / SchemaIconAlias',
  'QueryBuilderIconAlias',
  'DemoIconAlias',
] as const;
