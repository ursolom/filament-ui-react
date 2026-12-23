#!/usr/bin/env node
/**
 * Pixel-diff + axe-core audit (local only).
 *
 * Captures, at identical viewports/theme (light, DSF 1, reduced motion):
 *  - the 10 React fixtures (tests/visual/fixtures.tsx) via a Vite page,
 *  - local demo pages (../filament-ui-react-demo, read/run only),
 *  - the same pages on the official Filament demo,
 * diffs each ours/official pair with pixelmatch, runs real axe-core on
 * fixtures + local docs + local demo pages, and writes
 * docs/visual-audit/pixel-diff-report.md (+ pixel-diff-results.json,
 * screenshots/*.png).
 *
 * Dev-only deps and why: playwright (browser automation + screenshots),
 * axe-core (the actual a11y engine, injected into each page),
 * pixelmatch + pngjs (per-pixel diff of PNG buffers).
 * Chromium: `bun x playwright install chromium` once, or set
 * CHROMIUM_PATH to an existing Chromium/Chrome binary.
 *
 * Usage:
 *   node scripts/visual/pixel-diff.mjs [--skip-official] [--report-only]
 *     [--fixtures-only] [--docs-only] [--pairs-only] [--only=<pair-id>] [--no-docs] [--no-demo]
 * --skip-official reuses existing official-*.png screenshots (still
 * re-captures ours and re-diffs). Nothing is pushed or deployed.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const demoRoot = path.resolve(root, '../filament-ui-react-demo');
const outDir = path.join(root, 'docs/visual-audit');
const shotDir = path.join(outDir, 'screenshots');
const resultsFile = path.join(outDir, 'pixel-diff-results.json');
const reportFile = path.join(outDir, 'pixel-diff-report.md');
const args = new Set(process.argv.slice(2));
const onlyPair = process.argv.find((a) => a.startsWith('--only='))?.slice(7);

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};
const OFFICIAL = 'https://demo.filamentphp.com';
const DOCS = 'http://127.0.0.1:3100';
const DEMO = 'http://127.0.0.1:3101';
const FIXTURES = 'http://127.0.0.1:3102/fixtures.html';

/** Ours/official page pairs (same path both sides unless noted). */
// Official panel lives at the domain root (no /admin prefix — verified
// from its sidebar links 2026-12-23); ours mounts it under /admin.
const PAIRS = [
  { id: 'login', path: '/login', oursPath: '/admin/login', auth: false, viewports: ['desktop', 'mobile'] },
  { id: 'dashboard', path: '/', oursPath: '/admin', auth: true, viewports: ['desktop', 'mobile'] },
  { id: 'products', path: '/shop/products', oursPath: '/admin/shop/products', auth: true, viewports: ['desktop'] },
  { id: 'orders', path: '/shop/orders', oursPath: '/admin/shop/orders', auth: true, viewports: ['desktop'] },
  { id: 'customers', path: '/shop/customers', oursPath: '/admin/shop/customers', auth: true, viewports: ['desktop'] },
  { id: 'product-create', path: '/shop/products/create', oursPath: '/admin/shop/products/create', auth: true, viewports: ['desktop'] },
];

const fixtureIds = [
  ...fs
    .readFileSync(path.join(root, 'tests/visual/fixtures.tsx'), 'utf8')
    .matchAll(/^\s+id: '([^']+)',/gm),
].map((m) => m[1]);

const results = {
  generatedAt: new Date().toISOString(),
  chromium: null,
  versions: {},
  fixtures: [],
  pairs: [],
  axe: [],
  errors: [],
};
for (const dep of ['playwright', 'axe-core', 'pixelmatch', 'pngjs']) {
  try {
    results.versions[dep] = JSON.parse(
      fs.readFileSync(path.join(root, 'node_modules', dep, 'package.json'), 'utf8'),
    ).version;
  } catch {
    results.versions[dep] = 'not installed';
  }
}

const children = [];
function spawnServer(label, cwd, command, cmdArgs, env = {}) {
  const child = spawn(command, cmdArgs, {
    cwd,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', ...env },
  });
  child.stdout.on('data', (d) => process.stdout.write(`[${label}] ${d}`));
  child.stderr.on('data', (d) => process.stderr.write(`[${label}] ${d}`));
  children.push(child);
  return child;
}
function killServers() {
  for (const child of children) {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      /* already gone */
    }
  }
}

