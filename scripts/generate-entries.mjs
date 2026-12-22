#!/usr/bin/env node
/**
 * generate-entries.mjs — per-component package entry points.
 *
 * Reads the component inventory from src/docs/components-data.ts
 * (name / slug / category for every documented component) and
 * generates one tiny re-export module per component under
 * src/entries/components/<category>/<slug>.ts, e.g.
 *
 *   export { Button } from '../../../components/primitives/Button';
 *   export type { ButtonProps } from '../../../components/primitives/Button';
 *
 * Those files are the tsup inputs behind the
 * `filament-ui-react/components/<category>/<slug>` subpath exports,
 * so consumers can import a single component without pulling a
 * whole category barrel into their bundle graph. The canonical
 * subpath carries the category segment; a flat
 * `filament-ui-react/components/<slug>` alias pointing at the
 * same dist file is also emitted for every slug that is unique
 * across categories (docs slugs already disambiguate the nine
 * names exported by two categories with a category prefix, e.g.
 * `forms-toggle` vs `primitives-toggle`, so today all 189 slugs
 * get the flat alias).
 *
 * The script also rewrites the `exports` map in package.json from
 * the same inventory, so the published subpaths can never drift
 * from the generated entries. It only writes package.json when
 * the exports map actually changes.
 *
 * Source-module resolution, in order:
 *   1. the category barrel (src/components/<category>/index.ts) —
 *      this preserves deliberate indirection such as the lazy
 *      editor wrappers in forms/lazyEditors.tsx;
 *   2. a scan of the category's modules for a direct
 *      `export function/const/class <Name>` (covers components
 *      the barrel does not re-export, e.g. SmoothCaret).
 *
 * Props types: every exported `*Props` type belonging to the
 * component (NameProps, SchemaNameProps, PanelNameProps, …) found
 * in the barrel or the source module is re-exported as a type.
 *
 * Usage: node scripts/generate-entries.mjs [--check]
 *   --check  fail (exit 1) if entries or exports are stale,
 *            without writing anything.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');

const CATEGORIES = [
  'actions',
  'forms',
  'infolists',
  'navigation',
  'notifications',
  'panels',
  'primitives',
  'schemas',
  'tables',
  'widgets',
];

/* ------------------------------------------------------------------ */
/* Inventory                                                           */
/* ------------------------------------------------------------------ */

function readInventory() {
  const text = readFileSync(join(root, 'src/docs/components-data.ts'), 'utf8');
  const entries = [];
  const re = /"name":\s*"([^"]+)",\s*"slug":\s*"([^"]+)",\s*"category":\s*"([^"]+)"/g;
  for (const match of text.matchAll(re)) {
    entries.push({ name: match[1], slug: match[2], category: match[3] });
  }
  if (entries.length === 0) {
    throw new Error('No components parsed from src/docs/components-data.ts');
  }
  const seen = new Set();
  for (const entry of entries) {
    if (!CATEGORIES.includes(entry.category)) {
      throw new Error(`Unknown category "${entry.category}" for ${entry.name}`);
    }
    const key = `${entry.category}/${entry.slug}`;
    if (seen.has(key)) throw new Error(`Duplicate component subpath: ${key}`);
    seen.add(key);
  }
  return entries;
}

/* ------------------------------------------------------------------ */
/* Barrel + module scanning                                            */
/* ------------------------------------------------------------------ */

/**
 * Parse `export { A, type B, C as D } from './Module'` statements.
 * Returns [{ exported, local, isType, source }] where source is the
 * module path relative to src/components/<category>/ without the
 * leading './' (may contain '../' for cross-category re-exports).
 */
function parseBarrel(category) {
  const text = readFileSync(join(root, 'src/components', category, 'index.ts'), 'utf8');
  const out = [];
  const re = /export\s+(type\s+)?\{([^}]+)\}\s*from\s*'([^']+)'/g;
  for (const match of text.matchAll(re)) {
    const source = match[3].replace(/^\.\//, '');
    const allTypes = Boolean(match[1]);
    for (let part of match[2].split(',')) {
      part = part.trim();
      if (!part) continue;
      const isType = allTypes || part.startsWith('type ');
      if (part.startsWith('type ')) part = part.slice('type '.length).trim();
      const [local, exported] = part.split(/\s+as\s+/).map((s) => s.trim());
      out.push({ exported: exported ?? local, local, isType, source });
    }
  }
  return out;
}

