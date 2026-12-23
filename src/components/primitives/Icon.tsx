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
 * Icons resolve through a runtime registry that starts (almost)
 * empty: every library module registers exactly the glyphs it
 * hard-codes (generated blocks, scripts/generate-icon-registry.mjs),
 * so importing Button no longer bundles ~100 Heroicons. Names a
 * consumer passes in (icon="o-bolt") are theirs to register with
 * registerIcons(), or opt into every library glyph at once via
 * `import 'filament-ui-react/icons'`.
 * - Outlined ('o-*' or outlined style) -> 24/outline at any size
 * - Solid -> xs/sm: 16/solid (micro), md: 20/solid (mini), lg/xl/2xl: 24/solid (solid)
 */

import type { ComponentType, ExoticComponent, SVGProps } from 'react';
import {
  ChevronLeftIcon as OutlineChevronLeftIcon,
  ChevronRightIcon as OutlineChevronRightIcon,
  HomeIcon as OutlineHomeIcon,
  MagnifyingGlassIcon as OutlineMagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import {
  resolveHeroiconSet,
  type FilamentIconSize,
  type HeroiconStyle,
} from '../../tokens/icons';

/**
 * Any icon component that renders an `<svg>` and accepts the usual
 * SVG props (`className`, `aria-hidden`, …). Heroicons are the
 * default, but Lucide, Tabler, Phosphor, react-icons and hand-written
 * SVG components all fit: most of those ship `forwardRef` (exotic)
 * components with a few extra optional props (`size`, `strokeWidth`),
 * which is why the exotic form is part of the union. The `fi-icon`
 * class sizes the glyph, so a library's own default width/height
 * attributes do not fight the Filament size scale.
 */
export type IconComponent =
  | ComponentType<SVGProps<SVGSVGElement>>
  | ExoticComponent<SVGProps<SVGSVGElement>>;

/** Back-compat alias: the registry has always accepted any SVG icon. */
export type HeroiconComponent = IconComponent;

/**
 * Runtime glyph registry, keyed by set then component name.
 * Seeded only with the alias-map glyphs below; library modules
 * add their own hard-coded glyphs via registerIcons() as they are
 * imported, and consumers add theirs the same way.
 */
const ICON_REGISTRY: Record<string, Record<string, IconComponent>> = {
  outline: {
    ChevronLeftIcon: OutlineChevronLeftIcon,
    ChevronRightIcon: OutlineChevronRightIcon,
    HomeIcon: OutlineHomeIcon,
    MagnifyingGlassIcon: OutlineMagnifyingGlassIcon,
  },
};

/**
 * Register additional Heroicons. Library components register the
 * glyphs they hard-code themselves; any other name you pass to
 * Icon/Button/… must be registered here (or import the opt-in
 * 'filament-ui-react/icons' entry, which registers every glyph
 * the library references):
 *
 *   import { RocketLaunchIcon } from '@heroicons/react/24/outline';
 *   registerIcons({ outline: { RocketLaunchIcon } });
 *   <Icon name="o-rocket-launch" />
 *
 * Keys are component names (PascalCase + Icon); sets are
 * outline | solid | mini | micro. Registering the same name in a
 * set overrides the built-in glyph.
 *
 * The value can come from any icon package — map it onto the
 * Filament/Heroicon name you pass around your app:
 *
 *   import { Rocket } from 'lucide-react';
 *   import { IconRocket } from '@tabler/icons-react';
 *   registerIcons({ outline: {
 *     RocketLaunchIcon: Rocket,   // <Icon name="o-rocket-launch" />
 *     BeakerIcon: IconRocket,     // <Icon name="o-beaker" />
 *   }});
 *
 * Registering under a built-in name (e.g. HomeIcon) replaces that
 * glyph everywhere, including inside library components.
 */
export function registerIcons(
  icons: Partial<Record<string, Record<string, IconComponent>>>,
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
  /** Alias lookup key (example map below; hosts register the rest) */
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
  // Default glyphs verified at pinned call sites (sidebar/global-search/Dashboard).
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
): IconComponent | null {
  const set = resolveHeroiconSet(style, size);
  const lookup = (entries: Record<string, IconComponent> | undefined) => {
    if (!entries) return undefined;
    if (entries[componentName]) return entries[componentName];
    // Kebab names with digits do not round-trip through PascalCase
    // ('squares-2x2' -> Squares2x2Icon, registered as Squares2X2Icon).
    const lower = componentName.toLowerCase();
    const key = Object.keys(entries).find((k) => k.toLowerCase() === lower);
    return key ? entries[key] : undefined;
  };
  return (
    lookup(ICON_REGISTRY[set]) ??
    // A solid name registered only in outline (or vice versa) still
    // renders instead of disappearing.
    lookup(ICON_REGISTRY.outline) ??
    lookup(ICON_REGISTRY.solid) ??
    null
  );
}

const warnedUnknownIcons = new Set<string>();
function warnUnknownIcon(name: string): void {
  if (warnedUnknownIcons.has(name)) return;
  warnedUnknownIcons.add(name);
  console.warn(
    `[filament-ui-react] Icon "${name}" is not registered; rendering a sized placeholder. ` +
      'Import filament-ui-react/icons or call registerIcons().',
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
  const Glyph = parsed
    ? getHeroiconComponent(parsed.componentName, parsed.style, size)
    : null;

  if (!Glyph) {
    // Unknown/unregistered name: keep the icon's layout box instead of
    // collapsing to nothing (audit: unknown alias layout collapse).
    // Register it via registerIcons / the icons entry to render the glyph.
    if (import.meta.env.DEV && name) {
      warnUnknownIcon(name);
    }
    return (
      <span
        className={`fi-icon fi-icon-unknown ${sizeClass} ${className}`.trim()}
        aria-hidden={ariaLabel ? undefined : ariaHidden}
        aria-label={ariaLabel}
        role={ariaLabel ? 'img' : undefined}
        data-icon-alias={alias}
        data-icon-unknown={name}
      />
    );
  }

  return (
    <Glyph
      className={`fi-icon ${sizeClass} ${className}`.trim()}
      aria-hidden={ariaLabel ? undefined : ariaHidden}
      aria-label={ariaLabel}
      role={ariaLabel ? 'img' : undefined}
      data-icon-alias={alias}
    />
  );
}
