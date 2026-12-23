/**
 * Visual harness primitives (existing deps only: tailwindcss compiler,
 * jsdom via Vitest, Testing Library). No Playwright / axe-core is in
 * package.json, so:
 *  - computed-style: REAL. src/index.css is compiled with Tailwind v4's
 *    own compiler and injected into jsdom; getComputedStyle resolves
 *    the cascade, var() and calc() to px (verified 2026-12-23).
 *  - geometry (getBoundingClientRect): jsdom has no layout engine and
 *    returns 0 — reported BLOCKED, never faked. Geometry is instead
 *    asserted through the computed lengths that determine it.
 *  - screenshots / PHP reference rendering: BLOCKED without a browser
 *    binary / PHP (probed by scripts/visual/run.mjs).
 *  - a11y: a hand-rolled axe-EQUIVALENT SUBSET (accessible names,
 *    labels, aria refs, duplicate ids, heading order, positive
 *    tabindex, img alt, token-pair contrast). It is NOT axe-core and
 *    must not be reported as an axe pass.
 */
import fs from 'node:fs';
import path from 'node:path';
import { compile } from 'tailwindcss';

/** Same viewports for React fixtures and any future PHP reference. */
export const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

export function setViewport(width: number, height: number): void {
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
  Object.defineProperty(window, 'innerHeight', { value: height, configurable: true });
  window.dispatchEvent(new Event('resize'));
}

/** Compile the real library stylesheet, with the fixtures' classes as
 *  Tailwind candidates so JSX utilities are generated too. */
export async function compileLibraryCss(candidates: string[]): Promise<string> {
  const root = process.cwd();
  const base = path.join(root, 'src');
  const compiler = await compile(fs.readFileSync(path.join(base, 'index.css'), 'utf8'), {
    base,
    loadStylesheet: async (id: string, from: string) => {
      const file =
        id === 'tailwindcss'
          ? path.join(root, 'node_modules/tailwindcss/index.css')
          : path.resolve(from, id);
      return { path: file, base: path.dirname(file), content: fs.readFileSync(file, 'utf8') };
    },
    loadModule: async () => ({ path: '', base: '', module: {} }),
  });
  return compiler.build(candidates);
}

export function injectCss(css: string): void {
  document.head.querySelectorAll('style[data-visual-harness]').forEach((n) => n.remove());
  const style = document.createElement('style');
  style.dataset.visualHarness = 'true';
  style.textContent = css;
  document.head.appendChild(style);
}

export function collectClassCandidates(root: ParentNode): string[] {
  const out = new Set<string>();
  root.querySelectorAll('[class]').forEach((el) => {
    el.classList.forEach((c) => out.add(c));
  });
  return [...out];
}

/** Sample the computed-style properties that carry geometry/identity. */
export const SAMPLED_PROPS = [
  'display',
  'fontSize',
  'fontWeight',
  'lineHeight',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'borderRadius',
  'color',
  'backgroundColor',
  'opacity',
  'cursor',
] as const;

export function sampleComputedStyle(el: Element): Record<string, string> {
  const cs = getComputedStyle(el);
  const out: Record<string, string> = {};
  for (const prop of SAMPLED_PROPS) out[prop] = cs[prop];
  return out;
}

/* ------------------------------------------------------------------ */
/* Expected values, traced to the pinned Filament source               */
/* filamentphp/filament @ 5a081a5ee54487f36924ccc6c7a3455184e2248d    */
/* (~/workspace/filament-ui/repos/filament). Each row names its file.  */
/* ------------------------------------------------------------------ */
export const EXPECTED = {
  // packages/support/resources/css/components/button.css L3:
  //   rounded-lg px-3 py-2 text-sm font-medium gap-1.5 duration-75
  button: { paddingLeft: '12px', paddingTop: '8px', borderRadius: '8px', fontSize: '14px', fontWeight: '500' },
  // button.css disabled rule: cursor-default opacity-70
  buttonDisabled: { opacity: '0.7' },
  // packages/support/resources/css/components/badge.css L2:
  //   rounded-md px-2 py-1 text-xs font-medium
  badge: { paddingLeft: '8px', paddingTop: '4px', borderRadius: '6px', fontSize: '12px' },
  // packages/panels/src/Panel/Concerns/HasSidebar.php L11/L13
  sidebarWidthVar: '20rem',
  sidebarCollapsedWidthVar: '4.5rem',
  // packages/panels/resources/css/components/topbar.css L2
  topbarHeightVar: '4rem',
  // packages/support/src/Colors/Color.php Zinc L78-88, Amber L204-214
  gray950: 'oklch(0.141 0.005 285.823)',
  gray900: 'oklch(0.21 0.006 285.885)',
  gray500: 'oklch(0.552 0.016 285.938)',
  primary500Amber: 'oklch(0.769 0.188 70.08)',
} as const;

/** If the pinned reference checkout is present, prove EXPECTED still
 *  matches it verbatim; otherwise return null (caller marks BLOCKED). */
