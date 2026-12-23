#!/usr/bin/env node
/**
 * copy-css.mjs — publish the library stylesheets into dist/.
 *
 * The component sheets use Tailwind v4 `@apply`, so they cannot
 * be pre-compiled into plain CSS here without taking over the
 * consumer's Tailwind setup (theme tokens, dark variant, content
 * scanning). Instead they are copied verbatim and exported as
 * subpaths for the consumer's Tailwind pipeline:
 *
 *   filament-ui-react/styles.css               aggregate sheet
 *   filament-ui-react/tokens.css
 *   filament-ui-react/layout.css / motion.css
 *   filament-ui-react/components/<category>.css
 *   filament-ui-react/components/forms/filepond-upstream.css
 *   filament-ui-react/components/forms/nouislider-upstream.css
 *
 * dist/styles.css is generated from src/styles.css by rewriting
 * its @imports to the dist layout, preserving the cascade order
 * of the source aggregate. An unrecognised @import fails the
 * build instead of silently shipping a broken sheet.
 *
 * Sheets are shrunk conservatively (comments + indentation only,
 * ~349 kB -> ~241 kB for the aggregate): a real CSS minifier
 * mangles Tailwind @apply preludes such as
 * max-h-[calc(100dvh-2rem)], so token-level minification is not
 * safe until the sheets no longer use @apply. Verified: Tailwind
 * compiles the shrunk aggregate to byte-identical output.
 *
 * Run as the last step of `build:package`, after tsup.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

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

/** [source under src/, destination under dist/] */
const SHEETS = [
  ['tokens/tokens.css', 'tokens.css'],
  ['layout/layout.css', 'layout.css'],
  ['layout/motion.css', 'motion.css'],
  ...CATEGORIES.map((category) => [
    `components/${category}/${category}.css`,
    `components/${category}.css`,
  ]),
  ['components/forms/easymde-upstream.css', 'components/forms/easymde-upstream.css'],
  ['components/forms/filepond-upstream.css', 'components/forms/filepond-upstream.css'],
  ['components/forms/nouislider-upstream.css', 'components/forms/nouislider-upstream.css'],
  // Dist-root copies: the lazy FileUpload/Slider chunks keep
  // their relative `./filepond-upstream.css` /
  // `./nouislider-upstream.css` imports (see tsup.config.ts
  // external), and chunks live at the dist root.
  ['components/forms/easymde-upstream.css', 'easymde-upstream.css'],
  ['components/forms/filepond-upstream.css', 'filepond-upstream.css'],
  ['components/forms/nouislider-upstream.css', 'nouislider-upstream.css'],
];

/** src/styles.css @import path -> dist/styles.css @import path */
const AGGREGATE_REWRITES = new Map([
  ['./tokens/tokens.css', './tokens.css'],
  ['./layout/layout.css', './layout.css'],
  ['./layout/motion.css', './motion.css'],
  ...CATEGORIES.map((category) => [
    `./components/${category}/${category}.css`,
    `./components/${category}.css`,
  ]),
]);

/** Strip comments (string-aware) and indentation; see header. */
function shrinkSheet(css) {
  let out = '';
  let i = 0;
  while (i < css.length) {
    const ch = css[i];
    const next = css[i + 1];
    if (ch === '/' && next === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 2;
      out += ' ';
    } else if (ch === "'" || ch === '"') {
      let j = i + 1;
      while (j < css.length && css[j] !== ch) {
        if (css[j] === '\\') j += 1;
        j += 1;
      }
      out += css.slice(i, j + 1);
      i = j + 1;
    } else {
      out += ch;
      i += 1;
    }
  }
  return (
    out
      .split('\n')
      .map((line) => line.trim())
      .join('\n')
      .replace(/\n{2,}/g, '\n')
      .trim() + '\n'
  );
}

function copySheets() {
  for (const [from, to] of SHEETS) {
    const source = join(root, 'src', from);
    if (!existsSync(source)) throw new Error(`Missing stylesheet: src/${from}`);
    const destination = join(root, 'dist', to);
    mkdirSync(dirname(destination), { recursive: true });
    let content = readFileSync(source, 'utf8');
    if (content.includes('@apply')) {
      // Sheets using @apply need Tailwind's utilities/theme plus
      // the token sheet's @theme colour mapping and dark variant
      // in scope when imported standalone (e.g. from JS:
      // import 'filament-ui-react/components/primitives.css').
      // @reference brings them in without emitting duplicate CSS;
      // inside the aggregate styles.css it is a no-op because
      // both are already imported there.
      const tokensRef = relative(dirname(destination), join(root, 'dist/tokens.css'))
        .split('\\')
        .join('/');
      content =
        '@reference "tailwindcss";\n' +
        `@reference "${tokensRef.startsWith('.') ? tokensRef : './' + tokensRef}";\n` +
        content;
    }
    writeFileSync(destination, shrinkSheet(content));
  }
}

function writeAggregate() {
  const source = readFileSync(join(root, 'src/styles.css'), 'utf8');
  // Line-anchored so @imports quoted inside the header comment
  // (the Tailwind usage example) are not treated as real imports.
  const imports = [...source.matchAll(/^@import\s+"([^"]+)";/gm)].map((m) => m[1]);
  if (imports.length === 0) throw new Error('No @imports found in src/styles.css');
  const rewritten = imports.map((path) => {
    const target = AGGREGATE_REWRITES.get(path);
    if (!target) throw new Error(`Unmapped @import in src/styles.css: ${path}`);
    return `@import "${target}";`;
  });
  const header = [
    '/*',
    ' * filament-ui-react — aggregate stylesheet (generated by',
    ' * scripts/copy-css.mjs from src/styles.css).',
    ' *',
    ' * The component sheets use Tailwind v4 @apply, so import this',
    ' * AFTER Tailwind in a CSS entry processed by Tailwind v4',
    ' * (@tailwindcss/vite or @tailwindcss/postcss):',
    ' *',
    ' *   @import "tailwindcss";',
    ' *   @import "filament-ui-react/styles.css";',
    ' *',
    ' * For a smaller footprint import only the sheets you use,',
    ' * e.g. filament-ui-react/tokens.css plus',
    ' * filament-ui-react/components/primitives.css.',
    ' */',
    '',
  ].join('\n');
  writeFileSync(join(root, 'dist/styles.css'), header + rewritten.join('\n') + '\n');
}

copySheets();
writeAggregate();
console.log(`css: ${SHEETS.length} sheets + dist/styles.css aggregate`);
