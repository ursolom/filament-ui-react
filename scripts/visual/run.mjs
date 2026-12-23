#!/usr/bin/env node
/**
 * Visual audit runner — existing deps only, no installs.
 * Probes for screenshot/reference capabilities and reports BLOCKED
 * honestly instead of faking them, then runs the Vitest visual suite
 * (computed-style + a11y subset) and writes docs/visual-audit/report.md.
 *
 * Usage: node scripts/visual/run.mjs
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
const onPath = (bin) => spawnSync('which', [bin], { encoding: 'utf8' }).status === 0;

const capabilities = [
  {
    name: 'screenshot harness (Playwright/Puppeteer + browser)',
    ok: Boolean(allDeps.playwright || allDeps['@playwright/test'] || allDeps.puppeteer) &&
      (onPath('chromium') || onPath('chromium-browser') || onPath('google-chrome')),
    detail: `playwright dep: ${Boolean(allDeps.playwright || allDeps['@playwright/test'])}, puppeteer dep: ${Boolean(allDeps.puppeteer)}, chromium/chrome on PATH: ${onPath('chromium') || onPath('chromium-browser') || onPath('google-chrome')}`,
  },
  {
    name: 'axe-core',
    ok: Boolean(allDeps['axe-core'] || allDeps['@axe-core/playwright'] || allDeps['jest-axe'] || allDeps['vitest-axe']),
    detail: 'no axe package in dependencies/devDependencies; hand-rolled subset used instead',
  },
  {
    name: 'PHP Filament reference app',
    ok: onPath('php'),
    detail: `php on PATH: ${onPath('php')}; pinned source checkout present: ${fs.existsSync(path.join(root, '../filament-ui/repos/filament/packages'))}`,
  },
  {
    name: 'computed-style (Tailwind compiler + jsdom)',
    ok: Boolean(allDeps.tailwindcss && allDeps.jsdom && allDeps.vitest),
    detail: 'tailwindcss compile() + jsdom getComputedStyle (cascade/var/calc resolve to px)',
  },
  {
    name: 'layout geometry (getBoundingClientRect)',
    ok: false,
    detail: 'jsdom has no layout engine; rects are 0 by construction',
  },
];

console.log('Capability probe:');
for (const cap of capabilities) {
  console.log(`  ${cap.ok ? 'OK     ' : 'BLOCKED'} ${cap.name} — ${cap.detail}`);
}

const run = spawnSync(
  'npx',
  ['vitest', 'run', 'tests/visual', '--reporter=verbose'],
  { cwd: root, stdio: 'inherit', env: { ...process.env, VISUAL_AUDIT_WRITE: '1' } },
);
const suiteOk = run.status === 0;

const resultsFile = path.join(root, 'docs/visual-audit/results.json');
const results = fs.existsSync(resultsFile)
  ? JSON.parse(fs.readFileSync(resultsFile, 'utf8')).results
  : [];
const violations = results.flatMap((r) =>
  r.a11yViolations.map((v) => `- ${r.id} @ ${r.viewport}: [${v.rule}] ${v.detail}`),
);

const report = `# Visual audit — ${new Date().toISOString().slice(0, 10)}

Local only. Fixtures: \`tests/visual/fixtures.tsx\` (10 categories).
Viewports (same for React fixtures and any future PHP reference):
desktop 1440x900, mobile 390x844.
Expected values traced to filamentphp/filament @
5a081a5ee54487f36924ccc6c7a3455184e2248d (see tests/visual/harness.ts).

## Capabilities

${capabilities.map((c) => `- ${c.ok ? 'OK' : '**BLOCKED**'} — ${c.name}: ${c.detail}`).join('\n')}

Screenshots, pixel diffing, layout geometry and PHP-reference rendering
are BLOCKED above; nothing in this report claims them. Computed-style
and the a11y subset below are real measurements.

## Suite result

Vitest visual suite: **${suiteOk ? 'PASS' : 'FAIL'}**
(${results.length} fixture/viewport renders recorded in results.json)

## A11y subset violations (hand-rolled, NOT axe-core)

${violations.length ? violations.join('\n') : 'None.'}

## Unblock path

1. Add Playwright + axe-core as devDependencies (needs user approval —
   new deps), screenshot FIXTURES at VIEWPORTS, diff against baselines.
2. Run a PHP Filament reference (needs PHP + the demo app) rendering
   the same fixtures at the same viewports for side-by-side diffing.
`;
fs.mkdirSync(path.join(root, 'docs/visual-audit'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/visual-audit/report.md'), report);
console.log(`\nWrote docs/visual-audit/report.md (suite ${suiteOk ? 'PASS' : 'FAIL'})`);
process.exit(suiteOk ? 0 : 1);