export function verifyAgainstPinnedSource(): { ok: boolean; detail: string } | null {
  const ref = path.join(process.cwd(), '..', 'filament-ui/repos/filament');
  const files: Record<string, string> = {
    button: 'packages/support/resources/css/components/button.css',
    badge: 'packages/support/resources/css/components/badge.css',
    sidebar: 'packages/panels/src/Panel/Concerns/HasSidebar.php',
    topbar: 'packages/panels/resources/css/components/topbar.css',
    color: 'packages/support/src/Colors/Color.php',
  };
  if (!fs.existsSync(path.join(ref, files.button))) return null;
  const read = (k: string) => fs.readFileSync(path.join(ref, files[k]), 'utf8');
  const checks: Array<[string, boolean]> = [
    ['button px-3 py-2 rounded-lg text-sm', /rounded-lg px-3 py-2/.test(read('button'))],
    ['button disabled opacity-70', /cursor-default opacity-70/.test(read('button'))],
    ['badge px-2 py-1 rounded-md text-xs', /rounded-md .*px-2 py-1 text-xs/.test(read('badge'))],
    ['sidebarWidth 20rem', read('sidebar').includes("$sidebarWidth = '20rem'")],
    ['collapsedSidebarWidth 4.5rem', read('sidebar').includes("$collapsedSidebarWidth = '4.5rem'")],
    ['topbar-height 4rem', read('topbar').includes('--topbar-height: 4rem')],
    ['Zinc 950 oklch', read('color').includes(EXPECTED.gray950)],
    ['Amber 500 oklch', read('color').includes(EXPECTED.primary500Amber)],
  ];
  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  return { ok: failed.length === 0, detail: failed.length ? `mismatch: ${failed.join(', ')}` : `${checks.length}/${checks.length} source strings match` };
}

/* ------------------------- a11y subset ---------------------------- */

export interface A11yViolation {
  rule: string;
  detail: string;
}

function accessibleName(el: Element): string {
  const aria = el.getAttribute('aria-label')?.trim();
  if (aria) return aria;
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
      .join(' ')
      .trim();
  }
  return (el.textContent ?? '').trim() || el.getAttribute('title')?.trim() || '';
}

/** Hand-rolled subset of axe rules. NOT axe-core. */
export function auditA11y(root: ParentNode): A11yViolation[] {
  const violations: A11yViolation[] = [];
  const add = (rule: string, detail: string) => violations.push({ rule, detail });

  root.querySelectorAll('button, a[href], [role="button"], [role="link"]').forEach((el) => {
    if (!accessibleName(el)) add('button/link-name', `<${el.tagName.toLowerCase()}> has no accessible name`);
  });
  root.querySelectorAll('img').forEach((el) => {
    if (!el.hasAttribute('alt') && el.getAttribute('role') !== 'presentation')
      add('image-alt', `img src=${el.getAttribute('src') ?? '?'} missing alt`);
  });
  root.querySelectorAll('input, select, textarea').forEach((el) => {
    const type = el.getAttribute('type');
    if (type === 'hidden') return;
    const id = el.getAttribute('id');
    const labelled =
      accessibleName(el) ||
      (id && root.querySelector(`label[for="${CSS.escape(id)}"]`)) ||
      el.closest('label');
    if (!labelled) add('label', `<${el.tagName.toLowerCase()} name=${el.getAttribute('name') ?? '?'}> has no label`);
  });
  const ids = new Map<string, number>();
  root.querySelectorAll('[id]').forEach((el) => ids.set(el.id, (ids.get(el.id) ?? 0) + 1));
  ids.forEach((count, id) => {
    if (count > 1) add('duplicate-id', `id="${id}" used ${count} times`);
  });
  root.querySelectorAll('[aria-describedby], [aria-labelledby], [aria-controls]').forEach((el) => {
    for (const attr of ['aria-describedby', 'aria-labelledby', 'aria-controls']) {
      const value = el.getAttribute(attr);
      if (!value) continue;
      for (const id of value.split(/\s+/)) {
        if (id && !document.getElementById(id)) add('aria-ref', `${attr} references missing #${id}`);
      }
    }
  });
  root.querySelectorAll('[tabindex]').forEach((el) => {
    if (Number(el.getAttribute('tabindex')) > 0)
      add('tabindex', `positive tabindex=${el.getAttribute('tabindex')} on <${el.tagName.toLowerCase()}>`);
  });
  let lastLevel = 0;
  root.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((el) => {
    const level = Number(el.tagName[1]);
    if (lastLevel && level > lastLevel + 1)
      add('heading-order', `h${lastLevel} followed by h${level} ("${el.textContent?.trim()}")`);
    lastLevel = level;
  });
  return violations;
}

/* --------------------- contrast (WCAG 2.x) ------------------------ */

/** oklch(L C H) -> relative luminance, via OKLab -> linear sRGB. */
export function oklchLuminance(value: string): number {
  const m = value.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (!m) throw new Error(`not oklch: ${value}`);
  const [L, C, H] = [Number(m[1]), Number(m[2]), (Number(m[3]) * Math.PI) / 180];
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  return 0.2126 * clamp(r) + 0.7152 * clamp(g) + 0.0722 * clamp(bl);
}

export function contrastRatio(fgOklch: string, bgLuminance: number): number {
  const fg = oklchLuminance(fgOklch);
  const [hi, lo] = fg > bgLuminance ? [fg, bgLuminance] : [bgLuminance, fg];
  return (hi + 0.05) / (lo + 0.05);
}
