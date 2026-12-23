/**
 * Rich guide pages (backend adapters, hooks, CLI) rendered by
 * app/(docs)/docs/[section] alongside the plain DOC_SECTIONS.
 * Code is written against the real adapter/hook/CLI APIs.
 */
import type { IntegrationSection } from './integration';

export interface Guide {
  toc: { id: string; label: string }[];
  sections: IntegrationSection[];
}

const backendAdapters: Guide = {
  toc: [
    { id: 'overview', label: 'Overview' },
    { id: 'file-upload', label: 'File upload' },
    { id: 'file-upload-resumable', label: 'Resumable uploads' },
    { id: 'data-table', label: 'Tables' },
    { id: 'forms', label: 'Forms' },
    { id: 'select', label: 'Select options' },
    { id: 'actions', label: 'Actions' },
    { id: 'errors', label: 'Errors & auth' },
  ],
  sections: [
    {
      id: 'file-upload',
      title: 'File upload → your endpoint & database',
      intro: [
        'FileUpload takes an upload adapter: an endpoint object (multipart POST with real progress) or a handler function. The response id/url/path land on the item in value/onChange; persist path with your record. deleteUrl removes stored files server-side.',
      ],
      code: [
        {
          title: 'avatar-upload.tsx',
          code: `import { useState } from 'react';
import { FileUpload, type UploadedFileItem }
  from 'filament-ui-react/components/forms/file-upload';

export function AvatarField() {
  const [file, setFile] = useState<UploadedFileItem | null>(null);
  return (
    <FileUpload
      name="avatar" label="Avatar" image avatar
      accept={['image/*']} maxSizeKb={2048}
      value={file}
      onChange={(next) => setFile(Array.isArray(next) ? next[0] : next)}
      upload={{
        url: '/api/uploads',          // POST multipart, field "image"
        fieldName: 'image',
        headers: () => ({ Authorization: 'Bearer ' + getToken() }),
        data: { folder: 'avatars' },  // extra FormData fields
        deleteUrl: '/api/uploads/{id}',
        // mapResponse: (body) => ({ id: body.file.id, path: body.file.key }),
      }}
      onUploadError={(error) => toast.error(error.message)}
    />
  );
}
// Save: await api.users.update(id, { avatar_path: file?.path });`,
        },
      ],
      bullets: [
        'Default response mapping understands { id, path, url } at the top level or under data, plus file_url/storage_path/filename aliases.',
        'Handler form: upload={async ({ file, onProgress, signal }) => …} for presigned S3 or your API client.',
        'No adapter = local simulation (blob: preview); send files with the form as FormData instead.',
        'Large files: add resumable for chunked streaming with pause/resume/cancel/retry and a persisted session that survives reloads — see the resumable example below and the FileUpload page for the full init/chunk/status/complete/abort contract.',
      ],
    },
    {
      id: 'file-upload-resumable',
      title: 'Resumable streaming uploads (chunked / tus)',
      intro: [
        'resumable sends the file in chunkSize chunks (default 5 MiB) against init/chunk/status/complete/abort endpoints derived from your upload URL — or explicit endpoints, a tus 1.0 server, or a custom adapter. The session persists in localStorage under a stable upload key, so re-selecting the same file after an interruption or reload resumes from the server-confirmed offset; per-item pause/resume/cancel/retry controls are built in.',
      ],
      code: [
        {
          title: 'resumable-upload.tsx',
          code: `<FileUpload
  name="video" label="Video" accept={['video/*']}
  value={file} onChange={setFile}
  resumable
  upload={{
    url: '/api/uploads',
    // derives POST   /api/uploads/init
    //         PUT    /api/uploads/{uploadId}/chunks/{index}
    //         GET    /api/uploads/{uploadId}            (status)
    //         POST   /api/uploads/{uploadId}/complete
    //         DELETE /api/uploads/{uploadId}            (abort)
    headers: () => ({ Authorization: 'Bearer ' + getToken() }),
  }}
  onResumableProgress={(p) => console.log(p.percent, p.chunkIndex)}
  onResumableStatusChange={(status) => console.log(status)}
/>

// Options: resumable={{ chunkSize: 5 * 1024 * 1024, checksum: true,
//   uploadKey: (file) => 'video:' + file.name, maxChunkRetries: 3 }}
// Or tus:  upload={{ protocol: 'tus', endpoint: '/api/files',
//   chunkSize: 5 * 1024 * 1024, completeUrl: '/api/files/finalize' }}`,
        },
      ],
      bullets: [
        'Init is idempotent by uploadKey and complete idempotent by uploadId; chunk re-sends for the same index overwrite; offset mismatch returns 409 and the client re-reads status.',
        'Persisted upload key: session (key, session id, offset, fingerprint, checksum — never bytes) in localStorage under filament-ui-react:resumable-upload:<uploadKey>, 7-day TTL by default; persist: false keeps it in memory, resumable.storage injects IndexedDB/server storage.',
        'Cancel aborts server-side and clears the persisted key; failure keeps the session so retry sends only missing chunks. Verify size/checksum/mime at complete and authenticate every request.',
      ],
    },
    {
      id: 'data-table',
      title: 'Tables → server data source',
      intro: [
        'dataSource turns DataTable into a complete server table: one fetch per search/column-search/filter/sort/group/page change, stale requests aborted, internal pagination from the returned total, page reset on query changes, page clamp when total shrinks, skeleton on first load, previous rows kept on refetch, error+retry handled. createTableDataSource builds it from a REST endpoint; a plain function adapts any transport. Seed from the URL with initialQuery and refetch by bumping reloadKey.',
      ],
      code: [
        {
          title: 'products-table.tsx',
          code: `import { DataTable, createTableDataSource }
  from 'filament-ui-react/components/tables';

// GET /api/products?search=&page=1&per_page=10&sort=price
//   &direction=desc&filter[status]=active
// -> { data: [...], total: 123 } (Laravel/DRF shapes also map)
const source = createTableDataSource<Product>({
  url: '/api/products',
  headers: () => ({ Authorization: 'Bearer ' + getToken() }),
});

<DataTable
  dataSource={source}
  getRecordId={(row) => row.id}
  searchable
  // initialQuery={{ page, perPage: 25, search }}  // URL restore
  // reloadKey={refreshCount}                     // refetch same query
  // onDataSourceSuccess={(result, query) => syncUrl(query)}
  columns={[
    { name: 'name', label: 'Name', sortable: true, searchable: true },
    { name: 'price', label: 'Price', money: 'USD', sortable: true },
  ]}
  filters={[{ name: 'status', kind: 'select', label: 'Status',
    options: [{ value: 'draft', label: 'Draft' }] }]}
/>`,
        },
      ],
      bullets: [
        'Whitelist sort/filter columns on the server; never pass raw column names into SQL.',
        'Filter serialization: multi-select filter[tags][]=x, date range filter[created][from]/[to], query-builder trees as one JSON param, nested objects bracketed; false/0 kept, empties omitted.',
        'Client mode (records prop) remains for small datasets; serverSide + totalRecords covers host-fetched pages (see useTableQuery). No external Pagination wrapper is needed in either server mode.',
      ],
    },
    {
      id: 'forms',
      title: 'Forms → create/update endpoints',
      intro: [
        'Form takes submit (handler) or endpoint (object): schema state is mapped, sent as JSON, and 422 validation errors land on their fields. mapData renames/strips/nests keys for your API.',
      ],
      code: [
        {
          title: 'edit-product.tsx',
          code: `import { Schema, Form } from 'filament-ui-react/components/schemas';
import { TextInput, FileUpload } from 'filament-ui-react/components/forms';

<Schema state={data} onStateChange={setData} operation="edit">
  <Form
    endpoint={{
      url: '/api/products/' + id,
      method: 'PATCH',
      headers: () => ({ Authorization: 'Bearer ' + getToken() }),
      mapData: ({ id: _id, created_at: _c, ...rest }) => rest,
    }}
    onSubmitSuccess={() => toast.success('Saved')}
    onSubmitError={(error) => toast.error(error.message)}
  >
    <TextInput name="name" label="Name" required />
    <Button type="submit">Save</Button>
  </Form>
</Schema>`,
        },
      ],
      bullets: [
        'While submitting, the form is aria-busy and duplicate submits are ignored.',
        'Create pages: POST with initial schema state; edit pages: PATCH/PUT with the loaded record.',
      ],
    },
    {
      id: 'select',
      title: 'Select → async options endpoint',
      intro: [
        'optionsEndpoint fetches options as the user searches; loadOptions is the handler equivalent. The stored value is always the option value (the id), never the label.',
      ],
      code: [
        {
          title: 'brand-select.tsx',
          code: `<Select
  name="brand_id" label="Brand" searchable
  value={brandId} onChange={setBrandId}
  optionsEndpoint={{
    url: '/api/brands',              // GET ?search=acme
    headers: () => ({ Authorization: 'Bearer ' + getToken() }),
    params: { per_page: 50 },
    // rows { id, name } map automatically; mapOption adapts others
  }}
/>
// Handler form:
// loadOptions={async (query) =>
//   (await api.brands.search(query)).map(b => ({ value: b.id, label: b.name }))}`,
        },
      ],
    },
    {
      id: 'actions',
      title: 'Actions → request adapter',
      intro: [
        'ActionDef.request runs a backend call in the action lifecycle (before → request → onRun → after). URL placeholders fill from the record; modal form data becomes the JSON body; bulk actions send selected ids.',
      ],
      code: [
        {
          title: 'actions.ts',
          code: `const deleteProduct: ActionDef<Product> = {
  name: 'delete', label: 'Delete', icon: 'o-trash', color: 'danger',
  requiresConfirmation: true,
  request: { url: '/api/products/{id}', method: 'DELETE', noBody: true },
  onRun: ({ record }) => removeLocalRow(record!.id),
  successNotificationTitle: 'Product deleted',
};

const deleteSelected: ActionDef<Product> = {
  name: 'delete-selected', label: 'Delete selected', color: 'danger',
  requiresConfirmation: true,
  request: { url: '/api/products/bulk-delete' }, // body: { ids: [...] }
  successNotificationTitle: 'Products deleted',
};`,
        },
      ],
    },
    {
      id: 'errors',
      title: 'Errors, auth & response shapes',
      intro: [
        'Every endpoint adapter accepts headers as an object or a (possibly async) factory — use the factory to attach fresh tokens. Non-2xx responses throw AdapterHttpError with status and parsed body; validation bodies in Laravel/Rails ({ errors: { field: [msg] } }), DRF, and FastAPI shapes map onto fields automatically.',
      ],
      code: [
        {
          title: 'adapters.ts',
          code: `import {
  AdapterHttpError, mapValidationErrors, fillUrlTemplate,
} from 'filament-ui-react/adapters';

const headers = async () => ({
  Authorization: 'Bearer ' + (await getFreshToken()),
});`,
        },
      ],
      bullets: [
        'Always re-validate and re-authorize on the server; client adapters are UX, not security.',
        'mapResponse/mapData/mapErrors on every adapter adapt non-standard APIs without forking components.',
      ],
    },
  ],
};

