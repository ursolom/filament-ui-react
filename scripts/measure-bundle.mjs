#!/usr/bin/env node
/**
 * measure-bundle.mjs — consumer-bundle sizes for key entry points.
 *
 * Bundles each dist entry the way a consumer's bundler would
 * (esbuild, minified ESM, code splitting, react/react-dom external,
 * everything else — Heroicons, FilePond, TipTap, … — included),
 * then reports:
 *   initial  entry + statically imported chunks (what loads upfront)
 *   lazy     dynamic-import chunks (editors, upload, charts)
 * as raw + gzip bytes. CSS imports are stubbed (measured separately
 * below as the resolved aggregate sheet); run after build:package.
 *
 * Usage: node scripts/measure-bundle.mjs [--json]
 */
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const json = process.argv.includes('--json');

const ENTRIES = {
  button: "export { Button } from './dist/components/primitives/button.js';",
  forms: "export * from './dist/components/forms.js';",
  'forms/text-input': "export { TextInput } from './dist/components/forms.js';",
  tables: "export * from './dist/components/tables.js';",
  'tables/data-table':
    "export { DataTable } from './dist/components/tables/data-table.js';",
  root: "export * from './dist/index.js';",
  'forms/rich-editor':
    "export { RichEditor } from './dist/components/forms/rich-editor.js';",
  'forms/markdown-editor':
    "export { MarkdownEditor } from './dist/components/forms/markdown-editor.js';",
  'forms/file-upload':
    "export { FileUpload } from './dist/components/forms/file-upload.js';",
  'forms/slider': "export { Slider } from './dist/components/forms/slider.js';",
  'forms/code-editor':
    "export { CodeEditor } from './dist/components/forms/code-editor.js';",
};

const stubCss = {
  name: 'stub-css',
  setup(b) {
    b.onResolve({ filter: /\.css$/ }, (a) => ({ path: a.path, namespace: 'css' }));
    b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
  },
};

const results = {};
for (const [name, contents] of Object.entries(ENTRIES)) {
  const outdir = mkdtempSync(join(tmpdir(), 'filament-bundle-'));
  const result = await build({
    stdin: { contents, resolveDir: root, loader: 'js' },
    bundle: true,
    minify: true,
    format: 'esm',
    splitting: true,
    outdir,
    external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
    metafile: true,
    plugins: [stubCss],
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const outputs = new Map(Object.entries(result.metafile.outputs));
  const entryPath = [...outputs].find(([, o]) => o.entryPoint)?.[0];
  const initial = new Set();
  const stack = [entryPath];
  while (stack.length) {
    const path = stack.pop();
    if (initial.has(path)) continue;
    initial.add(path);
    for (const imp of outputs.get(path).imports) {
      if (imp.kind === 'import-statement' && outputs.has(imp.path)) {
        stack.push(imp.path);
      }
    }
  }
  const lazy = [...outputs.keys()].filter((p) => !initial.has(p));
  const size = (paths) => ({
    raw: paths.reduce((sum, p) => sum + outputs.get(p).bytes, 0),
    gzip: paths.length
      ? gzipSync(Buffer.concat(paths.map((p) => readFileSync(p)))).length
      : 0,
    files: paths.length,
  });
  results[name] = { initial: size([...initial]), lazy: size(lazy) };
}

// Aggregate CSS: resolve dist/styles.css @imports (13 sheets).
const aggregate = readFileSync(join(root, 'dist/styles.css'), 'utf8');
const sheets = [...aggregate.matchAll(/^@import "([^"]+)";/gm)].map((m) =>
  join(root, 'dist', m[1]),
);
const cssBuffers = sheets.map((sheet) => readFileSync(sheet));
results['css/styles.css'] = {
  initial: {
    raw: cssBuffers.reduce((sum, b) => sum + b.length, 0),
    gzip: gzipSync(Buffer.concat(cssBuffers)).length,
    files: sheets.length,
  },
  lazy: { raw: 0, gzip: 0, files: 0 },
};

if (json) {
  console.log(JSON.stringify(results, null, 2));
} else {
  const kb = (bytes) => (bytes / 1000).toFixed(1).padStart(7);
  console.log('entry                 initial raw/gzip (KB)   lazy raw/gzip (KB)');
  for (const [name, r] of Object.entries(results)) {
    console.log(
      `${name.padEnd(22)}${kb(r.initial.raw)} /${kb(r.initial.gzip)}` +
        `        ${kb(r.lazy.raw)} /${kb(r.lazy.gzip)}`,
    );
  }
}
