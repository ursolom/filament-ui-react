#!/usr/bin/env node
/**
 * generate-icon-registry.mjs — scoped, tree-shakeable Heroicons.
 *
 * Icon (primitives/Icon.tsx) starts with an almost-empty registry.
 * This script scans every library module for the icon names it
 * hard-codes (o-* outline literals, bare/solid names in icon props
 * and defaults) and maintains a generated registration block in
 * that module, between <generated-icons> markers, importing exactly
 * those glyphs by name. Importing a component therefore bundles
 * only its own glyphs (plus its transitive deps'), never a whole
 * category registry — a lone Button used to carry ~100 glyphs.
 *
 * It also writes:
 *   src/icons.ts            opt-in entry registering every glyph
 *                           the library references
 *                           (`import 'filament-ui-react/icons'`)
 *   src/app-icon-registry.ts docs/app/test example icons, registered
 *                           by the app root layout, never shipped
 *                           in the library bundle
 * and removes the old per-category icon-registry.ts files.
 *
 * Consumer-passed icon names are NOT covered by the per-module
 * blocks: register them with registerIcons() (see Icon.tsx).
 *
 * Usage: node scripts/generate-icon-registry.mjs [--check]
 */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');

const CATEGORIES = [
  'actions', 'forms', 'infolists', 'navigation', 'notifications',
  'panels', 'primitives', 'schemas', 'tables', 'widgets',
];

/** Normalized kebab (hyphens stripped) -> Pascal component name. */
const known = new Map();
for (const entry of readdirSync(join(root, 'node_modules/@heroicons/react/24/outline'))) {
  if (!entry.endsWith('Icon.d.ts')) continue;
  const component = entry.replace(/\.d\.ts$/, '');
  known.set(component.replace(/Icon$/, '').toLowerCase(), component);
}
const lookup = (kebab) => known.get(kebab.replace(/-/g, '').toLowerCase());

