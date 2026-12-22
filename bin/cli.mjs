#!/usr/bin/env node
/**
 * filament-ui-react CLI — install only what you need, shadcn-style.
 *
 *   npx filament-ui-react init
 *   npx filament-ui-react add button
 *   npx filament-ui-react add text-input file-upload forms
 *   npx filament-ui-react list [category]
 *
 * `add` copies the component source plus only its transitive
 * dependencies (shared primitives, schema runtime, adapters,
 * tokens, category styles) into your project — default
 * src/components/filament-ui-react/, mirroring the library layout
 * so relative imports keep working. Barrel imports are rewritten
 * to direct module imports, icon registries are pruned to the
 * glyphs the copied files actually reference, and missing npm
 * dependencies are installed with your package manager
 * (--no-install to skip). You own the copied code.
 *
 * Prefer the package? Every component is also a tree-shakeable
 * subpath: import { Button } from
 * 'filament-ui-react/components/primitives/button'.
 */
import { execSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const registryPath = join(pkgRoot, 'registry/registry.json');
const payloadRoot = join(pkgRoot, 'registry/files');
const CONFIG_FILE = 'filament-ui-react.json';
const DEFAULT_DIR = 'src/components/filament-ui-react';

function loadRegistry() {
  if (!existsSync(registryPath)) {
    console.error(
      'Registry not found. If you are running from the repo, run:\n' +
        '  node scripts/generate-registry.mjs',
    );
    process.exit(1);
  }
  return JSON.parse(readFileSync(registryPath, 'utf8'));
}

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const [key, value] = arg.slice(2).split('=');
      flags[key] = value ?? (argv[i + 1]?.startsWith('--') ? true : argv[++i] ?? true);
      if (flags[key] === undefined) flags[key] = true;
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional };
}

function readConfig(cwd) {
  const path = join(cwd, CONFIG_FILE);
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function writeConfig(cwd, config) {
  writeFileSync(join(cwd, CONFIG_FILE), JSON.stringify(config, null, 2) + '\n');
}

function detectPackageManager(cwd) {
  if (existsSync(join(cwd, 'bun.lock')) || existsSync(join(cwd, 'bun.lockb'))) return 'bun';
  if (existsSync(join(cwd, 'pnpm-lock.yaml'))) return 'pnpm';
  if (existsSync(join(cwd, 'yarn.lock'))) return 'yarn';
  return 'npm';
}

function installDeps(cwd, deps) {
  if (!deps.length) return;
  const pm = detectPackageManager(cwd);
  const command =
    pm === 'npm'
      ? `npm install ${deps.join(' ')}`
      : pm === 'yarn'
        ? `yarn add ${deps.join(' ')}`
        : `${pm} add ${deps.join(' ')}`;
  console.log(`Installing dependencies: ${command}`);
  execSync(command, { cwd, stdio: 'inherit' });
}

function missingDeps(cwd, deps) {
  const pkgPath = join(cwd, 'package.json');
  if (!existsSync(pkgPath)) return deps;
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const installed = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
    ...(pkg.peerDependencies ?? {}),
  };
  return deps.filter((dep) => !installed[dep]);
}

/** Icon component names referenced by copied sources, so registries
 *  can be pruned to exactly those glyphs. */
