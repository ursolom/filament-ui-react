/**
 * Icon — PRIM-012-001
 *
 * Source:
 * - packages/support/resources/views/components/icon.blade.php
 * - packages/support/resources/css/components/icon.css
 * - packages/support/src/Icons/Heroicon.php#L659
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Strategy: Official @heroicons/react v2 per ICONOGRAPHY.md §1 & §5 (no silent lucide substitution).
 * Icons resolve through the generated registry (only referenced
 * glyphs are imported, so bundlers tree-shake the rest); consumers
 * add their own with registerIcons().
 * - Outlined ('o-*' or outlined style) -> 24/outline at any size
 * - Solid -> xs/sm: 16/solid (micro), md: 20/solid (mini), lg/xl/2xl: 24/solid (solid)
 */

import {
  ICON_REGISTRY,
  type HeroiconComponent,
} from './icon-registry';
import {
  resolveHeroiconSet,
  type FilamentIconSize,
  type HeroiconStyle,
} from '../../tokens/icons';

export type { HeroiconComponent };

/**
 * Register additional Heroicons (the built-in registry only ships
 * the icons this library itself uses, so bundles stay small):
 *
 *   import { RocketLaunchIcon } from '@heroicons/react/24/outline';
 *   registerIcons({ outline: { RocketLaunchIcon } });
 *   <Icon name="o-rocket-launch" />
 *
 * Keys are component names (PascalCase + Icon); sets are
 * outline | solid | mini | micro. Registering the same name in a
 * set overrides the built-in glyph.
 */
export function registerIcons(
  icons: Partial<Record<string, Record<string, HeroiconComponent>>>,
): void {
  for (const [set, entries] of Object.entries(icons)) {
    if (!entries) continue;
    ICON_REGISTRY[set] = { ...(ICON_REGISTRY[set] ?? {}), ...entries };
  }
}

export type IconName = string;

export interface IconProps {
  /** Heroicon kebab name (e.g. 'check', 'o-bolt', 'heroicon-m-pencil') or alias key */
  name?: IconName;
  /** Alias lookup key (TODO-VERIFY full registry mapping in Phases 2–4) */
  alias?: string;
  /** Override outline/solid style when bare name is supplied */
  iconStyle?: HeroiconStyle;
  /** IconSize enum: xs (12px), sm (16px), md (20px default), lg (24px), xl (28px), 2xl (32px) */
  size?: FilamentIconSize;
  className?: string;
  'aria-hidden'?: boolean;
  'aria-label'?: string;
}

const ICON_ALIAS_MAP: Record<string, { name: string; style: HeroiconStyle }> = {
  // Example keys verified in ICONOGRAPHY.md §4 (PanelsIconAlias.php) — default glyphs TODO-VERIFY
  'panels::sidebar.collapse-button': { name: 'chevron-left', style: 'outlined' },
  'panels::sidebar.expand-button': { name: 'chevron-right', style: 'outlined' },
  'panels::sidebar.collapse-button.rtl': { name: 'chevron-right', style: 'outlined' },
  'panels::sidebar.expand-button.rtl': { name: 'chevron-left', style: 'outlined' },
  'panels::global-search.field': { name: 'magnifying-glass', style: 'outlined' },
  'panels::pages.dashboard.navigation-item': { name: 'home', style: 'outlined' },
};

function toPascalIconComponentName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^heroicon-[omcs]-/, '')
    .replace(/^o-/, '');
  if (cleaned.endsWith('Icon')) {
    return cleaned;
  }
  const pascal = cleaned
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  return `${pascal}Icon`;
}

function parseIconInput(
  name: string | undefined,
  alias: string | undefined,
  explicitStyle: HeroiconStyle | undefined
): { componentName: string; style: HeroiconStyle } | null {
  if (alias && alias in ICON_ALIAS_MAP) {
    const mapped = ICON_ALIAS_MAP[alias];
    return {
      componentName: toPascalIconComponentName(mapped.name),
      style: explicitStyle ?? mapped.style,
    };
  }
  if (!name) {
    return null;
  }
  let style: HeroiconStyle = explicitStyle ?? 'solid';
  let bare = name;
  if (name.startsWith('heroicon-o-') || name.startsWith('o-')) {
    style = 'outlined';
    bare = name.replace(/^heroicon-o-|^o-/, '');
  } else if (
    name.startsWith('heroicon-m-') ||
    name.startsWith('heroicon-s-') ||
    name.startsWith('heroicon-c-') ||
    name.startsWith('s-') ||
    name.startsWith('m-') ||
    name.startsWith('c-')
  ) {
    // Filament solid/mini/micro prefixes (s-eye, heroicon-s-eye):
    // strip the prefix or SEyeIcon resolves to nothing.
    style = explicitStyle ?? 'solid';
    bare = name.replace(/^heroicon-[msc]-|^[msc]-/, '');
  }
  return { componentName: toPascalIconComponentName(bare), style };
}

function getHeroiconComponent(
  componentName: string,
  style: HeroiconStyle,
  size: FilamentIconSize
): HeroiconComponent | null {
  const set = resolveHeroiconSet(style, size);
  return (
    ICON_REGISTRY[set]?.[componentName] ??
    // A solid name registered only in outline (or vice versa) still
    // renders instead of disappearing.
    ICON_REGISTRY.outline?.[componentName] ??
    ICON_REGISTRY.solid?.[componentName] ??
    null
  );
}

export function Icon({
  name,
  alias,
  iconStyle,
  size = 'md',
  className = '',
  'aria-hidden': ariaHidden = true,
  'aria-label': ariaLabel,
}: IconProps) {
  const parsed = parseIconInput(name, alias, iconStyle);
  const sizeClass = size === 'md' ? '' : `fi-size-${size}`;
  const IconComponent = parsed
    ? getHeroiconComponent(parsed.componentName, parsed.style, size)
    : null;

  if (!IconComponent) {
    return null;
  }

  return (
    <IconComponent
      className={`fi-icon ${sizeClass} ${className}`.trim()}
      aria-hidden={ariaLabel ? undefined : ariaHidden}
      aria-label={ariaLabel}
      role={ariaLabel ? 'img' : undefined}
      data-icon-alias={alias}
    />
  );
}