/** Strip comments, respecting string/template literals. */
function stripComments(text) {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end === -1 ? text.length : end + 2;
      out += ' ';
    } else if (ch === '/' && next === '/') {
      const end = text.indexOf('\n', i);
      i = end === -1 ? text.length : end;
    } else if (ch === "'" || ch === '"' || ch === '`') {
      let j = i + 1;
      while (j < text.length && text[j] !== ch) {
        if (text[j] === '\\') j += 1;
        j += 1;
      }
      out += text.slice(i, j + 1);
      i = j + 1;
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

const BLOCK_RE = /\/\* <generated-icons>[\s\S]*?\/\* <\/generated-icons> \*\/\n(?:\n\n?)?/;

/** Icon names referenced by one module's source. */
function scanModule(rawText) {
  const text = stripComments(rawText.replace(BLOCK_RE, ''));
  const outline = new Set();
  const solid = new Set();
  const add = (set, kebab) => {
    const component = lookup(kebab);
    if (component) set.add(component);
  };
  const addBare = (name) => {
    if (name.startsWith('o-')) add(outline, name.slice(2));
    else if (/^[smc]-/.test(name)) add(solid, name.slice(2));
    else add(solid, name);
  };
  // Prefixed literals anywhere: 'o-bolt', "heroicon-s-eye", …
  for (const m of text.matchAll(/['"`](?:heroicon-)?(o|s|m|c)-([a-z0-9-]+)['"`]/g)) {
    add(m[1] === 'o' ? outline : solid, m[2]);
  }
  // icon-ish assignments: icon: 'check', prefixIcon="…",
  // completedIcon ?? 'check', tableIcon: 'pencil-square', …
  for (const m of text.matchAll(
    /\b\w*[Ii]con\w*\s*(?:\?\?|:|=)\s*['"`]([a-z][a-z0-9-]*)['"`]/g,
  )) {
    addBare(m[1]);
  }
  // icon-ish JSX expressions: icon={revealed ? 's-eye' : 's-eye-slash'},
  // icon={emptyState?.icon ?? 'circle-stack'}, name={…} on <Icon>.
  for (const m of text.matchAll(/\b\w*[Ii]con\w*\s*=\{([^}]*)\}/g)) {
    for (const lit of m[1].matchAll(/['"`]([a-z][a-z0-9-]*)['"`]/g)) addBare(lit[1]);
  }
  for (const tag of text.matchAll(/<Icon\b[^>]*>/g)) {
    for (const lit of tag[0].matchAll(/['"`]([a-z][a-z0-9-]*)['"`]/g)) {
      // Skip className/size values: only name= carries glyphs.
      const before = tag[0].slice(0, lit.index);
      if (/\bname\s*=\s*\{?[^}]*$/.test(before)) addBare(lit[1]);
    }
  }
  return { outline, solid };
}

function setsFor({ outline, solid }) {
  return [
    { key: 'outline', path: '@heroicons/react/24/outline', names: outline, prefix: 'Outline' },
    { key: 'solid', path: '@heroicons/react/24/solid', names: solid, prefix: 'Solid' },
    { key: 'mini', path: '@heroicons/react/20/solid', names: solid, prefix: 'Mini' },
    { key: 'micro', path: '@heroicons/react/16/solid', names: solid, prefix: 'Micro' },
  ].filter((set) => set.names.size > 0);
}

function registrationLines(sets, registerImport) {
  const lines = [];
  for (const set of sets) {
    lines.push('import {');
    for (const component of [...set.names].sort()) {
      lines.push(`  ${component} as ${set.prefix}${component},`);
    }
    lines.push(`} from '${set.path}';`);
  }
  if (registerImport) lines.push(registerImport);
  lines.push('registerIcons({');
  for (const set of sets) {
    lines.push(`  ${set.key}: {`);
    for (const component of [...set.names].sort()) {
      lines.push(`    ${component}: ${set.prefix}${component},`);
    }
    lines.push('  },');
  }
  lines.push('});');
  return lines;
}

function* walk(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (/\.tsx?$/.test(entry.name)) yield path;
  }
}

/** registerIcons import specifier for a src-relative module. */
function registerImportFor(rel) {
  if (rel.startsWith('components/primitives/')) {
    return "import { registerIcons } from './Icon';";
  }
  if (rel.startsWith('components/')) {
    return "import { registerIcons } from '../primitives/Icon';";
  }
  if (rel.startsWith('layout/')) {
    return "import { registerIcons } from '../components/primitives/Icon';";
  }
  return "import { registerIcons } from './components/primitives/Icon';";
}

/** Insert/replace/remove the generated block after the import block. */
function withBlock(rel, text, scanned) {
  const sets = setsFor(scanned);
  const stripped = text.replace(BLOCK_RE, '');
  if (sets.length === 0) return stripped;
  const block = [
    '/* <generated-icons> Hard-coded glyphs for this module only;',
    ' * regenerated by scripts/generate-icon-registry.mjs. */',
    ...registrationLines(sets, registerImportFor(rel)),
    '/* </generated-icons> */',
    '',
  ].join('\n');
  // End of the leading import block (imports may span lines and
  // interleave with blank lines / comments already in the file).
  const lines = stripped.split('\n');
  let insertAt = 0;
  let inImport = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^import\s/.test(line) || /^import['"]/.test(line)) inImport = true;
    if (inImport) {
      insertAt = i + 1;
      if (/;\s*$/.test(line) || /^import\s+['"][^'"]+['"];?$/.test(line)) {
        inImport = false;
      }
    } else if (insertAt > 0 && line.trim() !== '' && !line.trim().startsWith('//')) {
      break;
    }
  }
  lines.splice(insertAt, 0, block);
  return lines.join('\n');
}

const outputs = new Map(); // rel path -> content (null = delete)
const union = { outline: new Set(), solid: new Set() };

// Per-module blocks: library components + layout shell.
for (const dir of ['src/components', 'src/layout']) {
  for (const abs of walk(join(root, dir))) {
    const rel = relative(join(root, 'src'), abs);
    if (rel.endsWith('index.ts') || rel.endsWith('icon-registry.ts')) continue;
    if (rel === 'components/primitives/Icon.tsx') continue; // alias seed
    const text = readFileSync(abs, 'utf8');
    const scanned = scanModule(text);
    for (const name of scanned.outline) union.outline.add(name);
    for (const name of scanned.solid) union.solid.add(name);
    const next = withBlock(rel, text, scanned);
    if (next !== text) outputs.set(join('src', rel), next);
  }
}

// Old per-category registries are gone (scoped blocks replace them).
for (const category of CATEGORIES) {
  const rel = `src/components/${category}/icon-registry.ts`;
  if (existsSync(join(root, rel))) outputs.set(rel, null);
}

// Opt-in union entry.
{
  const sets = setsFor(union);
  outputs.set('src/icons.ts', [
    '/**',
    ' * Opt-in icon registry — registers every Heroicon the library',
    ' * itself references, so consumer-passed names (icon="o-bolt")',
    ' * resolve without per-glyph registerIcons() calls:',
    ' *',
    " *   import 'filament-ui-react/icons';",
    ' *',
    ' * Generated by scripts/generate-icon-registry.mjs — do not edit.',
    ' * Importing this entry is deliberately all-or-nothing; skip it',
    ' * and register only your own glyphs to keep bundles small.',
    ' */',
    ...registrationLines(
      sets,
      "import { registerIcons } from './components/primitives/Icon';",
    ),
    '',
    "export { registerIcons } from './components/primitives/Icon';",
    "export type { HeroiconComponent } from './components/primitives/Icon';",
    '',
  ].join('\n'));
}

// Docs/app/test example icons.
{
  const scanned = { outline: new Set(), solid: new Set() };
  for (const dir of ['src/docs', 'app', 'tests']) {
    for (const abs of walk(join(root, dir))) {
      const found = scanModule(readFileSync(abs, 'utf8'));
      for (const name of found.outline) scanned.outline.add(name);
      for (const name of found.solid) scanned.solid.add(name);
    }
  }
  const sets = setsFor(scanned);
  outputs.set('src/app-icon-registry.ts', [
    '/**',
    ' * Generated by scripts/generate-icon-registry.mjs — do not edit.',
    ' * Docs/app/test example icons, registered by the app root',
    ' * layout; never shipped in the library bundle.',
    ' */',
    ...registrationLines(
      sets,
      "import { registerIcons } from './components/primitives/Icon';",
    ),
    '',
  ].join('\n'));
}

let stale = false;
for (const [rel, content] of outputs) {
  const abs = join(root, rel);
  if (checkOnly) {
    const current = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
    if (current !== content) {
      console.error(`stale: ${rel}`);
      stale = true;
    }
  } else if (content === null) {
    rmSync(abs, { force: true });
  } else {
    writeFileSync(abs, content);
  }
}
if (checkOnly && stale) process.exit(1);
console.log(
  checkOnly
    ? 'icon registrations up to date'
    : `icon registrations written: ${outputs.size} files ` +
        `(union ${union.outline.size} outline + ${union.solid.size} solid glyphs)`,
);
