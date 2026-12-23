#!/usr/bin/env node
/**
 * generate-registry.mjs — shadcn-style component registry.
 *
 * Builds registry/registry.json + registry/files/** (the source
 * payload the CLI copies from) by walking the real import graph:
 *   - each component's entry module (barrel-resolved, lazy-editor
 *     wrappers resolved to the real component so adding FileUpload
 *     does not drag in RichEditor/MarkdownEditor/Slider),
 *   - transitive relative imports (static, dynamic, re-export, CSS),
 *   - barrel imports (from '../primitives') resolved to the direct
 *     modules behind the named imports, with a rewrite recorded so
 *     copied files import directly instead of pulling a category,
 *   - external npm dependencies per component (react/react-dom are
 *     peers, reported separately),
 *   - stylesheet files (tokens + touched category sheets).
 *
 * The CLI (bin/cli.mjs) copies only the listed files and applies
 * the rewrites. Each module registers only its own hard-coded
 * Heroicons, so copied components stay scoped automatically.
 *
 * Usage: node scripts/generate-registry.mjs
 */
import {
  cpSync,
  existsSync,
  statSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcRoot = join(root, 'src');
const CATEGORIES = [
  'actions', 'forms', 'infolists', 'navigation', 'notifications',
  'panels', 'primitives', 'schemas', 'tables', 'widgets',
];
const PEER_DEPS = new Set(['react', 'react-dom']);

/* ---------------- inventory ---------------- */

const dataText = readFileSync(join(srcRoot, 'docs/components-data.ts'), 'utf8');
const inventory = [...dataText.matchAll(
  /\{\s*"name":\s*"([^"]+)",\s*"slug":\s*"([^"]+)",\s*"category":\s*"([^"]+)"\s*\}/g,
)].map((m) => ({ name: m[1], slug: m[2], category: m[3] }));

/* ---------------- module resolution ---------------- */

