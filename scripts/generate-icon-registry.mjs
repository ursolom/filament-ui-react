#!/usr/bin/env node
/**
 * generate-icon-registry.mjs — tree-shakeable Heroicons.
 *
 * The Icon component used to namespace-import all four Heroicons
 * sets (~324 icons × 4), so importing a single Button bundled
 * ~1 MB of SVG paths. Instead, this script scans the repo for the
 * icon names actually referenced (o-* outline literals anywhere,
 * bare/solid names in icon props) and generates
 * src/components/primitives/icon-registry.ts with named imports
 * for exactly those icons.
 *
 * Library consumers who need other icons register them at runtime:
 *   import { registerIcons } from 'filament-ui-react/components/primitives';
 *   import { RocketLaunchIcon } from '@heroicons/react/24/outline';
 *   registerIcons({ outline: { RocketLaunchIcon } });
 *
 * Usage: node scripts/generate-icon-registry.mjs [--check]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');

/** PascalCase component name -> kebab icon name (CheckCircleIcon -> check-circle). */
function toKebab(component) {
  return component
    .replace(/Icon$/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .toLowerCase();
}
function toPascal(kebab) {
  return (
    kebab
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('') + 'Icon'
  );
}

/** All heroicon names that exist (from the installed package). */
const outlineDir = join(root, 'node_modules/@heroicons/react/24/outline');
const known = new Map(); // kebab -> Pascal
for (const entry of readdirSync(outlineDir)) {
  if (entry.endsWith('Icon.d.ts')) {
    const component = entry.replace(/\.d\.ts$/, '');
    known.set(toKebab(component), component);
  }
}

function* walk(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (/\.(ts|tsx)$/.test(entry.name)) yield path;
  }
}


const CATEGORIES = [
  'actions', 'forms', 'infolists', 'navigation', 'notifications',
  'panels', 'schemas', 'tables', 'widgets',
];

