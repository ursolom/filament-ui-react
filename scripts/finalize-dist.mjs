#!/usr/bin/env node
/**
 * finalize-dist.mjs — declarations + dist fixups after tsup.
 *
 * 1. Emits TypeScript declarations with tsc
 *    (tsconfig.package.json: declaration-only, rootDir src,
 *    outDir dist), so dist/*.d.ts mirrors the src/ tree and
 *    shared types ship once instead of being inlined into every
 *    entry. tsup's own dts mode is not used: its wrapper calls
 *    the compiler API that TypeScript 7 removed, and
 *    rollup-plugin-dts runs out of memory bundling 204 entries.
 * 2. Rewrites relative directory imports in .d.ts files
 *    (`from './components'`, `from '../primitives'`) to
 *    explicit `.../index` paths. Without this, TypeScript
 *    resolves the specifier to the sibling JS entry file
 *    (dist/components.js) instead of the declaration barrel
 *    (dist/components/index.d.ts) and the re-exported names
 *    vanish from the types.
 * 3. Copies every .d.ts to .d.cts for the `require` types
 *    condition (the package is "type": "module"; pointing CJS
 *    consumers at .d.ts would be false-ESM types under
 *    moduleResolution node16/nodenext). The library has no
 *    default exports, so no export-assignment rewriting is
 *    needed, and extensionless relative imports inside a
 *    .d.cts resolve to the sibling .d.cts first.
 * 4. Hoists the `'use client'` banner to the very first line of
 *    CJS files. esbuild emits `"use strict";…` before the
 *    banner, and React Server Component tooling expects the
 *    directive at the top of the file.
 * 5. Verifies every file referenced by the package.json
 *    `exports` map exists in dist (CSS targets are checked
 *    after scripts/copy-css.mjs runs — see build:package order:
 *    this script runs before copy-css, so .css targets are
 *    verified by copy-css's own source checks; JS/types targets
 *    are verified here).
 */
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

/* 1. Declarations via tsc (on PATH under bun/npm run). */
const tsc = spawnSync('tsc -p tsconfig.package.json', {
  cwd: root,
  shell: true,
  stdio: 'inherit',
});
if (tsc.status !== 0) {
  console.error('tsc declaration emit failed');
  process.exit(tsc.status ?? 1);
}

/* 2 + 3 + 4. Walk dist once. */
let declarations = 0;
let hoisted = 0;
let rewrittenImports = 0;
const rewriteDirectoryImports = (path) => {
  const text = readFileSync(path, 'utf8');
  const next = text.replace(
    /(from\s+|import\s*\(\s*)(['"])(\.[^'"]*)\2/g,
    (match, prefix, quote, specifier) => {
      const target = join(dirname(path), specifier);
      const isDirectory =
        existsSync(target) && statSync(target).isDirectory();
      if (isDirectory && existsSync(join(target, 'index.d.ts'))) {
        rewrittenImports += 1;
        return `${prefix}${quote}${specifier}/index${quote}`;
      }
      return match;
    },
  );
  if (next !== text) writeFileSync(path, next);
};
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(path);
    } else if (entry.name.endsWith('.d.ts')) {
      rewriteDirectoryImports(path);
      copyFileSync(path, path.slice(0, -'.d.ts'.length) + '.d.cts');
      declarations += 1;
    } else if (entry.name.endsWith('.cjs')) {
      const text = readFileSync(path, 'utf8');
      const banner = "'use client';";
      if (text.includes(banner) && !text.startsWith(banner)) {
        writeFileSync(path, banner + '\n' + text.replace(banner, ''));
        hoisted += 1;
      }
    }
  }
};
walk(dist);

/* 5. Verify exports targets (JS + types; CSS comes later). */
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const targets = new Set();
const collect = (value) => {
  if (typeof value === 'string') targets.add(value);
  else if (value && typeof value === 'object') Object.values(value).forEach(collect);
};
Object.values(pkg.exports).forEach(collect);
const missing = [...targets].filter(
  (target) =>
    target.startsWith('./dist/') &&
    !target.endsWith('.css') &&
    !existsSync(join(root, target)),
);
if (missing.length > 0) {
  console.error(`Missing exports targets:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}

console.log(
  `dts: ${declarations} .d.ts + .d.cts pairs, ` +
    `${rewrittenImports} directory imports rewritten; ` +
    `'use client' hoisted in ${hoisted} .cjs files; ` +
    `${targets.size} exports targets verified`,
);