const hooks: Guide = {
  toc: [
    { id: 'overview', label: 'Overview' },
    { id: 'use-resource', label: 'useResource' },
    { id: 'use-table-query', label: 'useTableQuery' },
    { id: 'use-form', label: 'useForm' },
    { id: 'use-upload', label: 'useUpload' },
    { id: 'use-async-options', label: 'useAsyncOptions' },
  ],
  sections: [
    {
      id: 'use-resource',
      title: 'useResource — fetch one record',
      intro: [
        'Typed fetch state for any endpoint or fetcher: loading, error, refetch, optimistic setData, abort of stale requests. { data } envelopes unwrap automatically.',
      ],
      code: [
        {
          title: 'product-page.tsx',
          code: `import { useResource } from 'filament-ui-react/hooks';

const product = useResource<Product>('/api/products/' + id);
if (product.loading) return <LoadingIndicator />;
if (product.error) return <Callout color="danger">{product.error.message}</Callout>;
return <h1>{product.data?.name}</h1>;

// Any transport:
// const product = useResource(() => api.products.get(id), { enabled: Boolean(id) });`,
        },
      ],
    },
    {
      id: 'use-table-query',
      title: 'useTableQuery — headless server table',
      intro: [
        'Owns query state and page fetching; spread tableProps into DataTable (it carries initialQuery so the table state matches the hook), or use records/total/query directly for a custom UI. Changing search/filters/sort resets to page 1. Prefer the dataSource prop when you do not need the state outside the table.',
      ],
      code: [
        {
          title: 'products.tsx',
          code: `import { useTableQuery } from 'filament-ui-react/hooks';
import { DataTable } from 'filament-ui-react/components/tables';

const table = useTableQuery<Product>({ url: '/api/products' });
// table.records, table.total, table.loading, table.error,
// table.query, table.setQuery({ search: 'alp' }), table.refetch()

<DataTable {...table.tableProps} searchable columns={columns} />`,
        },
      ],
    },
    {
      id: 'use-form',
      title: 'useForm — values, validation, submit',
      intro: [
        'Headless form pipeline: dirty tracking, client validation, endpoint/handler submit, server errors mapped to fields. schemaProps + formProps wire Schema/Form in two spreads; handleSubmit works with a plain form too.',
      ],
      code: [
        {
          title: 'create-product.tsx',
          code: `import { useForm } from 'filament-ui-react/hooks';

const form = useForm({
  initialValues: { name: '', price: 0 },
  endpoint: { url: '/api/products', method: 'POST' },
  validate: (values) => (values.name ? null : { name: ['Required'] }),
  onSuccess: () => router.push('/products'),
});

<Schema {...form.schemaProps}>
  <Form {...form.formProps}>
    <TextInput name="name" label="Name" required />
    <Button type="submit" disabled={form.submitting || !form.dirty}>
      Create
    </Button>
  </Form>
</Schema>`,
        },
      ],
    },
    {
      id: 'use-upload',
      title: 'useUpload — upload state + transport',
      intro: [
        'Manages FileUpload state and the upload/delete transport; paths are ready to persist. uploadFile() works without the FileUpload UI.',
      ],
      code: [
        {
          title: 'avatar.tsx',
          code: `import { useUpload } from 'filament-ui-react/hooks';

const avatar = useUpload({
  upload: {
    url: '/api/uploads', fieldName: 'image',
    deleteUrl: '/api/uploads/{id}',
  },
});

<FileUpload name="avatar" label="Avatar" image avatar {...avatar.uploadProps} />
// Save: avatar.paths[0]; avatar.uploading disables the save button.`,
        },
      ],
    },
    {
      id: 'use-async-options',
      title: 'useAsyncOptions — searchable options state',
      intro: [
        'For when options are needed outside the Select as well. The common case needs no hook: Select optionsEndpoint/loadOptions cover it.',
      ],
      code: [
        {
          title: 'brand-filter.tsx',
          code: `import { useAsyncOptions } from 'filament-ui-react/hooks';

const brands = useAsyncOptions('/api/brands');
<Select name="brand_id" label="Brand" searchable
  value={brandId} onChange={setBrandId}
  loadOptions={brands.loadOptions} />`,
        },
      ],
    },
  ],
};

