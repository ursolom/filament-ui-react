#!/usr/bin/env node
/**
 * generate-ai-docs.mjs — machine-readable documentation for AI agents.
 *
 * Generated from the same metadata the human docs use
 * (src/docs/components-data.ts + component-meta.ts, themselves
 * generated from component sources), never hand-maintained:
 *   public/llms.txt          index + essentials (llms.txt convention)
 *   public/llms-full.txt     everything: every component, props,
 *                            backend wiring, hooks, CLI
 *   public/ai/index.md       component index
 *   public/ai/<category>.md  per-category skill-style docs
 *   public/ai/<slug>.md      per-component skill-style docs
 *   llms.txt / llms-full.txt repo-root copies (shipped in the npm
 *                            package via package.json "files")
 *
 * Usage: node scripts/generate-ai-docs.mjs
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const dataText = readFileSync(join(root, 'src/docs/components-data.ts'), 'utf8');
const components = [...dataText.matchAll(
  /\{\s*"name":\s*"([^"]+)",\s*"slug":\s*"([^"]+)",\s*"category":\s*"([^"]+)"\s*\}/g,
)].map((m) => ({ name: m[1], slug: m[2], category: m[3] }));

const metaText = readFileSync(join(root, 'src/docs/component-meta.ts'), 'utf8');
const metaJson = metaText.slice(
  metaText.indexOf('= {') + 2,
  metaText.lastIndexOf('};') + 1,
);
const META = JSON.parse(metaJson);

const CATEGORY_LABELS = {
  primitives: 'Primitives', forms: 'Forms', schemas: 'Schemas',
  infolists: 'Infolists', actions: 'Actions', tables: 'Tables',
  widgets: 'Widgets', navigation: 'Navigation',
  notifications: 'Notifications', panels: 'Panels',
};
const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS);

const ESSENTIALS = `# filament-ui-react

> Filament 5.x UI system recreated in React 19 + TypeScript: 187
> components (primitives, forms, schemas, infolists, actions,
> tables, widgets, navigation, notifications, panels), design
> tokens, backend adapters and hooks. Controlled components,
> RTL-safe, light/dark, Classic (pixel parity) and Smooth (motion)
> modes. Works with ANY backend through adapter props.

## Install (pick one)

Package (tree-shakeable subpaths — single component, category, or all):

\`\`\`bash
npm install filament-ui-react   # or bun/pnpm/yarn add
\`\`\`

\`\`\`tsx
import { Button } from 'filament-ui-react/components/primitives/button';
import { TextInput, Select, FileUpload } from 'filament-ui-react/components/forms';
import { DataTable } from 'filament-ui-react/components/tables';
import { useForm, useTableQuery, useUpload, useResource } from 'filament-ui-react/hooks';
\`\`\`

CLI (shadcn-style, copies only needed source into your project):

\`\`\`bash
npx filament-ui-react init
npx filament-ui-react add button
npx filament-ui-react add text-input file-upload
npx filament-ui-react add forms
npx filament-ui-react add hooks
\`\`\`

Styles (Tailwind CSS v4 first, then tokens + category sheets;
@source lets Tailwind see utilities used inside the package):

\`\`\`css
@import "tailwindcss";
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives/primitives.css";
@import "filament-ui-react/components/forms/forms.css";
@source "../node_modules/filament-ui-react/dist";
\`\`\`

## Backend adapters (any backend)

Every data-driven component accepts an endpoint object OR a
handler function. Headers may be an object or an async factory
(fresh auth tokens). Non-2xx throws AdapterHttpError; validation
bodies (Laravel/Rails/DRF/FastAPI shapes) map onto fields.

- FileUpload: upload={{ url, fieldName, headers, data, mapResponse,
  deleteUrl }} or upload={async ({file, onProgress, signal}) => ({path, url})};
  onDelete, onUploadError. Value items carry id/name/size/type/url/path.
  Resumable streaming: resumable + upload={{ url }} derives chunked
  init/chunk/status/complete/abort endpoints (chunkSize default
  5 MiB, pause/resume/cancel/retry controls, persisted upload key in
  localStorage, resume after reload by re-selecting the file);
  explicit initUrl/chunkUrl/statusUrl/completeUrl/abortUrl, tus 1.0
  ({ protocol: 'tus', endpoint }) and custom adapters also work.
  onResumableProgress / onResumableStatusChange report progress.
- DataTable: dataSource={createTableDataSource({ url })} or
  dataSource={async (query) => ({ records, total })}; query has
  search/columnSearch/filters/sortColumn/sortDirection/page/perPage/group/signal.
  Client mode: records + columns. serverSide + totalRecords for host pages.
- Form: endpoint={{ url, method, headers, mapData, mapErrors }} or
  submit={async ({data}) => …}; schema state is the payload.
- Select/MultiSelect: optionsEndpoint={{ url, queryParam, params,
  mapOption }} or loadOptions={async (query) => [{value, label}]};
  static options arrays also work.
- ActionDef: request={{ url: '/api/products/{id}', method, noBody,
  mapData }} or request={handler}; runs before onRun; bulk sends {ids}.

## Hooks (filament-ui-react/hooks)

- useResource<T>(url | endpoint | fetcher, {enabled, initialData})
  -> { data, loading, error, refetch, setData }
- useTableQuery<Row>(endpoint | dataSource) -> { records, total,
  loading, error, query, setQuery, refetch, tableProps } —
  spread tableProps into <DataTable />.
- useForm({ initialValues, endpoint|submit, mapData, validate,
  onSuccess }) -> { values, setValue, errors, submitting, dirty,
  handleSubmit, reset, schemaProps, formProps }
- useUpload({ upload, resumable, onDelete, multiple }) -> { files, paths,
  uploading, error, uploadProps, uploadFile, remove, clear }
- useAsyncOptions(url | endpoint | loader) -> { options, loading,
  error, search, setSearch, loadOptions, refetch }

## Icons

Heroicons by name: <Icon name="o-check" /> (outline), bare names
are solid. Components bundle only their own hard-coded glyphs;
names you pass in must be registered: registerIcons({ outline:
{ RocketLaunchIcon } }) from 'filament-ui-react/components/primitives',
or opt into every library glyph with import 'filament-ui-react/icons'.

## Rules for agents

- Components are controlled: value + onChange (fields), records +
  columns (tables), ActionDef objects (actions). Inside <Schema>,
  TextInput/Textarea bind by name to schema state.
- Field names should match API keys so validation errors map 1:1.
- Dates are ISO strings; money/number formatting is display-only.
- Never send blob: preview URLs to an API; persist upload path/id.
- Whitelist sort/filter columns server-side.
- Prefer per-component subpath imports or the CLI over importing
  the whole library.
`;

const WIRING = {
  forms: (c) => `Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).`,
  schemas: () => `Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().`,
  tables: () => `Client mode: records + columns. Server mode: dataSource={createTableDataSource({url})} or an async (query) => ({records, total}) function; see Backend adapters.`,
  actions: () => `Actions are data (ActionDef). Backend call: request={{url, method, noBody, mapData}} or onRun handler; modal form data becomes the JSON body; bulk sends {ids: selectedIds}.`,
  widgets: () => `Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.`,
  navigation: () => `Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.`,
  notifications: () => `Toast via useNotifications() inside <NotificationProvider>; database notifications take items + onMarkRead-style callbacks from your API.`,
  infolists: () => `Read-only: pass the record/entry values from your API; compose with schema layouts.`,
  panels: () => `Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.`,
  primitives: () => `Presentational building block: props in, events out; no data fetching.`,
};

const SPECIAL_WIRING = {
  'file-upload': `Upload adapter: upload={{ url: '/api/uploads', fieldName: 'image', headers, data, mapResponse, deleteUrl: '/api/uploads/{id}' }} POSTs multipart FormData with real progress; or upload={async ({file, onProgress, signal}) => ({ id, path, url })}. Persist item.path. onDelete/onUploadError hooks. Without upload: local simulation, send files with the form. Resumable: resumable + upload={{ url: '/api/uploads' }} derives POST /api/uploads/init, PUT /api/uploads/{uploadId}/chunks/{index} (raw bytes, X-Chunk-* headers), GET /api/uploads/{uploadId} (status), POST /api/uploads/{uploadId}/complete -> {id,url,path}, DELETE /api/uploads/{uploadId} (abort); chunkSize default 5 MiB, checksum/uploadKey/persist/maxChunkRetries options, pause/resume/cancel/retry per item, persisted session under localStorage key filament-ui-react:resumable-upload:<uploadKey>, init idempotent by uploadKey, complete idempotent, 409 on offset mismatch. Explicit endpoints, tus 1.0 ({protocol:'tus',endpoint,completeUrl}) and custom init/uploadChunk/status/complete/abort adapters supported. onResumableProgress/onResumableStatusChange hooks. useUpload() wraps state+transport incl. resumable.`,
  select: `Async options: optionsEndpoint={{ url: '/api/brands', queryParam: 'search', params, mapOption }} or loadOptions={async (query) => [{value, label}]}; static options array also works. Stored value is the option value (id).`,
  'multi-select': `Same async options contract as Select (optionsEndpoint / loadOptions); value is an array of option values.`,
  'data-table': `Server mode: dataSource={createTableDataSource({ url: '/api/products', headers })} (GET ?search&page&per_page&sort&direction&filter[name]=; expects {data,total} or Laravel/DRF shapes) or dataSource={async (query) => ({records, total})}. Client mode: records. useTableQuery() is the headless equivalent.`,
  form: `Submit adapter: endpoint={{ url, method, headers, mapData, mapErrors }} sends schema state as JSON and maps 422 errors to fields; submit={async ({data}) => …} is the handler form. onSubmitSuccess/onSubmitError callbacks. useForm() wraps it headlessly.`,
  schema: `Owns form state: state + onStateChange (controlled) or defaultState; errors map by field name; operation create|edit|view drives hiddenOn/disabledOn. Pair with <Form endpoint|submit> or useForm().`,
  action: `ActionDef.request: { url: '/api/products/{id}', method, noBody, mapData, headers } or handler; lifecycle before -> request -> onRun -> after; success/failure notifications built in.`,
  'bulk-action': `Like Action, over selectedIds; request adapter sends { ids: selectedIds } by default.`,
};

function propsTable(meta) {
  if (!meta || meta.propsSource !== 'extracted' || !meta.props.length) {
    return '_No extractable props interface; see the usage and source._';
  }
  const rows = meta.props.map((prop) => {
    const type = prop.type.replace(/\|/g, '\\|');
    return `| ${prop.name}${prop.required ? ' *' : ''} | \`${type}\` | ${prop.default ?? '—'} |`;
  });
  return ['| Prop | Type | Default |', '| --- | --- | --- |', ...rows].join('\n');
}

function componentMarkdown(component) {
  const meta = META[component.slug];
  const wiring =
    SPECIAL_WIRING[component.slug] ?? WIRING[component.category](component);
  return `# ${component.name} (${CATEGORY_LABELS[component.category]})

${meta?.description ?? ''}

- Docs: /docs/components/${component.slug}
- Markdown: /ai/${component.slug}.md
- Source: ${meta?.source ?? 'src/components'}

## Install

\`\`\`bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add ${component.slug}
\`\`\`

\`\`\`tsx
import { ${component.name} } from 'filament-ui-react/components/${component.category}/${component.slug}';
\`\`\`

Styles: import tokens + the ${component.category} sheet once (see /llms.txt).

## Backend wiring

${wiring}

## Props

${propsTable(meta)}
`;
}

function categoryMarkdown(category) {
  const items = components.filter((c) => c.category === category);
  return `# ${CATEGORY_LABELS[category]} components

${items.length} components. Install the category with
\`npx filament-ui-react add ${category}\` or import from
\`filament-ui-react/components/${category}\`.

${items
  .map(
    (c) =>
      `- [${c.name}](/ai/${c.slug}.md) — ${META[c.slug]?.description ?? ''}`,
  )
  .join('\n')}
`;
}

const indexMarkdown = `# filament-ui-react — component index

${ESSENTIALS.split('## Rules for agents')[0].split('\n').slice(2).join('\n')}

## Components by category

${CATEGORY_ORDER.map(
  (category) =>
    `### ${CATEGORY_LABELS[category]} — /ai/${category}.md\n\n` +
    components
      .filter((c) => c.category === category)
      .map((c) => `- [${c.name}](/ai/${c.slug}.md)`)
      .join('\n'),
).join('\n\n')}
`;

const llmsTxt = `${ESSENTIALS}
## Documentation

- [Introduction](/docs): overview, installation, modes
- [Backend adapters](/docs/backend-adapters): upload/table/form/select/action wiring
- [Hooks](/docs/hooks): useResource/useTableQuery/useForm/useUpload/useAsyncOptions
- [CLI](/docs/cli): add only the components you need
- [All components](/docs/components): live previews, code, props
- [Full text for agents](/llms-full.txt): every component + props
- [Component markdown index](/ai/index.md)

## Categories

${CATEGORY_ORDER.map(
  (category) =>
    `- [${CATEGORY_LABELS[category]}](/ai/${category}.md): ` +
    components
      .filter((c) => c.category === category)
      .map((c) => c.name)
      .join(', '),
).join('\n')}
`;

const llmsFull = `${ESSENTIALS}
## All components (${components.length})

${CATEGORY_ORDER.map(
  (category) =>
    `### ${CATEGORY_LABELS[category]}\n\n` +
    components
      .filter((c) => c.category === category)
      .map((c) => componentMarkdown(c))
      .join('\n---\n\n'),
).join('\n')}
`;

const publicDir = join(root, 'public');
rmSync(join(publicDir, 'ai'), { recursive: true, force: true });
mkdirSync(join(publicDir, 'ai'), { recursive: true });
writeFileSync(join(publicDir, 'llms.txt'), llmsTxt);
writeFileSync(join(publicDir, 'llms-full.txt'), llmsFull);
writeFileSync(join(root, 'llms.txt'), llmsTxt);
writeFileSync(join(root, 'llms-full.txt'), llmsFull);
writeFileSync(join(publicDir, 'ai/index.md'), indexMarkdown);
for (const category of CATEGORY_ORDER) {
  writeFileSync(join(publicDir, `ai/${category}.md`), categoryMarkdown(category));
}
for (const component of components) {
  writeFileSync(
    join(publicDir, `ai/${component.slug}.md`),
    componentMarkdown(component),
  );
}
console.log(
  `ai docs: llms.txt (${llmsTxt.length} chars), llms-full.txt ` +
    `(${llmsFull.length} chars), ${components.length} component files, ` +
    `${CATEGORY_ORDER.length} category files`,
);