const fileCache = new Map();
function read(rel) {
  if (!fileCache.has(rel)) {
    // Strip block comments so doc examples such as
    // `import 'filament-ui-react/icons'` are not parsed as deps.
    // (Payload copies below read the original files from disk.)
    fileCache.set(
      rel,
      readFileSync(join(srcRoot, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''),
    );
  }
  return fileCache.get(rel);
}

/** Resolve a relative specifier from a src-relative file. */
function resolveRelative(fromRel, spec) {
  const base = resolve(dirname(join(srcRoot, fromRel)), spec);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.css`,
    join(base, 'index.ts'),
    join(base, 'index.tsx'),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      const rel = relative(srcRoot, candidate);
      if (!rel.startsWith('..')) return rel;
    }
  }
  return null;
}

/** Parse a barrel's export map: exportedName -> { module, local, isType }. */
const barrelCache = new Map();
function barrelExports(rel) {
  if (barrelCache.has(rel)) return barrelCache.get(rel);
  const map = new Map();
  const text = read(rel);
  for (const match of text.matchAll(
    /export\s+(type\s+)?\{([^}]*)\}\s+from\s+['"]([^'"]+)['"]/g,
  )) {
    const target = resolveRelative(rel, match[3]);
    if (!target) continue;
    for (const raw of match[2].split(',')) {
      const part = raw.trim();
      if (!part) continue;
      const isType = Boolean(match[1]) || part.startsWith('type ');
      const cleaned = part.replace(/^type\s+/, '');
      const [local, exported] = cleaned.split(/\s+as\s+/).map((s) => s.trim());
      map.set(exported ?? local, { module: target, local, isType });
    }
  }
  for (const match of text.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g)) {
    const target = resolveRelative(rel, match[1]);
    if (!target || target === rel) continue;
    for (const [name, entry] of barrelExports(target)) {
      if (!map.has(name)) map.set(name, entry);
    }
  }
  barrelCache.set(rel, map);
  return map;
}

function isBarrel(rel) {
  return /(^|\/)index\.tsx?$/.test(rel);
}

/** Relative specifier from one src file to another (extensionless). */
function relativeSpecifier(fromRel, toRel) {
  let rel = relative(dirname(join(srcRoot, fromRel)), join(srcRoot, toRel));
  rel = rel.replace(/\.(tsx?|css)$/, '');
  if (!rel.startsWith('.')) rel = `./${rel}`;
  return rel;
}

/* ---------------- import graph ---------------- */

const IMPORT_RE =
  /(?:import|export)\s+(type\s+)?(?:\{([^}]*)\}|(\w+)(?:\s*,\s*\{([^}]*)\})?|\*\s+as\s+(\w+))?\s*(?:from\s+)?['"]([^'"]+)['"]/g;
const DYNAMIC_RE = /import\(\s*['"]([^'"]+)['"]\s*\)/g;
const SIDE_EFFECT_RE = /import\s+['"]([^'"]+)['"]/g;

function packageName(spec) {
  const parts = spec.split('/');
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

function parseNamed(list) {
  return list
    .split(',')
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((part) => {
      const isType = part.startsWith('type ');
      const cleaned = part.replace(/^type\s+/, '');
      const [local, alias] = cleaned.split(/\s+as\s+/).map((s) => s.trim());
      return { local, alias: alias ?? local, isType };
    });
}

/**
 * Closure for an entry module.
 * Returns { files:Set, deps:Set, rewrites: Map<file, [{from,to}]> }
 * where a rewrite replaces an exact import statement in a copied
 * file (barrel import -> direct module imports).
 */
function closure(entryRel) {
  const files = new Set();
  const deps = new Set();
  const rewrites = new Map();
  const queue = [entryRel];

  const addRewrite = (file, from, to) => {
    if (!rewrites.has(file)) rewrites.set(file, []);
    rewrites.get(file).push({ from, to });
  };

  while (queue.length) {
    const rel = queue.pop();
    if (files.has(rel)) continue;
    files.add(rel);
    if (rel.endsWith('.css')) continue;
    const text = read(rel);

    const visit = (spec, statement, named, isTypeOnly) => {
      if (!spec.startsWith('.')) {
        deps.add(packageName(spec));
        return;
      }
      const target = resolveRelative(rel, spec);
      if (!target) return;
      // Barrel with named imports: resolve each name to its module
      // and rewrite the statement to direct imports.
      if (isBarrel(target) && named?.length) {
        const exportsMap = barrelExports(target);
        const groups = new Map(); // module -> specifier strings
        let unresolved = false;
        for (const item of named) {
          const entry = exportsMap.get(item.local);
          if (!entry) {
            unresolved = true;
            break;
          }
          queue.push(entry.module);
          const specifier =
            `${item.isType || entry.isType || isTypeOnly ? 'type ' : ''}` +
            entry.local +
            (item.alias !== entry.local ? ` as ${item.alias}` : '');
          if (!groups.has(entry.module)) groups.set(entry.module, []);
          groups.get(entry.module).push(specifier);
        }
        if (!unresolved && statement) {
          const isExport = statement.trimStart().startsWith('export');
          const replacement = [...groups.entries()]
            .map(
              ([module, specifiers]) =>
                `${isExport ? 'export' : 'import'} { ${specifiers.join(', ')} } from '${relativeSpecifier(rel, module)}';`,
            )
            .join('\n');
          if (replacement !== statement) addRewrite(rel, statement, replacement);
          return;
        }
      }
      queue.push(target);
    };

    for (const match of text.matchAll(IMPORT_RE)) {
      const [statement, typeOnly, namedList, , defaultNamed, , spec] = match;
      const named = parseNamed(namedList ?? defaultNamed ?? '');
      visit(spec, statement, named, Boolean(typeOnly));
    }
    for (const match of text.matchAll(DYNAMIC_RE)) {
      visit(match[1], null, null, false);
    }
    for (const match of text.matchAll(SIDE_EFFECT_RE)) {
      visit(match[1], null, null, false);
    }
  }
  return { files, deps, rewrites };
}

/* ---------------- component entries ---------------- */

/** Entry module for a component: barrel target, lazy wrappers
 *  resolved to the real component file. */
function componentEntry({ name, category }) {
  const barrel = `components/${category}/index.ts`;
  const entry = barrelExports(barrel).get(name);
  if (entry && !/lazy-[a-z-]+\.tsx$/.test(entry.module)) return entry.module;
  // Scan the category for a direct export (also covers lazy editors).
  const dir = join(srcRoot, 'components', category);
  for (const file of readdirSync(dir)) {
    if (!/\.(ts|tsx)$/.test(file) || file === 'index.ts') continue;
    const rel = `components/${category}/${file}`;
    const text = read(rel);
    if (
      new RegExp(`export\\s+(?:function|const|class)\\s+${name}\\b`).test(text)
    ) {
      return rel;
    }
  }
  return entry?.module ?? null;
}

function cssFor(files) {
  const css = new Set(['tokens/tokens.css']);
  for (const file of files) {
    const match = file.match(/^components\/(\w+)\//);
    if (match) css.add(`components/${match[1]}/${match[1]}.css`);
    if (file.startsWith('layout/')) {
      css.add('layout/layout.css');
      css.add('layout/motion.css');
    }
    if (file.endsWith('.css')) css.add(file);
  }
  return [...css].filter((rel) => existsSync(join(srcRoot, rel))).sort();
}

const registry = { name: 'filament-ui-react', version: 1, components: {}, categories: {} };
const payloadFiles = new Set();

for (const component of inventory) {
  const entry = componentEntry(component);
  if (!entry) throw new Error(`No entry module for ${component.name}`);
  const { files, deps, rewrites } = closure(entry);
  const css = cssFor(files);
  for (const file of [...files, ...css]) payloadFiles.add(file);
  registry.components[component.slug] = {
    name: component.name,
    slug: component.slug,
    category: component.category,
    entry,
    files: [...files].sort(),
    css,
    dependencies: [...deps].filter((d) => !PEER_DEPS.has(d)).sort(),
    peerDependencies: [...deps].filter((d) => PEER_DEPS.has(d)).sort(),
    rewrites: Object.fromEntries(
      [...rewrites.entries()].map(([file, list]) => [file, list]),
    ),
  };
}

// Pseudo-components: hooks + adapters.
for (const [slug, entry, name] of [
  ['hooks', 'hooks.ts', 'Hooks'],
  ['adapters', 'adapters.ts', 'Adapters'],
]) {
  const { files, deps, rewrites } = closure(entry);
  const css = cssFor(files);
  for (const file of [...files, ...css]) payloadFiles.add(file);
  registry.components[slug] = {
    name,
    slug,
    category: 'library',
    entry,
    files: [...files].sort(),
    css,
    dependencies: [...deps].filter((d) => !PEER_DEPS.has(d)).sort(),
    peerDependencies: [...deps].filter((d) => PEER_DEPS.has(d)).sort(),
    rewrites: Object.fromEntries(
      [...rewrites.entries()].map(([file, list]) => [file, list]),
    ),
  };
}

for (const category of CATEGORIES) {
  registry.categories[category] = inventory
    .filter((c) => c.category === category)
    .map((c) => c.slug);
}

/* ---------------- write payload ---------------- */

const registryDir = join(root, 'registry');
rmSync(registryDir, { recursive: true, force: true });
mkdirSync(join(registryDir, 'files'), { recursive: true });
for (const rel of payloadFiles) {
  const dest = join(registryDir, 'files', rel);
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(join(srcRoot, rel), dest);
}
writeFileSync(
  join(registryDir, 'registry.json'),
  JSON.stringify(registry, null, 2) + '\n',
);
console.log(
  `registry: ${Object.keys(registry.components).length} items, ` +
    `${payloadFiles.size} payload files`,
);
for (const slug of ['button', 'text-input', 'file-upload', 'data-table']) {
  const item = registry.components[slug];
  console.log(
    `  ${slug}: ${item.files.length} files, deps [${item.dependencies.join(', ')}]`,
  );
}
