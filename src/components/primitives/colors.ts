/**
 * Semantic Color Custom Property Contract — PRIM-003-001, PRIM-005-001, PRIM-013-001, PRIM-020-001
 *
 * Maps FilamentColor names onto CSS custom properties (--color-50..950, --bg, --text,
 * --hover-bg, --hover-text, and --dark-* twins) backed strictly by Phase 1 tokens.
 * Zero hard-coded hex values.
 *
 * Verified (pinned 5a081a5): upstream has no fixed shade table.
 * ColorManager::DEFAULT_COLORS = danger Red, gray Zinc, info Blue,
 * primary Amber, success Green, warning Amber, and per-component
 * color maps pick bg/hover/text shades per palette by WCAG contrast
 * at runtime (ButtonComponentColorMap / ComponentColorMap slots,
 * Color::findShade, WCAG_AA_TEXT=4.5 / WCAG_AA_NON_TEXT=3).
 * The resolver below ports that algorithm over the token palettes
 * (oklch triples copied from src/tokens/tokens.css), so e.g. an
 * amber primary button falls back to bg-400/hover-300 with dark
 * text (white on amber-600 is only 3.19:1, and 600 produces dark
 * text so pass 1 skips it) while a blue demo primary keeps
 * bg-600 with white text.
 * Custom host palettes are not resolvable here: shade *numbers*
 * are chosen for the default palettes, values still come from
 * the host's --<color>-* CSS vars.
 */

import type { CSSProperties } from 'react';

export type FilamentColor =
  | 'gray'
  | 'primary'
  | 'danger'
  | 'info'
  | 'success'
  | 'warning';

export const FILAMENT_COLORS: readonly FilamentColor[] = [
  'gray',
  'primary',
  'danger',
  'info',
  'success',
  'warning',
] as const;

export type SemanticStyleVars = CSSProperties & {
  [key: `--${string}`]: string;
};


type Oklch = readonly [number, number, number];
const SHADES = [50,100,200,300,400,500,600,700,800,900,950] as const;
type Shade = (typeof SHADES)[number];
/** Token palettes (tokens.css). primary = amber; demo primary = blue. */
const PALETTES: Record<string, Record<Shade, Oklch>> = {
  amber: {50:[.987,.022,95.277],100:[.962,.059,95.617],200:[.924,.12,95.746],300:[.879,.169,91.605],400:[.828,.189,84.429],500:[.769,.188,70.08],600:[.666,.179,58.318],700:[.555,.163,48.998],800:[.473,.137,46.201],900:[.414,.112,45.904],950:[.279,.077,45.635]},
  blue: {50:[.97,.014,254.604],100:[.932,.032,255.585],200:[.882,.059,254.128],300:[.809,.105,251.813],400:[.707,.165,254.624],500:[.623,.214,259.815],600:[.546,.245,262.881],700:[.488,.243,264.376],800:[.424,.199,265.638],900:[.379,.146,265.522],950:[.282,.091,267.935]},
  red: {50:[.971,.013,17.38],100:[.936,.032,17.717],200:[.885,.062,18.334],300:[.808,.114,19.571],400:[.704,.191,22.216],500:[.637,.237,25.331],600:[.577,.245,27.325],700:[.505,.213,27.518],800:[.444,.177,26.899],900:[.396,.141,25.723],950:[.258,.092,26.042]},
  green: {50:[.982,.018,155.826],100:[.962,.044,156.743],200:[.925,.084,155.995],300:[.871,.15,154.449],400:[.792,.209,151.711],500:[.723,.219,149.579],600:[.627,.194,149.214],700:[.527,.154,150.069],800:[.448,.119,151.328],900:[.393,.095,152.535],950:[.266,.065,152.934]},
  zinc: {50:[.985,0,0],100:[.967,.001,286.375],200:[.92,.004,286.32],300:[.871,.006,286.286],400:[.705,.015,286.067],500:[.552,.016,285.938],600:[.442,.017,285.786],700:[.37,.013,285.805],800:[.274,.006,286.033],900:[.21,.006,285.885],950:[.141,.005,285.823]},
};
const WHITE: Oklch = [1, 0, 0];
function luminance([l, c, h]: Oklch): number {
  const rad = (h * Math.PI) / 180, a = c * Math.cos(rad), b = c * Math.sin(rad);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  const g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  const bl = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}