/** Exported names declared directly in one module file. */
function moduleExports(filePath) {
  const text = readFileSync(filePath, 'utf8');
  const values = new Set();
  const types = new Set();
  for (const match of text.matchAll(
    /export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g,
  )) {
    values.add(match[1]);
  }
  for (const match of text.matchAll(/export\s+(?:interface|type|enum)\s+([A-Za-z_$][\w$]*)/g)) {
    types.add(match[1]);
  }
  // export { A, type B, C as D }  (with or without `from '...'`)
  for (const match of text.matchAll(/export\s+(type\s+)?\{([^}]+)\}/g)) {
    for (let part of match[2].split(',')) {
      part = part.trim();
      if (!part) continue;
      const isType = Boolean(match[1]) || part.startsWith('type ');
      if (part.startsWith('type ')) part = part.slice('type '.length).trim();
      const exported = part.split(/\s+as\s+/).pop().trim();
      if (/^[A-Za-z_$][\w$]*$/.test(exported)) {
        (isType ? types : values).add(exported);
      }
    }
  }
  return { values, types };
}

function findDefiningModule(category, name) {
  const dir = join(root, 'src/components', category);
  for (const file of readdirSync(dir).sort()) {
    if (!/\.(ts|tsx)$/.test(file) || file === 'index.ts') continue;
    if (moduleExports(join(dir, file)).values.has(name)) {
      return file.replace(/\.(ts|tsx)$/, '');
    }
  }
  return null;
}

/**
 * Resolve one component to { source, propsTypes } where source is
 * relative to src/components/<category>/ (no extension).
 */
