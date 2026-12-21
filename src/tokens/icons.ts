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
 * Documented example icon aliases verified in ICONOGRAPHY.md §4
 * (PanelsIconAlias.php). Full alias->default-icon mapping is component-section
 * scope (TODO-VERIFY in Phases 2–4).
 */
export interface IconAliasEntry {
  alias: string;
  registry: string;
  heroiconName: string;
  style: HeroiconStyle;
  status: 'VERIFIED_ALIAS_KEY' | 'TODO-VERIFY';
  note: string;
}

export const VERIFIED_ICON_ALIAS_EXAMPLES: readonly IconAliasEntry[] = [
  {
    alias: 'panels::sidebar.collapse-button',
    registry: 'PanelsIconAlias',
    heroiconName: 'TODO-VERIFY',
    style: 'outlined',
    status: 'TODO-VERIFY',
    note: 'Key verified (ICONOGRAPHY.md §4); default glyph confirmed in Phase 4 sidebar spec',
  },
  {
    alias: 'panels::sidebar.expand-button',
    registry: 'PanelsIconAlias',
    heroiconName: 'TODO-VERIFY',
    style: 'outlined',
    status: 'TODO-VERIFY',
    note: 'Key verified (ICONOGRAPHY.md §4); default glyph confirmed in Phase 4 sidebar spec',
  },
  {
    alias: 'panels::sidebar.collapse-button.rtl',
    registry: 'PanelsIconAlias',
    heroiconName: 'TODO-VERIFY',
    style: 'outlined',
    status: 'TODO-VERIFY',
    note: 'RTL variant key verified (ICONOGRAPHY.md §4)',
  },
  {
    alias: 'panels::sidebar.expand-button.rtl',
    registry: 'PanelsIconAlias',
    heroiconName: 'TODO-VERIFY',
    style: 'outlined',
    status: 'TODO-VERIFY',
    note: 'RTL variant key verified (ICONOGRAPHY.md §4)',
  },
  {
    alias: 'panels::global-search.field',
    registry: 'PanelsIconAlias',
    heroiconName: 'TODO-VERIFY',
    style: 'outlined',
    status: 'TODO-VERIFY',
    note: 'Key verified (ICONOGRAPHY.md §4); default glyph confirmed in Phase 4 global-search spec',
  },
  {
    alias: 'panels::pages.dashboard.navigation-item',
    registry: 'PanelsIconAlias',
    heroiconName: 'TODO-VERIFY',
    style: 'outlined',
    status: 'TODO-VERIFY',
    note: 'Key verified (ICONOGRAPHY.md §4); default glyph confirmed in Phase 4 navigation spec',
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