/** Scan a set of directories for referenced icon names. */
function scan(dirs) {
  const outlineUsed = new Set();
  const solidUsed = new Set();
  const addOutline = (name) => { if (known.has(name)) outlineUsed.add(name); };
  const addSolid = (name) => { if (known.has(name)) solidUsed.add(name); };
  for (const dir of dirs) {
    for (const file of walk(join(root, dir))) {
      if (file.endsWith('icon-registry.ts')) continue;
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(/['"`](?:heroicon-)?o-([a-z0-9-]+)['"`]/g)) addOutline(match[1]);
      for (const match of text.matchAll(/['"`](?:heroicon-)?[smc]-([a-z0-9-]+)['"`]/g)) addSolid(match[1]);
      for (const match of text.matchAll(
        /\b(?:icon|badgeIcon|prefixIcon|suffixIcon|hintIcon|emptyIcon|leadingIcon|trailingIcon)\s*(?:\?\?|:|=)\s*['"`]([a-z][a-z0-9-]*)['"`]/g,
      )) {
        const name = match[1];
        if (name.startsWith('o-')) addOutline(name.slice(2));
        else addSolid(name);
      }
      for (const match of text.matchAll(/<Icon[^>]*\bname=["'`]([a-z][a-z0-9-]*)["'`]/g)) {
        const name = match[1];
        if (name.startsWith('o-')) addOutline(name.slice(2));
        else addSolid(name);
      }
    }
  }
  return { outlineUsed, solidUsed };
}

function setsFor({ outlineUsed, solidUsed }) {
  return [
    { key: 'outline', path: '@heroicons/react/24/outline', names: outlineUsed, prefix: 'Outline' },
    { key: 'solid', path: '@heroicons/react/24/solid', names: solidUsed, prefix: 'Solid' },
    { key: 'mini', path: '@heroicons/react/20/solid', names: solidUsed, prefix: 'Mini' },
    { key: 'micro', path: '@heroicons/react/16/solid', names: solidUsed, prefix: 'Micro' },
  ];
}

function importLines(sets) {
  const lines = [];
  for (const set of sets) {
    const names = [...set.names].sort();
    if (!names.length) continue;
    lines.push('import {');
    for (const name of names) {
      const component = known.get(name) ?? toPascal(name);
      lines.push(`  ${component} as ${set.prefix}${component},`);
    }
    lines.push(`} from '${set.path}';`);
  }
  return lines;
}

function registryObjectLines(sets, indent = '  ') {
  const lines = [];
  for (const set of sets) {
    const names = [...set.names].sort();
    if (!names.length) continue;
    lines.push(`${indent}${set.key}: {`);
    for (const name of names) {
      const component = known.get(name) ?? toPascal(name);
      lines.push(`${indent}  ${component}: ${set.prefix}${component},`);
    }
    lines.push(`${indent}},`);
  }
  return lines;
}

const HEADER = [
  '/**',
  ' * Generated by scripts/generate-icon-registry.mjs — do not edit.',
  ' * Named imports for exactly the Heroicons referenced here, so',
  ' * bundlers tree-shake the rest (namespace-importing all four',
  ' * sets put ~1 MB of SVG paths into a single Button).',
  ' */',
];

const outputs = new Map();

// Core registry: primitives + layout icons, imported by Icon itself.
{
  const scanned = scan(['src/components/primitives', 'src/layout', 'src/tokens']);
  for (const name of [
    'chevron-left', 'chevron-right', 'magnifying-glass', 'home',
    'x-mark', 'check', 'exclamation-circle', 'information-circle',
    'exclamation-triangle', 'check-circle', 'ellipsis-vertical',
    'chevron-down', 'funnel', 'circle-stack', 'eye', 'eye-slash',
  ]) {
    if (known.has(name)) {
      scanned.outlineUsed.add(name);
      scanned.solidUsed.add(name);
    }
  }
  const sets = setsFor(scanned);
  outputs.set('src/components/primitives/icon-registry.ts', [
    ...HEADER,
    "import type { ComponentType, SVGProps } from 'react';",
    '',
    ...importLines(sets),
    '',
    'export type HeroiconComponent = ComponentType<SVGProps<SVGSVGElement>>;',
    '',
    'export const ICON_REGISTRY: Record<string, Record<string, HeroiconComponent>> = {',
    ...registryObjectLines(sets),
    '};',
    '',
  ].join('\n'));
}

// Per-category registries: side-effect registration, imported by the
// category barrel and by generated per-component entries, so a
// single-component import only pays for its category's icons.
for (const category of CATEGORIES) {
  const scanned = scan([`src/components/${category}`]);
  const sets = setsFor(scanned);
  outputs.set(`src/components/${category}/icon-registry.ts`, [
    ...HEADER,
    "import { registerIcons } from '../primitives/Icon';",
    ...importLines(sets),
    '',
    'registerIcons({',
    ...registryObjectLines(sets),
    '});',
    '',
  ].join('\n'));
}

// Demo/docs/app icons (resource icons, example icons): registered
// by the app root layout, never shipped in the library bundle.
{
  const scanned = scan(['src/demo', 'src/docs', 'app', 'tests']);
  const sets = setsFor(scanned);
  outputs.set('src/app-icon-registry.ts', [
    ...HEADER,
    "import { registerIcons } from './components/primitives/Icon';",
    ...importLines(sets),
    '',
    'registerIcons({',
    ...registryObjectLines(sets),
    '});',
    '',
  ].join('\n'));
}

let stale = false;
for (const [rel, content] of outputs) {
  const abs = join(root, rel);
  if (checkOnly) {
    if (!existsSync(abs) || readFileSync(abs, 'utf8') !== content) {
      console.error(`stale: ${rel}`);
      stale = true;
    }
  } else {
    writeFileSync(abs, content);
  }
}
if (checkOnly && stale) process.exit(1);
console.log(
  checkOnly
    ? 'icon registries up to date'
    : `icon registries written: ${[...outputs.keys()].join(', ')}`,
);