function resolveComponent(entry, barrel) {
  const { name, category } = entry;
  const fromBarrel = barrel.find((b) => !b.isType && b.exported === name);
  const source = fromBarrel?.source ?? findDefiningModule(category, name);
  if (!source) return null;

  // Props types for this component: `<Name>Props` or a prefixed
  // variant (SchemaActionsProps). Candidates,
  // in priority order: types the source module itself exports,
  // barrel type exports (the lazy-editor values come from
  // lazyEditors.tsx while their props types live in the real
  // editor modules), and the category types.ts (DataTableProps,
  // WidgetProps, PanelPageProps, …). Sub-component props from
  // the same file (DropdownHeaderProps) belong to their own
  // entry, not this one, unless they also match the rule above.
  const matches = (t) =>
    t === `${name}Props` ||
    t === `Schema${name}Props` ||
    t === `Panel${name}Props`;
  const byName = new Map(); // type name -> source module
  const sourceFile = ['.tsx', '.ts']
    .map((ext) => join(root, 'src/components', category, source + ext))
    .find((p) => existsSync(p));
  if (sourceFile) {
    for (const t of moduleExports(sourceFile).types) {
      if (matches(t)) byName.set(t, source);
    }
  }
  for (const b of barrel) {
    if (b.isType && matches(b.exported) && !byName.has(b.exported)) {
      byName.set(b.exported, b.source);
    }
  }
  const typesFile = join(root, 'src/components', category, 'types.ts');
  if (existsSync(typesFile)) {
    for (const t of moduleExports(typesFile).types) {
      if (matches(t) && !byName.has(t)) byName.set(t, 'types');
    }
  }
  const propsTypes = [...byName.entries()]
    .map(([typeName, typeSource]) => ({ name: typeName, source: typeSource }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { source, propsTypes };
}

/* ------------------------------------------------------------------ */
/* Entry files                                                         */
/* ------------------------------------------------------------------ */

function entryContent(entry, resolved) {
  const importPath = (source) =>
    `../../../components/${entry.category}/${source}`;
  const lines = [
    '// Generated by scripts/generate-entries.mjs — do not edit.',
    `// filament-ui-react/components/${entry.category}/${entry.slug}`,
    `export { ${entry.name} } from '${importPath(resolved.source)}';`,
  ];
  if (entry.category !== 'primitives') {
    lines.push(
      `import '../../../components/${entry.category}/icon-registry';`,
    );
  }
  // Group props types by the module they are imported from.
  const bySource = new Map();
  for (const t of resolved.propsTypes) {
    if (!bySource.has(t.source)) bySource.set(t.source, []);
    bySource.get(t.source).push(t.name);
  }
  for (const [source, names] of bySource) {
    lines.push(`export type { ${names.join(', ')} } from '${importPath(source)}';`);
  }
  return lines.join('\n') + '\n';
}

/* ------------------------------------------------------------------ */
/* package.json exports map                                            */
/* ------------------------------------------------------------------ */

function jsExport(distPath, typesPath = distPath) {
  // Nested types conditions: the package is "type": "module", so
  // CJS consumers need .d.cts declarations to avoid false-ESM
  // types under moduleResolution node16/nodenext. Declaration
  // files mirror the src/ tree (tsc emit, rootDir src), so the
  // types path differs from the JS path for barrel entries:
  // components -> components/index, layout -> layout/index,
  // per-component -> entries/components/<category>/<slug>.
  return {
    import: {
      types: `./dist/${typesPath}.d.ts`,
      default: `./dist/${distPath}.js`,
    },
    require: {
      types: `./dist/${typesPath}.d.cts`,
      default: `./dist/${distPath}.cjs`,
    },
  };
}

/**
 * Entry map shared by tsup.config.ts (JS bundles) and
 * the declaration build (tsconfig.package.json): dist path -> source.
 */
function buildManifest(inventory) {
  const manifest = {
    index: 'src/index.ts',
    components: 'src/components/index.ts',
    layout: 'src/layout/index.ts',
    tokens: 'src/tokens/index.ts',
    state: 'src/state/index.ts',
    adapters: 'src/adapters.ts',
    hooks: 'src/hooks.ts',
    'state/react': 'src/state/react.tsx',
  };
  for (const category of CATEGORIES) {
    manifest[`components/${category}`] = `src/components/${category}/index.ts`;
  }
  for (const entry of inventory) {
    manifest[`components/${entry.category}/${entry.slug}`] =
      `src/entries/components/${entry.category}/${entry.slug}.ts`;
  }
  return manifest;
}

function buildExports(inventory) {
  const exportsMap = {};
  exportsMap['.'] = jsExport('index');
  exportsMap['./components'] = jsExport('components', 'components/index');
  for (const category of CATEGORIES) {
    exportsMap[`./components/${category}`] = jsExport(
      `components/${category}`,
      `components/${category}/index`,
    );
  }
  const slugCounts = new Map();
  for (const entry of inventory) {
    slugCounts.set(entry.slug, (slugCounts.get(entry.slug) ?? 0) + 1);
  }
  for (const entry of inventory) {
    const target = jsExport(
      `components/${entry.category}/${entry.slug}`,
      `entries/components/${entry.category}/${entry.slug}`,
    );
    exportsMap[`./components/${entry.category}/${entry.slug}`] = target;
    // Flat alias (same dist file) when the slug is unambiguous
    // and does not shadow a category subpath.
    if (slugCounts.get(entry.slug) === 1 && !CATEGORIES.includes(entry.slug)) {
      exportsMap[`./components/${entry.slug}`] = target;
    }
  }
  exportsMap['./layout'] = jsExport('layout', 'layout/index');
  exportsMap['./tokens'] = jsExport('tokens', 'tokens/index');
  exportsMap['./state'] = jsExport('state', 'state/index');
  exportsMap['./adapters'] = jsExport('adapters');
  exportsMap['./hooks'] = jsExport('hooks');
  exportsMap['./state/react'] = jsExport('state/react', 'state/react');
  // Stylesheets. Component CSS uses Tailwind v4 @apply, so these
  // are source sheets for the consumer's Tailwind pipeline (see
  // README), copied verbatim into dist by scripts/copy-css.mjs.
  exportsMap['./styles.css'] = './dist/styles.css';
  exportsMap['./tokens.css'] = './dist/tokens.css';
  exportsMap['./layout.css'] = './dist/layout.css';
  exportsMap['./layout/layout.css'] = './dist/layout.css';
  exportsMap['./motion.css'] = './dist/motion.css';
  for (const category of CATEGORIES) {
    exportsMap[`./components/${category}.css`] = `./dist/components/${category}.css`;
    exportsMap[`./components/${category}/${category}.css`] =
      `./dist/components/${category}.css`;
  }
  exportsMap['./components/forms/easymde-upstream.css'] =
    './dist/components/forms/easymde-upstream.css';
  exportsMap['./components/forms/filepond-upstream.css'] =
    './dist/components/forms/filepond-upstream.css';
  exportsMap['./components/forms/nouislider-upstream.css'] =
    './dist/components/forms/nouislider-upstream.css';
  exportsMap['./package.json'] = './package.json';
  return exportsMap;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

function main() {
  const inventory = readInventory();
  const barrels = Object.fromEntries(CATEGORIES.map((c) => [c, parseBarrel(c)]));

  const missing = [];
  const files = new Map(); // relative path -> content
  for (const entry of inventory) {
    const resolved = resolveComponent(entry, barrels[entry.category]);
    if (!resolved) {
      missing.push(`${entry.category}/${entry.name}`);
      continue;
    }
    files.set(
      join('src/entries/components', entry.category, `${entry.slug}.ts`),
      entryContent(entry, resolved),
    );
  }
  if (missing.length > 0) {
    throw new Error(`Components not found in src/components: ${missing.join(', ')}`);
  }

  files.set(
    join('src/entries/manifest.json'),
    JSON.stringify(buildManifest(inventory), null, 2) + '\n',
  );
  files.set(
    join('src/entries/README.md'),
    [
      '# Generated package entries',
      '',
      'One re-export module per documented component, generated by',
      '`scripts/generate-entries.mjs` from `src/docs/components-data.ts`.',
      'Do not edit these files by hand — run `bun run generate:entries`',
      '(also run automatically by `build:package` / `prepack`).',
      '',
      `Components: ${inventory.length} across ${CATEGORIES.length} categories.`,
      'Each file backs the `filament-ui-react/components/<category>/<slug>`',
      'subpath export, plus a flat `filament-ui-react/components/<slug>`',
      'alias to the same dist file when the slug is unique across',
      'categories (docs slugs prefix the nine duplicated names, e.g.',
      '`forms-toggle` vs `primitives-toggle`).',
      '',
    ].join('\n'),
  );

  const entriesDir = join(root, 'src/entries');
  let stale = [];
  if (checkOnly) {
    for (const [rel, content] of files) {
      const abs = join(root, rel);
      if (!existsSync(abs) || readFileSync(abs, 'utf8') !== content) stale.push(rel);
    }
    // Files on disk that are no longer generated are stale too.
    const walk = (dir) => {
      if (!existsSync(dir)) return;
      for (const name of readdirSync(dir, { withFileTypes: true })) {
        const abs = join(dir, name.name);
        if (name.isDirectory()) walk(abs);
        else if (!files.has(relative(root, abs))) stale.push(relative(root, abs));
      }
    };
    walk(entriesDir);
  } else {
    rmSync(entriesDir, { recursive: true, force: true });
    for (const [rel, content] of files) {
      const abs = join(root, rel);
      mkdirSync(dirname(abs), { recursive: true });
      writeFileSync(abs, content);
    }
  }

  // package.json exports
  const pkgPath = join(root, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const nextExports = buildExports(inventory);
  const exportsChanged = JSON.stringify(pkg.exports) !== JSON.stringify(nextExports);
  if (exportsChanged && !checkOnly) {
    pkg.exports = nextExports;
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  }

  const perCategory = CATEGORIES.map(
    (c) => `${c} ${inventory.filter((e) => e.category === c).length}`,
  ).join(', ');
  console.log(`components: ${inventory.length} (${perCategory})`);
  console.log(`entry files: ${inventory.length} + manifest.json + README under src/entries/`);
  console.log(`exports map: ${Object.keys(nextExports).length} subpaths`);

  if (checkOnly && (stale.length > 0 || exportsChanged)) {
    console.error('STALE — run: node scripts/generate-entries.mjs');
    for (const rel of stale.slice(0, 20)) console.error(`  ${rel}`);
    if (exportsChanged) console.error('  package.json (exports)');
    process.exit(1);
  }
  console.log(checkOnly ? 'entries + exports are up to date' : 'entries + exports written');
}

main();