export function contrastRatio(x: Oklch, y: Oklch): number {
  const [hi, lo] = [luminance(x), luminance(y)].sort((m, n) => n - m);
  return (hi + 0.05) / (lo + 0.05);
}
function paletteFor(color: FilamentColor, themeVariant?: string) {
  if (color === 'primary') return themeVariant === 'demo' ? PALETTES.blue : PALETTES.amber;
  return { danger: PALETTES.red, info: PALETTES.blue, success: PALETTES.green, warning: PALETTES.amber, gray: PALETTES.zinc }[color];
}
function detectThemeVariant(): string | undefined {
  return typeof document !== 'undefined' ? document.documentElement.dataset.theme : undefined;
}
/** Color::findShade port: first shade (light->dark, or reverse) meeting minRatio vs surface. */
function findShade(palette: Record<Shade, Oklch>, surface: Oklch, minRatio = 4.5, maxShade?: number, fromDarkest = false): Shade | undefined {
  const order = fromDarkest ? [...SHADES].reverse() : SHADES;
  return order.find((sh) => (maxShade === undefined || sh <= maxShade) && contrastRatio(palette[sh], surface) >= minRatio);
}
/** ButtonComponentColorMap port (candidates + dark-text-first, white fallback = shade 0). */
function resolveButton(palette: Record<Shade, Oklch>) {
  const textForBg = new Map<Shade, Shade | 0>();
  let idx = 1, fallbackOk = true;
  for (const bg of SHADES) {
    let found = false;
    while (idx < SHADES.length) {
      const cand = SHADES[idx];
      if (cand >= 800 && contrastRatio(palette[bg], palette[cand]) >= 4.5) { textForBg.set(bg, cand); found = true; break; }
      idx++;
    }
    if (found) continue;
    if (fallbackOk && contrastRatio(palette[bg], palette[50]) >= 4.5) { textForBg.set(bg, 50); continue; }
    fallbackOk = false; textForBg.set(bg, 0);
  }
  const isLightText = (sh: Shade) => { const t = textForBg.get(sh) ?? 0; return t === 0 || luminance(palette[t as Shade]) > 0.5; };
  const pick = (cands: [Shade, Shade, Shade?][]): [Shade, Shade] => {
    for (const [bg, hover, alt] of cands) {
      if (!isLightText(bg)) continue;
      if (isLightText(hover)) return [bg, hover];
      if (alt !== undefined && isLightText(alt)) return [bg, alt];
    }
    const [bg, hover, alt] = cands[cands.length - 1];
    return [bg, isLightText(bg) === isLightText(hover) ? hover : (alt ?? hover)];
  };
  const [bg, hoverBg] = pick([[600, 500], [400, 300, 500]]);
  const [darkBg, darkHoverBg] = pick([[600, 500, 700]]);
  return { bg, hoverBg, darkBg, darkHoverBg, text: textForBg.get(bg) ?? 0, hoverText: textForBg.get(hoverBg) ?? 0, darkText: textForBg.get(darkBg) ?? 0, darkHoverText: textForBg.get(darkHoverBg) ?? 0 };
}

/**
 * Emits --color-50..950 pointing to the active theme's semantic palette variables
 * (e.g. --primary-*, --danger-*, etc.), plus --bg/--text/--hover-* and --dark-* twins.
 */
export function getSemanticColorStyle(
  color: FilamentColor | undefined,
  variant: 'button' | 'outlined-button' | 'badge' | 'text' | 'toggle',
  themeVariant: string | undefined = detectThemeVariant()
): SemanticStyleVars | undefined {
  if (!color || color === 'gray') {
    return undefined;
  }

  const baseRamp: SemanticStyleVars = {
    '--color-50': `var(--${color}-50)`,
    '--color-100': `var(--${color}-100)`,
    '--color-200': `var(--${color}-200)`,
    '--color-300': `var(--${color}-300)`,
    '--color-400': `var(--${color}-400)`,
    '--color-500': `var(--${color}-500)`,
    '--color-600': `var(--${color}-600)`,
    '--color-700': `var(--${color}-700)`,
    '--color-800': `var(--${color}-800)`,
    '--color-900': `var(--${color}-900)`,
    '--color-950': `var(--${color}-950)`,
  };

  const palette = paletteFor(color, themeVariant);
  const gray = PALETTES.zinc;
  const v = (shade: Shade | 0) => (shade === 0 ? 'oklch(1 0 0)' : `var(--${color}-${shade})`);
  if (variant === 'button') {
    const r = resolveButton(palette);
    return { ...baseRamp, '--bg': v(r.bg), '--text': v(r.text), '--hover-bg': v(r.hoverBg), '--hover-text': v(r.hoverText), '--dark-bg': v(r.darkBg), '--dark-text': v(r.darkText), '--dark-hover-bg': v(r.darkHoverBg), '--dark-hover-text': v(r.darkHoverText) };
  }

  if (variant === 'toggle') {
    // ToggleComponent: bg vs gray-50 / text vs white, both WCAG_AA_NON_TEXT (3:1).
    const bg = findShade(palette, gray[50], 3) ?? 900;
    const text = findShade(palette, WHITE, 3) ?? 900;
    const darkBg = findShade(palette, gray[700], 3, undefined, true) ?? 200;
    return { ...baseRamp, '--bg': v(bg), '--text': v(text), '--dark-bg': v(darkBg), '--dark-text': v(darkBg) };
  }

  if (variant === 'outlined-button') {
    // ButtonComponent outlined: text vs gray-50 (AA text), dark vs gray-700 capped 500.
    const text = findShade(palette, gray[50]) ?? 900;
    const darkText = findShade(palette, gray[700], 4.5, 500, true) ?? 200;
    return { ...baseRamp, '--text': v(text), '--dark-text': v(darkText) };
  }

  if (variant === 'badge') {
    // BadgeComponent: text vs color-50 (AA text), dark vs gray-600 capped 500.
    const text = findShade(palette, palette[50]) ?? 900;
    const darkText = findShade(palette, gray[600], 4.5, 500, true) ?? 200;
    return { ...baseRamp, '--text': v(text), '--dark-text': v(darkText) };
  }

  // 'text' (LinkComponent): text vs gray-50, dark vs gray-700 capped 400.
  const text = findShade(palette, gray[50]) ?? 900;
  const darkText = findShade(palette, gray[700], 4.5, 400, true) ?? 200;
  return { ...baseRamp, '--text': v(text), '--hover-text': v(text), '--dark-text': v(darkText), '--dark-hover-text': v(darkText) };
}