function referencedIcons(contents) {
  const names = new Set();
  const toPascal = (kebab) =>
    kebab
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('') + 'Icon';
  for (const text of contents) {
    for (const match of text.matchAll(/['"`](?:heroicon-)?[osmc]-([a-z0-9-]+)['"`]/g)) {
      names.add(toPascal(match[1]));
    }
    for (const match of text.matchAll(
      /\b(?:icon|badgeIcon|prefixIcon|suffixIcon|hintIcon)\s*(?:\?\?|:|=)\s*['"`]([a-z][a-z0-9-]*)['"`]/g,
    )) {
      names.add(toPascal(match[1].replace(/^o-/, '')));
    }
  }
  // Component-internal defaults.
  for (const name of [
    'ChevronLeftIcon', 'ChevronRightIcon', 'ChevronDownIcon', 'XMarkIcon',
    'CheckIcon', 'ExclamationCircleIcon', 'InformationCircleIcon',
    'ExclamationTriangleIcon', 'CheckCircleIcon', 'EllipsisVerticalIcon',
    'MagnifyingGlassIcon', 'HomeIcon', 'FunnelIcon', 'CircleStackIcon',
  ]) {
    names.add(name);
  }
  return names;
}

/** Prune a generated icon-registry.ts to referenced glyphs only. */
function pruneIconRegistry(content, used) {
  const lines = content.split('\n').filter((line) => {
    const importMatch = line.match(/^\s+(\w+Icon) as (?:Outline|Solid|Mini|Micro)\1,/);
    if (importMatch) return used.has(importMatch[1]);
    const entryMatch = line.match(/^\s+(\w+Icon): (?:Outline|Solid|Mini|Micro)\1,/);
    if (entryMatch) return used.has(entryMatch[1]);
    return true;
  });
  // Drop now-empty import blocks / registry sets.
  return lines
    .join('\n')
    .replace(/import \{\n\} from '[^']+';\n/g, '')
    .replace(/ {2}(outline|solid|mini|micro): \{\n {2}\},\n/g, '');
}

function resolveItems(registry, names) {
  const items = [];
  for (const raw of names) {
    const name = raw.trim();
    if (registry.categories[name]) {
      for (const slug of registry.categories[name]) {
        items.push(registry.components[slug]);
      }
      continue;
    }
    const bySlug = registry.components[name];
    const byName = Object.values(registry.components).find(
      (item) => item.name.toLowerCase() === name.toLowerCase(),
    );
    const item = bySlug ?? byName;
    if (!item) {
      console.error(
        `Unknown component or category: ${name}\n` +
          `Categories: ${Object.keys(registry.categories).join(', ')}\n` +
          'Run `filament-ui-react list` to see every component.',
      );
      process.exit(1);
    }
    items.push(item);
  }
  // Dedupe by slug, keep order.
  const seen = new Set();
  return items.filter((item) =>
    seen.has(item.slug) ? false : (seen.add(item.slug), true),
  );
}

function cssSnippet(dir, cssFiles) {
  const lines = cssFiles.map((rel) => {
    const path = join(dir, rel).replace(/\\/g, '/');
    return `@import "./${path.replace(/^\.\//, '')}";`;
  });
  return [
    '/* filament-ui-react styles — Tailwind v4 first, then tokens + sheets */',
    '@import "tailwindcss";',
    ...lines,
  ].join('\n');
}

function cmdInit(flags) {
  const cwd = process.cwd();
  const dir = flags.dir ?? DEFAULT_DIR;
  const existing = readConfig(cwd);
  const config = {
    dir,
    installed: existing?.installed ?? [],
    css: existing?.css ?? ['tokens/tokens.css'],
  };
  // Copy the token sheet so the project has its theme foundation.
  const tokensSrc = join(payloadRoot, 'tokens/tokens.css');
  const tokensDest = join(cwd, dir, 'tokens/tokens.css');
  mkdirSync(dirname(tokensDest), { recursive: true });
  if (existsSync(tokensSrc) && !existsSync(tokensDest)) {
    cpSync(tokensSrc, tokensDest);
  }
  writeConfig(cwd, config);
  console.log(`Initialized filament-ui-react in ${dir}/`);
  console.log(`Config written to ${CONFIG_FILE}`);
  console.log('\nAdd the styles to your CSS entry:\n');
  console.log(cssSnippet(dir, config.css));
  console.log('\nThen add components:  npx filament-ui-react add button');
}

function cmdAdd(names, flags) {
  if (!names.length) {
    console.error('Usage: filament-ui-react add <component|category> [...]');
    process.exit(1);
  }
  const cwd = process.cwd();
  const registry = loadRegistry();
  const config = readConfig(cwd) ?? { dir: DEFAULT_DIR, installed: [], css: [] };
  const dir = flags.dir ?? config.dir ?? DEFAULT_DIR;
  const items = resolveItems(registry, names);

  const files = new Set();
  const css = new Set(config.css ?? []);
  const deps = new Set();
  const rewrites = new Map();
  for (const item of items) {
    for (const file of item.files) files.add(file);
    for (const sheet of item.css) css.add(sheet);
    for (const dep of item.dependencies) deps.add(dep);
    for (const [file, list] of Object.entries(item.rewrites ?? {})) {
      if (!rewrites.has(file)) rewrites.set(file, []);
      rewrites.get(file).push(...list);
    }
  }
  for (const sheet of css) files.add(sheet);

  // Read payloads, apply barrel rewrites, collect icon usage.
  const contents = new Map();
  for (const rel of files) {
    const src = join(payloadRoot, rel);
    if (!existsSync(src)) {
      console.error(`Registry payload missing: ${rel} (regenerate the registry)`);
      process.exit(1);
    }
    let content = readFileSync(src, 'utf8');
    for (const rewrite of rewrites.get(rel) ?? []) {
      content = content.split(rewrite.from).join(rewrite.to);
    }
    contents.set(rel, content);
  }
  // Include already-installed files so re-running add for another
  // component never prunes glyphs earlier components still use.
  const existingContents = [];
  const walkExisting = (absDir) => {
    if (!existsSync(absDir)) return;
    for (const entry of readdirSync(absDir, { withFileTypes: true })) {
      const abs = join(absDir, entry.name);
      if (entry.isDirectory()) walkExisting(abs);
      else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('icon-registry.ts')) {
        existingContents.push(readFileSync(abs, 'utf8'));
      }
    }
  };
  walkExisting(join(cwd, dir));
  const usedIcons = referencedIcons([
    ...[...contents.entries()]
      .filter(([rel]) => !rel.endsWith('icon-registry.ts'))
      .map(([, content]) => content),
    ...existingContents,
  ]);
  for (const [rel, content] of contents) {
    if (rel.endsWith('icon-registry.ts')) {
      contents.set(rel, pruneIconRegistry(content, usedIcons));
    }
  }

  const dryRun = Boolean(flags['dry-run']);
  let written = 0;
  let skipped = 0;
  for (const [rel, content] of [...contents.entries()].sort()) {
    const dest = join(cwd, dir, rel);
    if (existsSync(dest) && !flags.overwrite) {
      const current = readFileSync(dest, 'utf8');
      if (current === content) {
        skipped += 1;
        continue;
      }
      // Icon registries merge by regeneration: always refresh them
      // so newly added components find their glyphs.
      if (!rel.endsWith('icon-registry.ts')) {
        skipped += 1;
        continue;
      }
    }
    if (!dryRun) {
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, content);
    }
    written += 1;
  }

  const missing = missingDeps(cwd, [...deps].sort());
  console.log(
    `${dryRun ? '[dry-run] ' : ''}Added ${items.map((i) => i.name).join(', ')}: ` +
      `${written} files written, ${skipped} unchanged/skipped -> ${dir}/`,
  );
  if (deps.size) {
    console.log(`Dependencies: ${[...deps].sort().join(', ')}`);
  }
  if (missing.length && !flags['no-install'] && !dryRun) {
    installDeps(cwd, missing);
  } else if (missing.length) {
    console.log(`Install missing dependencies: ${missing.join(' ')}`);
  }

  if (!dryRun) {
    const installed = new Set(config.installed ?? []);
    for (const item of items) installed.add(item.slug);
    writeConfig(cwd, {
      dir,
      installed: [...installed].sort(),
      css: [...css].sort(),
    });
  }

  console.log('\nImport from the copied source, e.g.:');
  for (const item of items.slice(0, 5)) {
    const entry = item.entry.replace(/\.(tsx?|css)$/, '');
    console.log(
      `  import { ${item.name} } from './${join(dir, entry).replace(/\\/g, '/')}';`,
    );
  }
  console.log('\nStyles (CSS entry):\n');
  console.log(cssSnippet(dir, [...css].sort()));
}

function cmdList(names) {
  const registry = loadRegistry();
  const categories = names.length
    ? names
    : Object.keys(registry.categories);
  for (const category of categories) {
    const slugs = registry.categories[category];
    if (!slugs) {
      console.error(`Unknown category: ${category}`);
      process.exit(1);
    }
    console.log(`\n${category} (${slugs.length})`);
    for (const slug of slugs) {
      const item = registry.components[slug];
      console.log(
        `  ${slug.padEnd(28)} ${item.name}  (${item.files.length} files` +
          `${item.dependencies.length ? `, deps: ${item.dependencies.join(', ')}` : ''})`,
      );
    }
  }
  console.log('\nlibrary: hooks, adapters');
}

const [command, ...rest] = process.argv.slice(2);
const { flags, positional } = parseArgs(rest);
switch (command) {
  case 'init':
    cmdInit(flags);
    break;
  case 'add':
    cmdAdd(positional, flags);
    break;
  case 'list':
    cmdList(positional);
    break;
  default:
    console.log(
      [
        'filament-ui-react — install only the components you need',
        '',
        'Usage:',
        '  npx filament-ui-react init [--dir src/components/filament-ui-react]',
        '  npx filament-ui-react add <component|category> [...] [--dir <path>] [--overwrite] [--no-install] [--dry-run]',
        '  npx filament-ui-react list [category]',
        '',
        'Examples:',
        '  npx filament-ui-react add button',
        '  npx filament-ui-react add text-input file-upload',
        '  npx filament-ui-react add forms',
        '  npx filament-ui-react add hooks',
      ].join('\n'),
    );
    if (command && command !== 'help' && command !== '--help') {
      process.exit(1);
    }
}
