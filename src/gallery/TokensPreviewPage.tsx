/**
 * Phase 1 — Design Token Preview Page (/gallery/tokens)
 *
 * Role 2 — Design System Engineer
 * Verification surface for 01-design-system/* ONLY.
 * Uses native HTML elements + token CSS variables / Tailwind v4 theme utilities.
 * Zero Phase 2 primitive components; zero hard-coded hex/px literals.
 * Icons: official @heroicons/react (no silent lucide-react substitution).
 */

import { useEffect, useState } from 'react';
import {
  BoltIcon as BoltOutline,
  ComputerDesktopIcon,
  MoonIcon,
  ShoppingBagIcon as ShoppingBagOutline,
  SunIcon,
} from '@heroicons/react/24/outline';
import {
  BoltIcon as BoltSolid24,
  ShoppingBagIcon as ShoppingBagSolid24,
} from '@heroicons/react/24/solid';
import {
  BoltIcon as BoltMini20,
  ShoppingBagIcon as ShoppingBagMini20,
} from '@heroicons/react/20/solid';
import {
  BoltIcon as BoltMicro16,
  ShoppingBagIcon as ShoppingBagMicro16,
} from '@heroicons/react/16/solid';
import {
  AMBER_RAMP,
  BLUE_RAMP,
  BORDER_TOKENS,
  BREAKPOINT_TOKENS,
  CONTRAST_CONSTANTS,
  DANGER_RED_RAMP,
  GRAY_ZINC_RAMP,
  ICON_SIZE_TOKENS,
  MOTION_TOKENS,
  RADIUS_TOKENS,
  SEMANTIC_ROLE_TOKENS,
  SHADOW_TOKENS,
  SPACING_TOKENS,
  SUCCESS_GREEN_RAMP,
  TOKEN_SUMMARY_COUNTS,
  TYPOGRAPHY_TOKENS,
  WIDTH_SCALE,
  Z_INDEX_TOKENS,
  type ColorRampEntry,
} from '../tokens/tokens';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  THEME_MODE_STORAGE_KEY,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';
import {
  ICON_ALIAS_REGISTRIES,
  resolveHeroiconSet,
  VERIFIED_ICON_ALIAS_EXAMPLES,
  type FilamentIconSize,
} from '../tokens/icons';