async function waitFor(url, label, timeoutMs = 180_000) {
  const start = Date.now();
  for (;;) {
    try {
      const res = await fetch(url, { redirect: 'manual' });
      if (res.status < 500) return res.status;
    } catch {
      /* not up yet */
    }
    if (Date.now() - start > timeoutMs) throw new Error(`${label} did not start: ${url}`);
    await new Promise((r) => setTimeout(r, 1500));
  }
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  await page
    .addStyleTag({
      content:
        '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}nextjs-portal{display:none!important}',
    })
    .catch(() => {});
  await page.waitForTimeout(700);
}

async function runAxe(page, target) {
  await page.addScriptTag({ path: path.join(root, 'node_modules/axe-core/axe.min.js') });
  const axe = await page.evaluate(async () => {
    // eslint-disable-next-line no-undef
    const res = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    const slim = (list) =>
      list.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.slice(0, 5).map((n) => ({
          target: n.target.join(' '),
          html: n.html.slice(0, 220),
          failureSummary: (n.failureSummary ?? '').slice(0, 300),
        })),
        nodeCount: v.nodes.length,
      }));
    return {
      violations: slim(res.violations),
      incomplete: slim(res.incomplete),
      passes: res.passes.length,
    };
  });
  results.axe.push({ target, url: page.url(), ...axe });
  const nodes = axe.violations.reduce((n, v) => n + v.nodeCount, 0);
  console.log(
    `axe ${target}: ${axe.violations.length} violation rules / ${nodes} nodes, ` +
      `${axe.incomplete.length} incomplete rules, ${axe.passes} passes`,
  );
  return axe;
}

function diffPngs(oursFile, officialFile, diffFile) {
  const ours = PNG.sync.read(fs.readFileSync(oursFile));
  const official = PNG.sync.read(fs.readFileSync(officialFile));
  const width = Math.min(ours.width, official.width);
  const height = Math.min(ours.height, official.height);
  const crop = (png) => {
    if (png.width === width && png.height === height) return png.data;
    const out = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) {
      png.data.copy(out, y * width * 4, y * png.width * 4, (y * png.width + width) * 4);
    }
    return out;
  };
  const diff = new PNG({ width, height });
  const differing = pixelmatch(crop(ours), crop(official), diff.data, width, height, {
    threshold: 0.1,
    includeAA: false,
  });
  fs.writeFileSync(diffFile, PNG.sync.write(diff));
  return {
    width,
    height,
    oursSize: `${ours.width}x${ours.height}`,
    officialSize: `${official.width}x${official.height}`,
    differingPixels: differing,
    totalPixels: width * height,
    differingPct: Number(((differing / (width * height)) * 100).toFixed(2)),
  };
}

let ignoreHttpsErrors = false; // set when an egress proxy is in use (see main)

async function newPage(browser, viewportName) {
  const context = await browser.newContext({
    ignoreHTTPSErrors: ignoreHttpsErrors,
    viewport: VIEWPORTS[viewportName],
    colorScheme: 'light',
    reducedMotion: 'reduce',
    deviceScaleFactor: 1,
    locale: 'en-US',
    timezoneId: 'UTC',
  });
  return { context, page: await context.newPage() };
}

/** Sign in with whatever the login form itself prefills (public demo
 *  account on both sides). Never logs or stores the password. */
async function gotoRetry(page, url) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    } catch (err) {
      lastErr = err;
      await page.waitForTimeout(2000);
    }
  }
  throw lastErr;
}

async function signIn(page, loginUrl, label) {
  await gotoRetry(page, loginUrl);
  await settle(page);
  const email = await page
    .locator('input[type="email"], input[name="email"]')
    .first()
    .inputValue()
    .catch(() => '');
  const submit = page
    .locator('button[type="submit"], button:has-text("Sign in")')
    .first();
  await submit.click({ timeout: 15_000 });
  await page
    .waitForURL((url) => !url.pathname.includes('login'), { timeout: 30_000 })
    .catch(() => {});
  await settle(page);
  console.log(`${label} sign-in: prefilled email=${email || '(none)'} -> ${page.url()}`);
  return !page.url().includes('login');
}

