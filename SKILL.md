---
name: filament-ui-react
description: Build admin/dashboard UIs with filament-ui-react — 185 Filament-style React components with backend adapters (upload, tables, forms, select, actions), hooks, and a shadcn-style CLI. Use when adding CRUD screens, forms, data tables, file uploads, or dashboards in a React/Next.js app, or when wiring these components to any REST/other backend.
---

# filament-ui-react

Filament 5.x UI recreated in React 19 + TypeScript. Controlled
components, RTL-safe, light/dark/system, pixel-matched to Filament.
Works with **any backend** through adapter props —
never fork a component to change transport.

Machine-readable docs (fetch these instead of guessing APIs):

- `/llms.txt` — essentials + index
- `/llms-full.txt` — every component, props, backend wiring
- `/ai/<slug>.md` — one component (e.g. `/ai/file-upload.md`)
- `/ai/<category>.md`, `/ai/index.md` — category/index
- Human docs: `/docs`, `/docs/backend-adapters`, `/docs/hooks`,
  `/docs/cli`, `/docs/icons`, `/docs/components/<slug>` (live preview + code)

Regenerate after changing components:
`node scripts/generate-docs-meta.mjs && node scripts/generate-ai-docs.mjs`
(also `node scripts/generate-registry.mjs` for the CLI and
`node scripts/generate-icon-registry.mjs` for icons).

## Install — pick one

Package, tree-shakeable subpaths (single component / category / all):

```bash
npm install filament-ui-react   # or bun/pnpm/yarn add
```

```tsx
import { Button } from 'filament-ui-react/components/primitives/button';
import { TextInput, Select, FileUpload } from 'filament-ui-react/components/forms';
import { DataTable, createTableDataSource } from 'filament-ui-react/components/tables';
import { Schema, Form } from 'filament-ui-react/components/schemas';
import { useForm, useTableQuery, useUpload, useResource } from 'filament-ui-react/hooks';
```

CLI, shadcn-style (copies only needed source; user owns the code):

```bash
npx filament-ui-react init
npx filament-ui-react add button
npx filament-ui-react add text-input file-upload
npx filament-ui-react add forms
npx filament-ui-react add hooks
```

Styles once, Tailwind v4 first (`@source` lets Tailwind see
utilities inside the package; for CLI copies, import the copied
token/category sheets instead — the CLI prints the exact list):

```css
@import "tailwindcss";
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives/primitives.css";
@import "filament-ui-react/components/forms/forms.css";
@source "../node_modules/filament-ui-react/dist";
```

## Backend wiring (the important part)

Every data-driven component takes an **endpoint object** or a
**handler function**. Headers: object or async factory (fresh
tokens). Non-2xx throws `AdapterHttpError` (status + body).
Validation bodies (Laravel/Rails `{errors:{field:[msg]}}`, DRF,
FastAPI) map onto fields automatically.

```tsx
// File upload -> your endpoint + database (persist item.path)
<FileUpload name="avatar" label="Avatar" image avatar
  value={file} onChange={setFile}
  upload={{ url: '/api/uploads', fieldName: 'image',
    headers: () => ({ Authorization: 'Bearer ' + getToken() }),
    deleteUrl: '/api/uploads/{id}' }}
  onUploadError={(e) => toast.error(e.message)} />
// Handler form for presigned S3/tus:
// upload={async ({ file, onProgress, signal }) => ({ path, url })}

// Server table (search/filter/sort/pagination on your backend)
<DataTable dataSource={createTableDataSource({ url: '/api/products' })}
  searchable columns={columns} filters={filters} />
// GET ?search&page&per_page&sort&direction&filter[status]=
// -> { data: [...], total: n } (Laravel/DRF shapes also map)
// Or: dataSource={async (query) => ({ records, total })}

// Form create/update (schema state is the payload, 422 -> fields)
<Schema state={data} onStateChange={setData}>
  <Form endpoint={{ url: '/api/products/' + id, method: 'PATCH',
    mapData: ({ id: _id, ...rest }) => rest }}
    onSubmitSuccess={() => toast.success('Saved')}>
    <TextInput name="name" label="Name" required />
  </Form>
</Schema>

// Async select options
<Select name="brand_id" label="Brand" searchable
  value={brandId} onChange={setBrandId}
  optionsEndpoint={{ url: '/api/brands' }} />   // GET ?search=
// Or loadOptions={async (q) => [{ value, label }]}

// Action backend call (lifecycle: before -> request -> onRun -> after)
const deleteAction: ActionDef<Product> = {
  name: 'delete', label: 'Delete', icon: 'o-trash', color: 'danger',
  requiresConfirmation: true,
  request: { url: '/api/products/{id}', method: 'DELETE', noBody: true },
  successNotificationTitle: 'Deleted',
};
```

## Hooks (`filament-ui-react/hooks`)

- `useResource<T>(url | endpoint | fetcher)` → `{data, loading, error, refetch, setData}`
- `useTableQuery<Row>(endpoint | dataSource)` → `{records, total, query, setQuery, tableProps}` — spread `tableProps` into `<DataTable />`
- `useForm({initialValues, endpoint|submit, mapData, validate})` → `{values, setValue, errors, submitting, dirty, handleSubmit, schemaProps, formProps}`
- `useUpload({upload, onDelete, multiple})` → `{files, paths, uploading, uploadProps, uploadFile, remove}`
- `useAsyncOptions(url | endpoint | loader)` → `{options, search, setSearch, loadOptions}`

## Conventions

- Controlled components: `value` + `onChange` (fields),
  `records` + `columns` (client tables), `ActionDef` objects
  (actions). Inside `<Schema>`, TextInput/Textarea bind by `name`.
- Field names match API keys so validation errors map 1:1.
- Dates are ISO strings; formatting is display-only.
- Never send `blob:` preview URLs to an API; persist upload
  `path`/`id`. Whitelist sort/filter columns server-side.
- Icons: `<Icon name="o-check" />` (outline; bare = solid).
  Heroicons by default; components bundle only their own hard-coded
  glyphs. Names you pass in must be registered with `registerIcons`
  — the value can come from any icon package, mapped onto the
  Filament name: `registerIcons({ outline: { RocketLaunchIcon,
  BeakerIcon: FlaskConical /* lucide-react */, HomeIcon: IconHome
  /* @tabler/icons-react, overrides the built-in */ } })`. Or opt
  into every library glyph via `import 'filament-ui-react/icons'`.
  Guide: `/docs/icons`.
- Prefer per-component subpath imports or CLI copies over the
  package root in app code.
- Re-validate and re-authorize on the server — adapters are UX,
  not security.