function ColorRampRow({
  title,
  subtitle,
  entries,
  isActivePrimary,
}: {
  title: string;
  subtitle: string;
  entries: readonly ColorRampEntry[];
  isActivePrimary?: boolean;
}) {
  return (
    <div className="flex flex-col gap-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-x-2">
          <h3 className="text-sm font-semibold text-fi-text">{title}</h3>
          {isActivePrimary && (
            <span className="rounded-md bg-primary-50 px-1.5 py-0.5 text-xs font-medium text-primary-700 ring-1 ring-primary-600/20 dark:bg-primary-400/10 dark:text-primary-400 dark:ring-primary-400/30">
              Active --primary-*
            </span>
          )}
        </div>
        <span className="text-xs text-fi-muted">{subtitle}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11">
        {entries.map((entry) => (
          <div
            key={`${title}-${entry.shade}`}
            className="flex flex-col overflow-hidden rounded-lg bg-fi-surface ring-1 ring-fi-ring-surface"
          >
            <div
              className="h-12 w-full"
              style={{ backgroundColor: entry.value }}
              title={`${entry.tokenId}: ${entry.value} (${entry.source})`}
            />
            <div className="flex flex-col gap-0.5 p-2">
              <span className="text-xs font-semibold tabular-nums text-fi-text">
                {entry.shade}
              </span>
              <span className="break-all font-mono text-xs leading-4 text-fi-muted">
                {entry.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getHeroiconSample(
  name: 'bolt' | 'bag',
  style: 'outlined' | 'solid',
  size: FilamentIconSize
) {
  const set = resolveHeroiconSet(style, size);
  if (name === 'bolt') {
    if (set === 'outline') return BoltOutline;
    if (set === 'micro') return BoltMicro16;
    if (set === 'mini') return BoltMini20;
    return BoltSolid24;
  }
  if (set === 'outline') return ShoppingBagOutline;
  if (set === 'micro') return ShoppingBagMicro16;
  if (set === 'mini') return ShoppingBagMini20;
  return ShoppingBagSolid24;
}

export function TokensPreviewPage() {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    typeof window !== 'undefined' ? readStoredThemeMode() : 'system'
  );
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false
  );
  const [direction, setDirection] = useState<TextDirection>('ltr');
  const [toggleSample, setToggleSample] = useState<boolean>(true);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 0
  );

  useEffect(() => {
    applyThemeVariant(themeVariant);
  }, [themeVariant]);

  useEffect(() => {
    setIsDark(applyThemeMode(themeMode, true));
  }, [themeMode]);

  useEffect(() => {
    if (themeMode !== 'system' || typeof window === 'undefined') {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => setIsDark(applyThemeMode('system', false));
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [themeMode]);

  useEffect(() => {
    applyTextDirection(direction);
  }, [direction]);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const totalTokenCount =
    TOKEN_SUMMARY_COUNTS.colorRampOkLchValues +
    TOKEN_SUMMARY_COUNTS.semanticRoleTokens +
    TOKEN_SUMMARY_COUNTS.fontTokens +
    TOKEN_SUMMARY_COUNTS.typographyRoleTokens +
    TOKEN_SUMMARY_COUNTS.spacingAndShellTokens +
    TOKEN_SUMMARY_COUNTS.radiusTokens +
    TOKEN_SUMMARY_COUNTS.borderTokens +
    TOKEN_SUMMARY_COUNTS.shadowTokens +
    TOKEN_SUMMARY_COUNTS.zIndexTokens +
    TOKEN_SUMMARY_COUNTS.motionTokens +
    TOKEN_SUMMARY_COUNTS.breakpointTokens +
    TOKEN_SUMMARY_COUNTS.iconSizeTokens +
    TOKEN_SUMMARY_COUNTS.miscTokens;

  return (
    <div className="min-h-dvh bg-fi-body text-fi-text">
      {/* Control Header — TOKEN-CONTENT-MAX-WIDTH / TOKEN-PAGE-PADDING-INLINE */}
      <header className="border-b border-fi-border bg-fi-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700 ring-1 ring-primary-600/20 dark:bg-primary-400/10 dark:text-primary-400 dark:ring-primary-400/30">
                Phase 1 · Design System
              </span>
              <span className="font-mono text-xs text-fi-muted">
                /gallery/tokens
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-fi-text sm:text-3xl">
              Design Token Showcase
            </h1>
            <p className="text-sm text-fi-muted">
              Production base (Amber / Inter) + Demo override (Blue / Albert Sans).{' '}
              {totalTokenCount} documented token entries verified from{' '}
              <span className="font-mono">01-design-system/*</span>. No Phase 2
              primitives yet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Theme Variant Switcher */}
            <div
              className="inline-flex items-center gap-x-1 rounded-lg bg-fi-body p-1 ring-1 ring-fi-ring-surface"
              role="group"
              aria-label="Theme variant"
            >
              <button
                type="button"
                onClick={() => setThemeVariant('demo')}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-75 ${
                  themeVariant === 'demo'
                    ? 'bg-fi-surface text-primary-700 shadow-xs ring-1 ring-fi-ring-surface dark:text-primary-400'
                    : 'text-fi-muted hover:text-fi-text'
                }`}
              >
                Demo (Blue / Albert Sans)
              </button>
              <button
                type="button"
                onClick={() => setThemeVariant('production')}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-75 ${
                  themeVariant === 'production'
                    ? 'bg-fi-surface text-primary-700 shadow-xs ring-1 ring-fi-ring-surface dark:text-primary-400'
                    : 'text-fi-muted hover:text-fi-text'
                }`}
              >
                Production (Amber / Inter)
              </button>
            </div>

            {/* 3-Button Dark Mode Switcher — DARK_MODE.md §1 (theme-switcher.css#L2) */}
            <div
              className="inline-flex items-center gap-x-1 rounded-lg bg-fi-body p-1 ring-1 ring-fi-ring-surface"
              role="group"
              aria-label="Color mode"
            >
              {(
                [
                  { mode: 'light', label: 'Light mode', Icon: SunIcon },
                  { mode: 'dark', label: 'Dark mode', Icon: MoonIcon },
                  {
                    mode: 'system',
                    label: 'System color mode',
                    Icon: ComputerDesktopIcon,
                  },
                ] as const
              ).map(({ mode, label, Icon }) => {
                const active = themeMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-label={label}
                    aria-pressed={active}
                    title={label}
                    onClick={() => setThemeMode(mode)}
                    className={`rounded-md p-2 transition-colors duration-75 ${
                      active
                        ? 'bg-fi-hover text-primary-500 dark:bg-white/5 dark:text-primary-400'
                        : 'text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400'
                    }`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            {/* RTL Direction Toggle */}
            <button
              type="button"
              onClick={() =>
                setDirection((prev) => (prev === 'ltr' ? 'rtl' : 'ltr'))
              }
              className="rounded-lg bg-fi-surface px-3 py-2 text-sm font-medium text-fi-text shadow-sm ring-1 ring-fi-ring-control transition-colors duration-75 hover:bg-fi-hover"
              title="Toggle document direction (LTR / RTL)"
            >
              dir=&quot;{direction}&quot;
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-y-8 px-4 py-8 md:px-6 lg:px-8">
        {/* Status strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Active Theme',
              value:
                themeVariant === 'demo' ? 'Demo Override' : 'Production Base',
              detail:
                themeVariant === 'demo'
                  ? 'Blue primary · Albert Sans'
                  : 'Amber primary · Inter Variable',
            },
            {
              label: 'Color Mode',
              value: `${themeMode} (${isDark ? 'dark' : 'light'})`,
              detail: `localStorage['${THEME_MODE_STORAGE_KEY}']`,
            },
            {
              label: 'Motion Baseline',
              value: '75ms',
              detail: 'TOKEN-MOTION-FAST · reduced: 0.01ms',
            },
            {
              label: 'WCAG Contrast (Color.php)',
              value: `AA ${CONTRAST_CONSTANTS.aaText}:1`,
              detail: `Non-text ${CONTRAST_CONSTANTS.aaNonText}:1 · AAA ${CONTRAST_CONSTANTS.aaaText}:1`,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-fi-surface p-6 shadow-sm ring-1 ring-fi-ring-surface"
            >
              <p className="text-sm font-medium text-fi-muted">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-fi-text">
                {stat.value}
              </p>
              <p className="mt-1 font-mono text-xs text-fi-muted">
                {stat.detail}
              </p>
            </div>
          ))}
        </section>

        {/* 1. Color Ramps */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              1. Semantic Color Ramps (55 OKLCH Source Values)
            </h2>
            <p className="text-sm text-fi-muted">
              COLORS.md §2–§6 · VERIFIED — SOURCE CONFIRMED (Color.php)
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <ColorRampRow
              title="Primary — Blue (Demo Override · also --info-*)"
              subtitle="TOKEN-COLOR-PRIMARY-50…950 (Blue) / TOKEN-COLOR-INFO · Color.php#L316–326"
              entries={BLUE_RAMP}
              isActivePrimary={themeVariant === 'demo'}
            />
            <ColorRampRow
              title="Primary — Amber (Production Default · also --warning-*)"
              subtitle="TOKEN-COLOR-PRIMARY-50…950 (Amber) / TOKEN-COLOR-WARNING · Color.php#L204–214"
              entries={AMBER_RAMP}
              isActivePrimary={themeVariant === 'production'}
            />
            <ColorRampRow
              title="Gray — Zinc (All Sets)"
              subtitle="TOKEN-COLOR-GRAY-50…950 · Color.php#L78–88"
              entries={GRAY_ZINC_RAMP}
            />
            <ColorRampRow
              title="Danger — Red (All Sets)"
              subtitle="TOKEN-COLOR-DANGER-50…950 · Color.php#L176–186"
              entries={DANGER_RED_RAMP}
            />
            <ColorRampRow
              title="Success — Green (All Sets)"
              subtitle="TOKEN-COLOR-SUCCESS-50…950 · Color.php#L246–256"
              entries={SUCCESS_GREEN_RAMP}
            />
          </div>
        </section>

        {/* 2. Surface / Text / State Role Tokens */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              2. Surface, Text &amp; State Roles ({SEMANTIC_ROLE_TOKENS.length}{' '}
              Tokens)
            </h2>
            <p className="text-sm text-fi-muted">
              COLORS.md §7 &amp; DARK_MODE.md §2 · Live swatch reflects current
              light/dark mode
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-fi-border bg-fi-body">
                <tr>
                  <th className="px-6 py-3.5 text-start font-semibold text-fi-text">
                    Token ID
                  </th>
                  <th className="px-3 py-3.5 text-start font-semibold text-fi-text">
                    Live
                  </th>
                  <th className="px-3 py-3.5 text-start font-semibold text-fi-text">
                    Light
                  </th>
                  <th className="px-3 py-3.5 text-start font-semibold text-fi-text">
                    Dark
                  </th>
                  <th className="px-6 py-3.5 text-start font-semibold text-fi-text">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fi-border">
                {SEMANTIC_ROLE_TOKENS.map((role) => (
                  <tr key={role.tokenId}>
                    <td className="px-6 py-3 font-mono text-xs text-fi-text">
                      {role.tokenId}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className="inline-block size-6 rounded-md ring-1 ring-fi-ring-control"
                        style={{ backgroundColor: `var(${role.cssVar})` }}
                      />
                    </td>
                    <td className="px-3 py-3 text-fi-muted">{role.light}</td>
                    <td className="px-3 py-3 text-fi-muted">{role.dark}</td>
                    <td className="px-6 py-3 font-mono text-xs text-fi-muted">
                      {role.source}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Typography Scale */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              3. Typography Scale ({TYPOGRAPHY_TOKENS.length} Role Tokens)
            </h2>
            <p className="text-sm text-fi-muted">
              TYPOGRAPHY.md §2 · Active{' '}
              <span className="font-mono">--font-family</span>:{' '}
              {themeVariant === 'demo' ? 'Albert Sans' : 'Inter Variable'}
            </p>
          </div>
          <div className="divide-y divide-fi-border">
            {TYPOGRAPHY_TOKENS.map((t) => (
              <div
                key={t.tokenId}
                className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-xs text-fi-muted">
                    {t.tokenId} · {t.sizeNote} · w{t.weight}
                  </span>
                  <span className="text-xs text-fi-muted">{t.role}</span>
                </div>
                <span className={`${t.utility} text-fi-text`}>{t.sample}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Spacing & Shell Sizing */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              4. Spacing &amp; Shell Sizing ({SPACING_TOKENS.length} Tokens)
            </h2>
            <p className="text-sm text-fi-muted">
              DESIGN_TOKENS.md §2 &amp; SPACING_AND_SIZING.md §1–§4 · Width enum:{' '}
              {WIDTH_SCALE.length} cases
            </p>
          </div>
          <div className="flex flex-col gap-y-4 p-6">
            {SPACING_TOKENS.map((s) => (
              <div
                key={s.tokenId}
                className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <p className="font-mono text-xs text-fi-text">{s.tokenId}</p>
                  <p className="text-xs text-fi-muted">{s.label}</p>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-mono text-xs text-fi-muted">
                    {s.value}
                  </span>
                </div>
                <div className="overflow-hidden sm:col-span-5">
                  <div
                    className={`h-3 rounded-sm bg-primary-600 dark:bg-primary-500 ${
                      s.widthClass ?? ''
                    }`}
                    style={s.widthVar ? { width: s.widthVar } : undefined}
                  />
                </div>
              </div>
            ))}
            <div className="border-t border-fi-border pt-4">
              <p className="mb-2 text-xs font-medium text-fi-muted">
                Width Enum Scale (Width.php):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {WIDTH_SCALE.map((w) => (
                  <span
                    key={w}
                    className="rounded-md bg-fi-body px-2 py-0.5 font-mono text-xs text-fi-text ring-1 ring-fi-ring-surface"
                  >
                    {w}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Borders & Radius */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              5. Borders &amp; Radius ({RADIUS_TOKENS.length} Radius ·{' '}
              {BORDER_TOKENS.length} Border/Ring Tokens)
            </h2>
            <p className="text-sm text-fi-muted">
              BORDERS_AND_RADIUS.md §1–§2 · Production uses 1px ring overlays on
              surfaces/controls
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {RADIUS_TOKENS.map((r) => (
                <div
                  key={r.tokenId}
                  className="flex items-center gap-4 rounded-lg bg-fi-body p-4 ring-1 ring-fi-ring-surface"
                >
                  <div
                    className={`size-12 shrink-0 bg-primary-500/15 ring-2 ring-primary-600 dark:ring-primary-500 ${r.utility}`}
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-xs text-fi-text">
                      {r.tokenId}
                    </span>
                    <span className="text-xs font-medium text-fi-text">
                      {r.utility} · {r.value}
                    </span>
                    <span className="text-xs text-fi-muted">{r.usage}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {BORDER_TOKENS.map((b) => (
                <div
                  key={b.tokenId}
                  className="flex flex-col gap-1 rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface"
                >
                  <span className="font-mono text-xs font-medium text-fi-text">
                    {b.tokenId}
                  </span>
                  <span className="font-mono text-xs text-fi-muted">
                    Light: {b.light} · Dark: {b.dark}
                  </span>
                  <span className="text-xs text-fi-muted">{b.usage}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Shadows, Elevation & Z-Index */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              6. Shadows, Elevation &amp; Z-Index ({SHADOW_TOKENS.length} Shadow
              · {Z_INDEX_TOKENS.length} Z-Index Tokens)
            </h2>
            <p className="text-sm text-fi-muted">
              SHADOWS_AND_ELEVATION.md §1 · Dark mode retains shadows and swaps
              rings to white/10–20
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {SHADOW_TOKENS.map((sh) => (
                <div
                  key={sh.tokenId}
                  className={`flex flex-col gap-2 rounded-xl bg-fi-surface p-4 ring-1 ring-fi-ring-surface ${sh.utility}`}
                >
                  <span className="font-mono text-xs text-fi-text">
                    {sh.tokenId}
                  </span>
                  <span className="font-mono text-xs font-semibold text-primary-700 dark:text-primary-400">
                    {sh.utility}
                  </span>
                  <span className="text-xs text-fi-muted">{sh.usage}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {Z_INDEX_TOKENS.map((z) => (
                <div
                  key={z.tokenId}
                  className="flex items-center gap-2 rounded-lg bg-fi-body px-3 py-2 ring-1 ring-fi-ring-surface"
                >
                  <span className="rounded-md bg-primary-600 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-white dark:bg-primary-500">
                    z-{z.value}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-mono text-xs text-fi-text">
                      {z.tokenId}
                    </span>
                    <span className="text-xs text-fi-muted">{z.usage}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Motion & Opacity */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              7. Motion &amp; Opacity ({MOTION_TOKENS.length} Motion + Disabled
              Opacity)
            </h2>
            <p className="text-sm text-fi-muted">
              ANIMATIONS_AND_TRANSITIONS.md §1–§2 · Reduced motion forces 0.01ms
              (keeps transitionend firing)
            </p>
          </div>
          <div className="flex flex-col gap-y-4 p-6">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                className="rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-75 hover:bg-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:bg-primary-500 dark:hover:bg-primary-400"
              >
                Hover (duration-75)
              </button>
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white opacity-70"
              >
                Disabled (opacity-70)
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={toggleSample}
                onClick={() => setToggleSample((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 ${
                  toggleSample
                    ? 'bg-primary-600 dark:bg-primary-500'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}
              >
                <span className="sr-only">Toggle motion preview (200ms)</span>
                <span
                  className={`inline-block size-5 transform rounded-full bg-white shadow transition-transform duration-200 ease-in-out ${
                    toggleSample
                      ? 'translate-x-5 rtl:-translate-x-5'
                      : 'translate-x-0.5 rtl:-translate-x-0.5'
                  }`}
                />
              </button>
              <span className="text-xs text-fi-muted">
                Toggle transition: 200ms ease-in-out (TOKEN-MOTION-TOGGLE)
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
              {MOTION_TOKENS.map((m) => (
                <div
                  key={m.tokenId}
                  className="flex flex-col gap-1 rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface"
                >
                  <span className="font-mono text-xs text-fi-text">
                    {m.tokenId}
                  </span>
                  <span className="text-xs font-semibold text-primary-700 dark:text-primary-400">
                    {m.duration}
                  </span>
                  <span className="text-xs text-fi-muted">{m.usage}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Responsive Breakpoints */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              8. Responsive Breakpoints ({BREAKPOINT_TOKENS.length} Tokens ·
              Viewport: {viewportWidth}px)
            </h2>
            <p className="text-sm text-fi-muted">
              RESPONSIVE_BREAKPOINTS.md §1 · Zero custom --breakpoint-*
              overrides
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 p-6 sm:grid-cols-2 lg:grid-cols-5">
            {BREAKPOINT_TOKENS.map((bp) => {
              const active = viewportWidth >= bp.minWidthPx;
              return (
                <div
                  key={bp.tokenId}
                  className={`flex flex-col gap-1 rounded-lg p-3 ring-1 ${
                    active
                      ? 'bg-primary-50 ring-primary-600/30 dark:bg-primary-400/10 dark:ring-primary-400/40'
                      : 'bg-fi-body ring-fi-ring-surface'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-fi-text">
                      {bp.variant}
                    </span>
                    {active && (
                      <span className="rounded-md bg-primary-600 px-1.5 py-0.5 text-xs font-medium text-white dark:bg-primary-500">
                        Active
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs text-fi-muted">
                    {bp.tokenId}
                  </span>
                  <span className="text-xs text-fi-muted">
                    min {bp.minWidth}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. Iconography */}
        <section className="overflow-hidden rounded-xl bg-fi-surface shadow-sm ring-1 ring-fi-ring-surface">
          <div className="border-b border-fi-border px-6 py-4">
            <h2 className="text-base font-semibold leading-6 text-fi-text">
              9. Iconography — Official Heroicons v2 (@heroicons/react)
            </h2>
            <p className="text-sm text-fi-muted">
              ICONOGRAPHY.md §1–§5 · Outlined → outline (24) at any size · Solid
              → micro (16) xs/sm, mini (20) md, solid (24) lg+
            </p>
          </div>
          <div className="flex flex-col gap-y-6 p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {ICON_SIZE_TOKENS.map((iconToken) => {
                const BoltOut = getHeroiconSample(
                  'bolt',
                  'outlined',
                  iconToken.size
                );
                const BagSol = getHeroiconSample('bag', 'solid', iconToken.size);
                return (
                  <div
                    key={iconToken.tokenId}
                    className="flex flex-col gap-2 rounded-lg bg-fi-body p-3 ring-1 ring-fi-ring-surface"
                  >
                    <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                      <BoltOut
                        className={iconToken.sizeClass}
                        aria-hidden="true"
                      />
                      <BagSol
                        className={`${iconToken.sizeClass} text-primary-600 dark:text-primary-400`}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="font-mono text-xs text-fi-text">
                      {iconToken.tokenId}
                    </span>
                    <span className="text-xs text-fi-muted">
                      {iconToken.sizeClass} · {iconToken.value}
                    </span>
                    <span className="font-mono text-xs text-fi-muted">
                      solid → {iconToken.solidSet}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-lg bg-fi-body p-4 ring-1 ring-fi-ring-surface">
                <h3 className="mb-2 text-sm font-semibold text-fi-text">
                  Verified Example Alias Keys (PanelsIconAlias)
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {VERIFIED_ICON_ALIAS_EXAMPLES.map((entry) => (
                    <li
                      key={entry.alias}
                      className="flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-mono text-fi-text">
                        {entry.alias}
                      </span>
                      <span className="rounded-md bg-warning-50 px-1.5 py-0.5 font-mono text-xs text-warning-700 ring-1 ring-warning-600/20 dark:bg-warning-400/10 dark:text-warning-400">
                        {entry.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-fi-body p-4 ring-1 ring-fi-ring-surface">
                <h3 className="mb-2 text-sm font-semibold text-fi-text">
                  Verified Alias Registries ({ICON_ALIAS_REGISTRIES.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {ICON_ALIAS_REGISTRIES.map((registry) => (
                    <span
                      key={registry}
                      className="rounded-md bg-fi-surface px-2 py-1 font-mono text-xs text-fi-text ring-1 ring-fi-ring-surface"
                    >
                      {registry}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