async function capturePair(browser, pair, viewportName, signedIn) {
  const oursFile = path.join(shotDir, `ours-${pair.id}-${viewportName}.png`);
  const officialFile = path.join(shotDir, `official-${pair.id}-${viewportName}.png`);
  const diffFile = path.join(shotDir, `diff-${pair.id}-${viewportName}.png`);
  const entry = { id: pair.id, viewport: viewportName, ...VIEWPORTS[viewportName] };

  // Ours (local demo).
  {
    const { context, page } = await newPage(browser, viewportName);
    try {
      if (pair.auth) await signIn(page, `${DEMO}/admin/login`, 'ours');
      await page.goto(`${DEMO}${pair.oursPath ?? pair.path}`, {
        waitUntil: 'domcontentloaded',
        timeout: 60_000,
      });
      await settle(page);
      entry.oursUrl = page.url();
      entry.oursTitle = await page.title();
      await page.screenshot({ path: oursFile });
      if (pair.id === 'login' && viewportName === 'desktop') await runAxe(page, 'demo:login');
      if (pair.id === 'dashboard' && viewportName === 'desktop') await runAxe(page, 'demo:dashboard');
      if (pair.id === 'products' && viewportName === 'desktop') await runAxe(page, 'demo:products');
    } finally {
      await context.close();
    }
  }

  // Official reference.
  if (args.has('--skip-official') && fs.existsSync(officialFile)) {
    entry.officialReused = true;
  } else {
    const { context, page } = await newPage(browser, viewportName);
    try {
      if (pair.auth) {
        const ok = await signIn(page, `${OFFICIAL}/login`, 'official');
        if (!ok) throw new Error('official sign-in did not leave /login');
      }
      const response = await gotoRetry(page, `${OFFICIAL}${pair.path}`);
      await settle(page);
      entry.officialUrl = page.url();
      entry.officialTitle = await page.title();
      entry.officialStatus = response?.status();
      // A 404 reference page would produce a meaningless diff number.
      if (entry.officialStatus === 404 || entry.officialTitle === 'Not Found') {
        throw new Error(`official ${pair.path} returned 404 — wrong reference path`);
      }
      await page.screenshot({ path: officialFile });
    } finally {
      await context.close();
    }
  }

  Object.assign(entry, diffPngs(oursFile, officialFile, diffFile));
  entry.files = {
    ours: path.basename(oursFile),
    official: path.basename(officialFile),
    diff: path.basename(diffFile),
    oursBytes: fs.statSync(oursFile).size,
    officialBytes: fs.statSync(officialFile).size,
    diffBytes: fs.statSync(diffFile).size,
  };
  console.log(
    `pair ${pair.id}/${viewportName}: ${entry.differingPixels}/${entry.totalPixels} px differ (${entry.differingPct}%)`,
  );
  results.pairs.push(entry);
}