const cli: Guide = {
  toc: [
    { id: 'overview', label: 'Overview' },
    { id: 'add', label: 'Add components' },
    { id: 'styles', label: 'Styles' },
    { id: 'package', label: 'Package alternative' },
  ],
  sections: [
    {
      id: 'add',
      title: 'Add only what you need',
      intro: [
        'Like shadcn/ui: the CLI copies component source — plus only its transitive dependencies — into your project. You own the code and can restyle or extend it. Barrel imports are rewritten to direct modules and each module registers only its own hard-coded Heroicons, so a copied Button stays small.',
      ],
      code: [
        {
          title: 'terminal',
          code: `npx filament-ui-react init
npx filament-ui-react add button
npx filament-ui-react add text-input file-upload select
npx filament-ui-react add forms          # a whole category
npx filament-ui-react add hooks          # hooks + adapters
npx filament-ui-react list               # browse the registry`,
        },
        {
          title: 'usage.tsx',
          code: `import { Button } from './src/components/filament-ui-react/components/primitives/Button';
import { TextInput } from './src/components/filament-ui-react/components/forms/TextInput';`,
        },
      ],
      bullets: [
        'Default target: src/components/filament-ui-react/ (mirrors the library layout, so relative imports keep working). Override with --dir.',
        'Missing npm dependencies (e.g. @heroicons/react, filepond for FileUpload) install with your detected package manager; --no-install prints them instead.',
        'filament-ui-react.json records the target dir, installed components and stylesheet list.',
        'Re-running add never overwrites your edits; --overwrite forces.',
      ],
    },
    {
      id: 'styles',
      title: 'Styles',
      intro: [
        'Copied components use the same token + category stylesheets. Import Tailwind v4 first, then tokens and the sheets for the categories you added — the CLI prints the exact list for your project.',
      ],
      code: [
        {
          title: 'app/globals.css',
          code: `@import "tailwindcss";
@import "./src/components/filament-ui-react/tokens/tokens.css";
@import "./src/components/filament-ui-react/components/primitives/primitives.css";
@import "./src/components/filament-ui-react/components/forms/forms.css";`,
        },
      ],
    },
    {
      id: 'package',
      title: 'Or install the package',
      intro: [
        'Every component is also a tree-shakeable npm subpath — a single component, a category, or everything. Bundlers only include what you import (each module registers only its own hard-coded glyphs; registerIcons adds yours, or import the filament-ui-react/icons entry for every library glyph).',
      ],
      code: [
        {
          title: 'terminal + usage.tsx',
          code: `npm install filament-ui-react   # or bun/pnpm/yarn add

import { Button } from 'filament-ui-react/components/primitives/button';
import { TextInput, Select } from 'filament-ui-react/components/forms';
import { useForm, useTableQuery } from 'filament-ui-react/hooks';`,
        },
      ],
    },
  ],
};

export const GUIDES: Record<string, Guide> = {
  'backend-adapters': backendAdapters,
  hooks,
  cli,
};
