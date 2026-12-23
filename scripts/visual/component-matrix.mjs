#!/usr/bin/env node
/**
 * Per-component visual matrix (local only): screenshots + axe-core +
 * computed-style/geometry assertions for all 185 components, using
 * the curated docs examples as fixtures
 * (scripts/visual/components-entry.tsx). Writes
 * docs/visual-audit/component-matrix.{json,md} and
 * docs/visual-audit/components/<slug>.png.
 *
 * Pixel-diff: there is no per-component PHP reference render (no PHP
 * Filament app in this repo), so diffs are regression diffs against
 * the previous run's screenshot of the same fixture. Page-level
 * ours-vs-official pixel diff lives in pixel-diff.mjs.
 *
 * Usage: node scripts/visual/component-matrix.mjs [--only=slug,...]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.join(root, 'docs/visual-audit');
const shotDir = path.join(outDir, 'components');
fs.mkdirSync(shotDir, { recursive: true });
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const PORT = 3103;
const URL = `http://127.0.0.1:${PORT}/components.html`;

const vite = spawn(path.join(root, 'node_modules/.bin/vite'), ['--config', 'scripts/visual/vite.fixtures.config.mts', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
  cwd: root, detached: true, stdio: ['ignore', 'pipe', 'pipe'],
});
let viteLog = '';
vite.stdout.on('data', (d) => (viteLog += d));
vite.stderr.on('data', (d) => (viteLog += d));

async function waitFor(url) {
  for (let i = 0; i < 120; i++) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`vite did not start\n${viteLog}`);
}

function diffPng(prevBuf, nextBuf) {
  try {
    const a = PNG.sync.read(prevBuf), b = PNG.sync.read(nextBuf);
    if (a.width !== b.width || a.height !== b.height) return { sizeChanged: true, from: `${a.width}x${a.height}`, to: `${b.width}x${b.height}` };
    const diff = new PNG({ width: a.width, height: a.height });
    const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1, includeAA: false });
    return { differingPx: n, totalPx: a.width * a.height, differingPct: +(100 * n / (a.width * a.height)).toFixed(3) };
  } catch (e) { return { error: String(e) }; }
}

let browser;
try {
  await waitFor(URL);
  const exe = process.env.CHROMIUM_PATH;
  browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', reducedMotion: 'reduce' });
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200)); });
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 120000 });
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
  await page.addScriptTag({ path: path.join(root, 'node_modules/axe-core/axe.min.js') });
  const slugs = await page.evaluate(() => window.__componentSlugs);
  const targets = only ? slugs.filter((s) => only.includes(s)) : slugs;
  const results = [];
  for (const slug of targets) {
   try {
    consoleErrors.length = 0;
    if (!(await page.evaluate(() => typeof window.__renderComponent === 'function').catch(() => false))) {
      await page.goto(URL, { waitUntil: 'networkidle', timeout: 120000 });
      await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
    }
    await page.evaluate((s) => window.__renderComponent(s), slug);
    await page.waitForTimeout(150);
    const probe = await page.evaluate(() => {
      const main = document.querySelector('main[data-component]');
      const el = main?.querySelector('[class*="fi-"]') ?? main;
      const cs = el ? getComputedStyle(el) : null;
      const rect = main?.getBoundingClientRect();
      const rootCs = getComputedStyle(document.documentElement);
      return {
        fixtureError: main?.querySelector('[data-fixture-error]')?.getAttribute('data-fixture-error') ?? null,
        category: main?.getAttribute('data-category'),
        bbox: rect ? { w: Math.round(rect.width), h: Math.round(rect.height) } : null,
        overflowX: main ? main.scrollWidth > main.clientWidth + 1 : null,
        probeClass: el?.className?.toString().slice(0, 80) ?? null,
        fontFamily: cs?.fontFamily ?? null,
        fontSize: cs?.fontSize ?? null,
        color: cs?.color ?? null,
        backgroundColor: cs?.backgroundColor ?? null,
        borderRadius: cs?.borderRadius ?? null,
        tokens: {
          primary600: rootCs.getPropertyValue('--primary-600').trim(),
          gray950: rootCs.getPropertyValue('--gray-950').trim(),
          radiusControl: rootCs.getPropertyValue('--radius-control').trim(),
        },
      };
    });
    if (!(await page.evaluate(() => Boolean(window.axe)))) {
      await page.addScriptTag({ path: path.join(root, 'node_modules/axe-core/axe.min.js') });
    }
    const axe = await page.evaluate(async () => {
      const res = await window.axe.run(document.querySelector('main[data-component]'), {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
      return res.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length,
        targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
    });
    const file = path.join(shotDir, `${slug}.png`);
    const prev = fs.existsSync(file) ? fs.readFileSync(file) : null;
    const shot = await page.locator('main[data-component]').screenshot();
    fs.writeFileSync(file, shot);
    const fontPx = parseFloat(probe.fontSize ?? '0');
    const assertions = {
      rendered: !probe.fixtureError && (probe.bbox?.w ?? 0) > 0,
      tokensPresent: Boolean(probe.tokens.primary600 && probe.tokens.gray950),
      fontInter: /Inter/.test(probe.fontFamily ?? ''),
      fontOnScale: [11, 12, 13, 14, 16, 18, 20, 24, 30, 36].some((v) => Math.abs(v - fontPx) < 0.6),
      noOverflowX: probe.overflowX === false,
    };
    results.push({ slug, ...probe, assertions, axe, consoleErrors: [...consoleErrors],
      screenshot: `components/${slug}.png`, screenshotBytes: shot.length,
      regressionDiff: prev ? diffPng(prev, shot) : null });
    process.stdout.write(`${slug} axe=${axe.reduce((n, v) => n + v.nodes, 0)} ${probe.fixtureError ? 'FIXTURE-ERROR' : 'ok'}\n`);
   } catch (e) {
    process.stdout.write(`${slug} ERROR ${String(e).slice(0, 160)}\n`);
    results.push({ slug, category: null, fixtureError: String(e).slice(0, 300), bbox: null, overflowX: null,
      probeClass: null, fontFamily: null, fontSize: null, color: null, backgroundColor: null, borderRadius: null,
      tokens: {}, assertions: { rendered: false, tokensPresent: false, fontInter: false, fontOnScale: false, noOverflowX: false },
      axe: [], consoleErrors: [...consoleErrors], screenshot: null, screenshotBytes: 0, regressionDiff: null });
    await page.goto(URL, { waitUntil: 'networkidle', timeout: 120000 }).catch(() => {});
    await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' }).catch(() => {});
   }
  }
  const summary = {
    generatedAt: new Date().toISOString(), viewport: '1440x900', theme: 'light (production tokens)',
    components: results.length,
    fixtureErrors: results.filter((r) => r.fixtureError).map((r) => r.slug),
    axeViolationNodes: results.reduce((n, r) => n + r.axe.reduce((m, v) => m + v.nodes, 0), 0),
    axeByRule: Object.fromEntries([...new Set(results.flatMap((r) => r.axe.map((v) => v.id)))].map((id) =>
      [id, results.reduce((n, r) => n + (r.axe.find((v) => v.id === id)?.nodes ?? 0), 0)])),
    assertionFailures: results.flatMap((r) => Object.entries(r.assertions).filter(([, ok]) => !ok).map(([k]) => `${r.slug}:${k}`)),
  };
  fs.writeFileSync(path.join(outDir, 'component-matrix.json'), JSON.stringify({ summary, results }, null, 1));
  const lines = [
    '# Per-component visual matrix', '',
    `Generated ${summary.generatedAt} · viewport ${summary.viewport} · ${summary.theme} · Playwright + axe-core (wcag2a/aa, wcag21a/aa).`,
    'Fixtures: curated docs examples (183) + minimal MaybeSchemaCol/SchemaContext fixtures = 185.',
    'Pixel-diff is a regression diff vs the previous run (no per-component PHP reference exists in this repo);',
    'page-level ours-vs-official diff: `pixel-diff-report.md`.',
    'Remaining color-contrast nodes are upstream palette parity surfaces',
    '(gray-400 placeholder, gray-500 notification body, primary-600 active',
    'topbar label) — see docs/todo-verify-resolution.md.', '',
    `- Components: ${summary.components}`,
    `- Fixture errors: ${summary.fixtureErrors.length}${summary.fixtureErrors.length ? ` (${summary.fixtureErrors.join(', ')})` : ''}`,
    `- Axe violation nodes: ${summary.axeViolationNodes} ${JSON.stringify(summary.axeByRule)}`,
    `- Computed-style/geometry assertion failures: ${summary.assertionFailures.length}${summary.assertionFailures.length ? ` (${summary.assertionFailures.join(', ')})` : ''}`,
    '', '| Component | Category | BBox | Font | Axe nodes (rules) | Screenshot |',
    '|---|---|---|---|---|---|',
    ...results.map((r) => `| ${r.slug} | ${r.category} | ${r.bbox?.w}x${r.bbox?.h} | ${r.fontSize} | ${r.axe.reduce((n, v) => n + v.nodes, 0)}${r.axe.length ? ` (${r.axe.map((v) => v.id).join(', ')})` : ''} | ${r.screenshot} |`),
    '',
  ];
  fs.writeFileSync(path.join(outDir, 'component-matrix.md'), lines.join('\n'));
  console.log(JSON.stringify(summary, null, 1));
} finally {
  await browser?.close().catch(() => {});
  try { process.kill(-vite.pid, 'SIGTERM'); } catch {}
}