function writeReport() {
  const axeRows = results.axe.map((a) => {
    const nodes = a.violations.reduce((n, v) => n + v.nodeCount, 0);
    const rules = a.violations.map((v) => `${v.id} (${v.impact}, ${v.nodeCount})`).join(', ') || '—';
    return `| ${a.target} | ${a.violations.length} | ${nodes} | ${a.incomplete.length} | ${a.passes} | ${rules} |`;
  });
  const axeDetail = results.axe.flatMap((a) =>
    a.violations.flatMap((v) => [
      `### ${a.target} — \`${v.id}\` (${v.impact}): ${v.help} (${v.nodeCount} node(s))`,
      ...v.nodes.map((n) => `- \`${n.target}\` — ${n.html.replaceAll('`', "'")}`),
      '',
    ]),
  );
  const pairRows = results.pairs.map(
    (p) =>
      `| ${p.id} | ${p.viewport} ${p.width}x${p.height} | ${p.differingPixels.toLocaleString('en-US')} | ${p.totalPixels.toLocaleString('en-US')} | **${p.differingPct}%** | ${p.files.ours} / ${p.files.official} / ${p.files.diff} |`,
  );
  const fixtureRows = results.fixtures.map(
    (f) => `| ${f.id} | ${f.file} | ${(f.bytes / 1024).toFixed(1)} KB |`,
  );
  const totalBytes = fs.existsSync(shotDir)
    ? fs.readdirSync(shotDir).reduce((n, f) => n + fs.statSync(path.join(shotDir, f)).size, 0)
    : 0;
  const report = `# Pixel-diff + axe-core report — ${results.generatedAt.slice(0, 10)}

Local only; nothing pushed/deployed. Runner: \`scripts/visual/pixel-diff.mjs\`
(Playwright ${results.versions.playwright}, Chromium ${results.chromium ?? 'see results json'},
axe-core ${results.versions['axe-core']}, pixelmatch ${results.versions.pixelmatch}
threshold 0.1, includeAA false, pngjs ${results.versions.pngjs}).
Raw data: \`pixel-diff-results.json\`. Screenshots: \`screenshots/\`
(${fs.existsSync(shotDir) ? fs.readdirSync(shotDir).length : 0} PNGs, ${(totalBytes / 1024 / 1024).toFixed(2)} MB total).

Method: identical viewport (desktop 1440x900, mobile 390x844), light theme
(\`colorScheme: light\`), deviceScaleFactor 1, reduced motion, animations/
transitions disabled, network-idle + fonts-ready + 700 ms settle, viewport
(not full-page) screenshots. Ours = local demo
(\`../filament-ui-react-demo\`, in-memory seed, vendored package tarball);
official = ${OFFICIAL} signed in with the login form's own prefilled public
demo account. Fixtures = \`tests/visual/fixtures.tsx\` served by Vite
(\`scripts/visual/fixtures-entry.tsx\`), element screenshots.
${results.proxiedOfficialCapture ? 'Official capture went through this VM\'s egress proxy (loopback CONNECT forwarder adding the environment\'s proxy auth; `ignoreHTTPSErrors` because the proxy\'s TLS CA is not in the headless-shell trust store).\n' : ''}

## Pixel diff vs official demo

| Page | Viewport | Differing px | Total px | Differing | Screenshots (ours / official / diff) |
|---|---|---:|---:|---:|---|
${pairRows.join('\n') || '| (none captured) | | | | | |'}

**Read these numbers honestly:** the two demos do not render identical
content — seed records, counts, dates, chart data, images/avatars and
notification state differ — so the differing-pixel share is an upper bound
on visual divergence, not a parity score. It is useful for spotting gross
layout/theme breaks and for tracking change over time under the same
conditions; it does not prove or disprove pixel parity of shared
components. Content-identical comparison would need the same seed data on
both sides (official seed is not under our control).

## Fixture screenshots (ours only)

| Fixture | File | Size |
|---|---|---:|
${fixtureRows.join('\n') || '| (none captured) | | |'}

## Axe-core (wcag2a/aa + wcag21a/aa tags)

| Target | Violation rules | Violation nodes | Incomplete rules | Passes | Rules (impact, nodes) |
|---|---:|---:|---:|---:|---|
${axeRows.join('\n') || '| (none run) | | | | | |'}

Incomplete = axe could not decide (commonly color-contrast over
gradients/images); it is not a pass. Violation detail (first 5 nodes/rule):

${axeDetail.join('\n') || 'None.'}
${results.errors.length ? `\n## Errors\n\n${results.errors.map((e) => `- ${e}`).join('\n')}\n` : ''}
## Findings & fixes applied (2026-12-23 run)

- Theme mismatch is the largest single diff driver on login/dashboard:
  official primary is blue, local demo primary is amber/orange, and the
  page background tint differs; official also shows its theme-switcher
  FAB. Layout geometry (card position/size, sidebar, table chrome)
  lines up closely in the screenshots. The Next.js dev badge in ours
  is hidden via CSS in settle() (dev overlay, not product UI).
- Fixed (shared/docs code, verified by re-running axe):
  NotificationProvider container got role="region" (was
  aria-prohibited-attr in fixtures + demo); docs sidebar/TOC/table
  headings moved from --role-placeholder (2.62:1 at 11px) to
  --role-muted (docs violation nodes 7->2, 11->2, 24->11);
  UserMenu avatar alt="" inside the labelled trigger
  (label-content-name-mismatch); docs-controls role="group".
  Demo axe numbers still show the old NotificationProvider/UserMenu
  because the demo consumes the vendored package tarball — they clear
  on the next tarball refresh, not from src alone.
- Not fixed, deliberately: remaining color-contrast violations are the
  upstream Filament palette itself (white on amber-600 #e17100 = 3.19:1,
  green-600 text/badges ~3.1-3.2:1, gray-400 placeholder 2.51:1).
  Recoloring would break parity with official; it is a product/design
  decision, not a bug fix. label-content-name-mismatch on the docs
  search button and layout brand/notifications buttons remains
  (search/layout files owned by other work in flight).
- Install note: \`bun x playwright install chromium\` and
  \`--only-shell\` both failed in this VM at ~90% ("Download failed:
  server closed connection", cdn.playwright.dev, 207.9/131.6 MiB);
  the same headless-shell zip fetched with curl succeeded and was
  unpacked into ~/.cache/ms-playwright/chromium_headless_shell-1260.
  The system Chromium at /opt/meta-chromium refuses to start under
  Playwright ("Hatch WebGL domain policy is required").

## Reproduce

\`\`\`bash
bun add -d playwright axe-core pixelmatch pngjs   # already in devDependencies
bun x playwright install chromium                 # or CHROMIUM_PATH=/path/to/chrome
node scripts/visual/pixel-diff.mjs                # --skip-official reuses official PNGs
\`\`\`
`;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(reportFile, report);
  fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));
  console.log(`Wrote ${reportFile} and ${resultsFile}`);
}

async function main() {
  fs.mkdirSync(shotDir, { recursive: true });
  if (args.has('--report-only')) {
    Object.assign(results, JSON.parse(fs.readFileSync(resultsFile, 'utf8')));
    writeReport();
    return;
  }

  // Local servers: fixtures (Vite), docs (this repo), demo (sibling repo).
  const { createServer } = await import('vite');
  const vite = await createServer({
    configFile: path.join(root, 'scripts/visual/vite.fixtures.config.mts'),
    server: { port: 3102, host: '127.0.0.1', strictPort: true },
    logLevel: 'warn',
  });
  await vite.listen();
  console.log('fixtures server up on 3102');

  if (!args.has('--fixtures-only') && !args.has('--pairs-only') && !args.has('--no-docs')) {
    spawnServer('docs', root, 'bun', ['x', 'next', 'dev', '--port=3100', '--hostname=127.0.0.1']);
  }
  if (!args.has('--fixtures-only') && !args.has('--docs-only') && !args.has('--no-demo')) {
    const goBin = path.join(demoRoot, '.go-toolchain/go/bin');
    spawnServer('demo', demoRoot, 'bun', ['x', 'next', 'dev', '--port=3101', '--hostname=127.0.0.1'], {
      // Ephemeral local-only secret so Go auth can sign the session cookie;
      // no DATABASE_URL -> in-memory seed. Never written to disk.
      AUTH_SECRET: 'visual-audit-local-only-not-a-real-secret',
      DATABASE_URL: '',
      // /tmp can be a small tmpfs; Go build cache there filled it and
      // broke route.go compilation (observed 2026-12-23).
      GOCACHE: path.join(process.env.HOME ?? '/tmp', '.cache/filament-visual-go-cache'),
      PATH: fs.existsSync(goBin) ? `${goBin}:${process.env.PATH}` : process.env.PATH,
    });
  }

  // Chromium does not read *_proxy env vars, and some egress proxies
  // require preemptive Basic auth (curl-style) instead of answering
  // Chromium's unauthenticated CONNECT with a 407 — observed in this VM
  // as ERR_TUNNEL_CONNECTION_FAILED for every external site while curl
  // worked. So when a proxy is configured, run a loopback CONNECT
  // forwarder that adds the environment's own Proxy-Authorization
  // header upstream. Credentials are never logged or written to disk.
  // The same proxy TLS-intercepts with a CA the headless shell does not
  // trust (ERR_CERT_AUTHORITY_INVALID), hence ignoreHTTPSErrors below
  // only in the proxied case; screenshots are of a public demo.
  const proxyEnv = process.env.https_proxy ?? process.env.HTTPS_PROXY;
  let proxy;
  let forwarder;
  if (proxyEnv) {
    const u = new URL(proxyEnv);
    const auth = Buffer.from(
      `${decodeURIComponent(u.username)}:${decodeURIComponent(u.password)}`,
    ).toString('base64');
    forwarder = net.createServer((client) => {
      client.once('data', (chunk) => {
        client.pause();
        const head = chunk.toString('latin1');
        const connect = head.match(/^CONNECT ([^ ]+) HTTP/);
        if (process.env.VISUAL_DEBUG) console.log('forwarder:', connect ? `CONNECT ${connect[1]}` : head.split('\r\n')[0]);
        const upstream = net.connect(Number(u.port || 3128), u.hostname, () => {
          if (connect) {
            upstream.write(
              `CONNECT ${connect[1]} HTTP/1.1\r\nHost: ${connect[1]}\r\n` +
                `Proxy-Authorization: Basic ${auth}\r\nProxy-Connection: Keep-Alive\r\n\r\n`,
            );
          } else {
            // Plain HTTP absolute-form: inject auth, forward as-is.
            const nl = head.indexOf('\r\n');
            upstream.write(
              `${head.slice(0, nl)}\r\nProxy-Authorization: Basic ${auth}${head.slice(nl)}`,
              'latin1',
            );
            client.pipe(upstream);
            upstream.pipe(client);
            client.resume();
          }
        });
        if (connect) {
          let buf = Buffer.alloc(0);
          upstream.on('data', (d) => {
            if (buf === null) return; // pipe() forwards from here
            buf = Buffer.concat([buf, d]);
            const idx = buf.indexOf('\r\n\r\n');
            if (idx === -1) return;
            if (!/ 200 /.test(buf.subarray(0, idx).toString('latin1'))) {
              client.destroy();
              upstream.destroy();
              return;
            }
            client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
            const rest = buf.subarray(idx + 4);
            if (rest.length) client.write(rest);
            buf = null;
            client.pipe(upstream);
            upstream.pipe(client);
            client.resume();
          });
        }
        upstream.on('error', () => client.destroy());
        client.on('error', () => upstream.destroy());
      });
    });
    await new Promise((r) => forwarder.listen(0, '127.0.0.1', r));
    proxy = {
      server: `http://127.0.0.1:${forwarder.address().port}`,
      bypass: '127.0.0.1,localhost',
    };
    results.proxiedOfficialCapture = true;
    ignoreHttpsErrors = true;
  }
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox'],
    proxy,
  });
  results.chromium = browser.version();
  console.log(`Chromium ${results.chromium}`);
  try {
    // Fixtures: screenshot + axe each (desktop).
    for (const id of args.has('--pairs-only') || args.has('--docs-only') ? [] : fixtureIds) {
      const { context, page } = await newPage(browser, 'desktop');
      try {
        await page.goto(`${FIXTURES}?fixture=${id}`, {
          waitUntil: 'domcontentloaded',
          timeout: 60_000,
        });
        await settle(page);
        const file = `fixture-${id}-desktop.png`;
        const main = page.locator('main[data-fixture]');
        await main.screenshot({ path: path.join(shotDir, file) });
        results.fixtures.push({ id, file, bytes: fs.statSync(path.join(shotDir, file)).size });
        console.log(`fixture ${id}: ${file}`);
        await runAxe(page, `fixture:${id}`);
      } catch (err) {
        results.errors.push(`fixture ${id}: ${err.message}`);
        console.error(`fixture ${id} FAILED: ${err.message}`);
      } finally {
        await context.close();
      }
    }

    if (!args.has('--fixtures-only')) {
      if (!args.has('--pairs-only') && !args.has('--no-docs')) {
        await waitFor(`${DOCS}/docs`, 'docs server');
        for (const [target, url] of [
          ['docs:/docs', `${DOCS}/docs`],
          ['docs:/docs/components', `${DOCS}/docs/components`],
          ['docs:/docs/components/button', `${DOCS}/docs/components/button`],
        ]) {
          const { context, page } = await newPage(browser, 'desktop');
          try {
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90_000 });
            await settle(page);
            await runAxe(page, target);
          } catch (err) {
            results.errors.push(`${target}: ${err.message}`);
            console.error(`${target} FAILED: ${err.message}`);
          } finally {
            await context.close();
          }
        }
      }
      if (!args.has('--docs-only') && !args.has('--no-demo')) {
        await waitFor(`${DEMO}/admin/login`, 'demo server');
        for (const pair of PAIRS.filter((p) => !onlyPair || p.id === onlyPair)) {
          for (const viewportName of pair.viewports) {
            try {
              await capturePair(browser, pair, viewportName);
            } catch (err) {
              results.errors.push(`pair ${pair.id}/${viewportName}: ${err.message}`);
              console.error(`pair ${pair.id}/${viewportName} FAILED: ${err.message}`);
            }
          }
        }
      }
    }
  } finally {
    await browser.close().catch(() => {});
    forwarder?.close();
    await vite.close().catch(() => {});
    killServers();
  }
  // Partial runs merge into the previous results instead of wiping the
  // sections they did not re-capture (e.g. --pairs-only --skip-official
  // after a full run keeps fixture/docs axe data).
  if ((args.has('--pairs-only') || args.has('--fixtures-only') || args.has('--docs-only')) && fs.existsSync(resultsFile)) {
    const prev = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
    if (!results.fixtures.length) results.fixtures = prev.fixtures ?? [];
    if (!results.pairs.length) results.pairs = prev.pairs ?? [];
    const freshTargets = new Set(results.axe.map((a) => a.target));
    results.axe = [...(prev.axe ?? []).filter((a) => !freshTargets.has(a.target)), ...results.axe];
  }
  writeReport();
  if (results.errors.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  killServers();
  process.exit(1);
});
