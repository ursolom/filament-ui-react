/**
 * Per-component integration guides rendered on every docs page:
 * state management, feeding API data in, sending data back to the
 * backend, and filtering/searching where the component supports it.
 *
 * Patterns are written against the real props in src/components
 * (controlled value/onChange fields, Schema state binding for
 * TextInput/Textarea, DataTable onQueryChange, ActionDef onRun,
 * Select async options loader, widget onPoll/onFilterChange,
 * useNotifications toast, GlobalSearch onSearch, FileUpload
 * UploadedFileItem value + resumable chunked/tus contract). Where a pattern is shared by a whole
 * category rather than unique to the component, the copy says so.
 */

import type { ComponentDoc } from './components-data';
import type { ComponentMeta } from './component-meta';

export interface IntegrationCode {
  title: string;
  code: string;
}

export interface IntegrationSection {
  id: string;
  title: string;
  intro: string[];
  code: IntegrationCode[];
  bullets?: string[];
}

const imp = (doc: ComponentDoc) =>
  `import { ${doc.name} } from 'filament-ui-react/components/${doc.category}/${doc.slug}';`;

const has = (meta: ComponentMeta | undefined, prop: string) =>
  Boolean(meta?.props.some((p) => p.name === prop));

/* ------------------------------------------------------------------ */
/* Forms                                                               */
/* ------------------------------------------------------------------ */

/** Initial-state literal + TS type per field slug, for honest examples. */
const FIELD_VALUE: Record<string, { init: string; type: string; api: string }> = {
  'text-input': { init: "''", type: 'string', api: 'record.name ?? \'\'' },
  textarea: { init: "''", type: 'string', api: 'record.description ?? \'\'' },
  'code-editor': { init: "''", type: 'string', api: 'record.snippet ?? \'\'' },
  'markdown-editor': { init: "''", type: 'string', api: 'record.body ?? \'\'' },
  'rich-editor': { init: "''", type: 'string', api: 'record.body ?? \'\'' },
  'color-picker': { init: "'#2563eb'", type: 'string', api: 'record.color ?? \'#2563eb\'' },
  checkbox: { init: 'false', type: 'boolean', api: 'Boolean(record.is_active)' },
  toggle: { init: 'false', type: 'boolean', api: 'Boolean(record.is_visible)' },
  'checkbox-list': { init: '[]', type: 'string[]', api: 'record.tag_ids ?? []' },
  'multi-select': { init: '[]', type: 'string[]', api: 'record.category_ids ?? []' },
  'tags-input': { init: '[]', type: 'string[]', api: 'record.tags ?? []' },
  select: { init: 'null', type: 'string | null', api: 'record.brand_id ?? null' },
  radio: { init: 'null', type: 'string | null', api: 'record.status ?? null' },
  'toggle-buttons': { init: 'null', type: 'string | null', api: 'record.status ?? null' },
  'morph-to-select': { init: 'null', type: 'string | null', api: 'record.owner_id ?? null' },
  'table-select': { init: 'null', type: 'string | null', api: 'record.product_id ?? null' },
  'modal-table-select': { init: 'null', type: 'string | null', api: 'record.product_id ?? null' },
  'date-picker': { init: 'null', type: 'string | null', api: 'record.starts_on ?? null' },
  'date-time-picker': { init: 'null', type: 'string | null', api: 'record.published_at ?? null' },
  'time-picker': { init: 'null', type: 'string | null', api: 'record.opens_at ?? null' },
  slider: { init: '50', type: 'number', api: 'record.discount_percent ?? 50' },
  'key-value': { init: '{}', type: 'Record<string, string>', api: 'record.meta ?? {}' },
  repeater: { init: '[]', type: 'Record<string, unknown>[]', api: 'record.items ?? []' },
  'relationship-repeater': { init: '[]', type: 'Record<string, unknown>[]', api: 'record.items ?? []' },
  builder: { init: '[]', type: 'BuilderBlockItem[]', api: 'record.blocks ?? []' },
  'one-time-code-input': { init: "''", type: 'string', api: "''" },
  hidden: { init: "''", type: 'string', api: 'record.id' },
};

const fieldValue = (slug: string) =>
  FIELD_VALUE[slug] ?? { init: "''", type: 'string', api: "record.value ?? ''" };

const BOOLEAN_FIELDS = new Set(['checkbox', 'toggle']);
const SELECT_LIKE = new Set([
  'select', 'multi-select', 'morph-to-select', 'table-select',
  'modal-table-select', 'checkbox-list', 'radio', 'toggle-buttons',
]);
const SCHEMA_BOUND = new Set(['text-input', 'textarea']);

function formSections(doc: ComponentDoc, meta: ComponentMeta | undefined): IntegrationSection[] {
  const v = fieldValue(doc.slug);
  const booleanField = BOOLEAN_FIELDS.has(doc.slug);
  const valueProp = booleanField ? 'checked' : 'value';
  const stateName = booleanField ? 'checked' : 'value';
  const setter = booleanField ? 'setChecked' : 'setValue';
  const extraProps = SELECT_LIKE.has(doc.slug)
    ? '\n        options={options}'
    : doc.slug === 'repeater' || doc.slug === 'relationship-repeater'
      ? '\n        createItem={() => ({ id: crypto.randomUUID(), name: \'\' })}\n        renderItem={(item, index, updateItem) => (\n          <TextInput\n            name={"items." + index + ".name"}\n            label="Name"\n            value={String(item.name ?? \'\')}\n            onChange={(name) => updateItem({ name })}\n          />\n        )}'
      : '';

  const sections: IntegrationSection[] = [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        SCHEMA_BOUND.has(doc.slug)
          ? `${doc.name} works three ways: fully controlled with value + onChange, bound to Schema state by name (omit both props inside a Schema/Wizard/Tabs and the value lives in the schema state object), or uncontrolled with defaultValue. Pick controlled when the value must react to other state; pick schema binding when a whole form submits as one object.`
          : `${doc.name} is a controlled field: you own the value in React state and pass ${valueProp} + onChange. Inside a larger form, keep one state object for the whole record and update the single key, so submit sends exactly what the API expects.`,
      ],
      code: [
        {
          title: 'controlled.tsx',
          code: `'use client';

import { useState } from 'react';
${imp(doc)}

export function Example() {
  const [${stateName}, ${setter}] = useState<${v.type}>(${v.init});

  return (
    <${doc.name}
      name="${doc.slug.replace(/-/g, '_')}"
      label="${doc.name}"
      ${valueProp}={${stateName}}
      onChange={${setter}}${extraProps}
    />
  );
}`,
        },
        ...(SCHEMA_BOUND.has(doc.slug)
          ? [
              {
                title: 'schema-bound.tsx',
                code: `'use client';

import { useState } from 'react';
import { Schema, Form } from 'filament-ui-react/components/schemas';
${imp(doc)}
import { Button } from 'filament-ui-react/components/primitives';

// No value/onChange: the field binds to schema state by name,
// so one object holds the whole form.
export function EditForm() {
  const [data, setData] = useState<Record<string, unknown>>({ name: '' });

  return (
    <Schema state={data} onStateChange={setData}>
      <Form onSubmit={() => save(data)}>
        <${doc.name} name="name" label="Name" required />
        <Button type="submit">Save</Button>
      </Form>
    </Schema>
  );
}`,
              },
            ]
          : [
              {
                title: 'form-object.tsx',
                code: `'use client';

import { useState } from 'react';
${imp(doc)}

// One state object for the whole record; update a single key.
export function EditForm() {
  const [data, setData] = useState({ ${doc.slug.replace(/-/g, '_')}: ${v.init} });

  return (
    <${doc.name}
      name="${doc.slug.replace(/-/g, '_')}"
      label="${doc.name}"
      ${valueProp}={data.${doc.slug.replace(/-/g, '_')}}
      onChange={(next) =>
        setData((prev) => ({ ...prev, ${doc.slug.replace(/-/g, '_')}: next }))
      }${extraProps}
    />
  );
}`,
              },
            ]),
      ],
      bullets: [
        'The error prop renders validation messages under the field; feed it from your API 422 response (see below).',
        'disabled / readOnly follow the record state (e.g. while a save is in flight).',
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        `Load the record, map the API field into state, render ${doc.name} once data is ready (or disabled while loading), then send the same state back on submit. Server validation errors map onto the error prop by field name — this is the category pattern for every form field, shown here for ${doc.name}.`,
      ],
      code: [
        {
          title: 'api-form.tsx',
          code: `'use client';

import { useEffect, useState } from 'react';
${imp(doc)}
import { Button } from 'filament-ui-react/components/primitives';

export function EditRecord({ id }: { id: string }) {
  const [${stateName}, ${setter}] = useState<${v.type}>(${v.init});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | undefined>();

  // 1. API -> form: fetch the record, map its field into state.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/records/' + id)
      .then((res) => res.json())
      .then((record) => {
        if (!cancelled) ${setter}(${v.api});
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // 2. Form -> API: send the state back; map 422 errors to the field.
  async function save() {
    setSaving(true);
    setError(undefined);
    const res = await fetch('/api/records/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ${doc.slug.replace(/-/g, '_')}: ${stateName} }),
    });
    setSaving(false);
    if (res.status === 422) {
      const body = await res.json();
      setError(body.errors?.${doc.slug.replace(/-/g, '_')}?.[0]);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <${doc.name}
        name="${doc.slug.replace(/-/g, '_')}"
        label="${doc.name}"
        ${valueProp}={${stateName}}
        onChange={${setter}}${extraProps}
        disabled={loading || saving}
        error={error}
      />
      <Button type="submit" disabled={loading || saving}>
        {saving ? 'Saving…' : 'Save'}
      </Button>
    </form>
  );
}`,
        },
      ],
      bullets: [
        'Optimistic update: set state immediately (onChange already does), and only roll back + show the error if the request fails.',
        'Keep the API field name and the field name identical so 422 errors map without translation.',
        'Dates travel as ISO strings (yyyy-mm-dd / ISO datetime); format only for display, never store a locale string.',
      ],
    },
  ];

  if (SELECT_LIKE.has(doc.slug)) {
    sections.push({
      id: 'filtering-search',
      title: 'Filtering & searching options',
      intro: [
        doc.slug === 'select' || doc.slug === 'multi-select'
          ? 'Options can be a static array, or an async loader function: pass options as (query) => Promise<options> with searchable, and the component debounces typing and calls your API. The value stored is always the option value (the id), never the label.'
          : 'Options come from your API as { value, label } pairs; filter them client-side for short lists, or refetch with a query parameter when the list is long. The stored value is the option value (the id), never the label.',
      ],
      code: [
        {
          title: 'async-options.tsx',
          code: `'use client';

import { useState } from 'react';
${imp(doc)}

// The loader receives the search text and returns matching options.
async function searchOptions(query: string) {
  const res = await fetch(
    '/api/options?search=' + encodeURIComponent(query),
  );
  const rows = (await res.json()) as { id: string; name: string }[];
  return rows.map((row) => ({ value: row.id, label: row.name }));
}

export function Example() {
  const [${stateName}, ${setter}] = useState<${v.type}>(${v.init});

  return (
    <${doc.name}
      name="${doc.slug.replace(/-/g, '_')}"
      label="${doc.name}"
      ${valueProp}={${stateName}}
      onChange={${setter}}
      options={searchOptions}
      searchable
    />
  );
}`,
        },
      ],
      bullets: [
        'optionsEndpoint="/api/brands" is the zero-code version: GET ?search=… and rows { id, name } map to { value, label } automatically (mapOption/mapResponse adapt other shapes). loadOptions={fn} is the handler equivalent.',
        'Return at most a page of options (e.g. 50) from the search endpoint; the dropdown is not a table.',
        'When editing, the current value may not be in the first options page — include the selected record in the response or preload its label.',
      ],
    });
  }

  if (doc.slug === 'file-upload') {
    sections.push(fileUploadSection(doc));
    sections.push(fileUploadResumableSection(doc));
    sections.push(fileUploadCloudinarySection(doc));
  }
  if (doc.slug === 'view-field' || doc.slug === 'js-field') sections.push(customFieldSection(doc));
  return sections;
}

function customFieldSection(doc: ComponentDoc): IntegrationSection {
  const isJs = doc.slug === 'js-field';
  const hostProp = isJs ? 'renderer' : 'component';
  const ctxType = isJs ? 'JsFieldRenderContext' : 'CustomFieldRenderContext';
  return {
    id: 'react-host-component',
    title: 'Custom React host component',
    intro: [
      'This package is React-only: there is no server-component mount or bridge. For a field Filament does not ship, write a plain React component and hand it to ' + doc.name + ' via the ' + hostProp + ' prop (or a render function). The field wrapper still owns the label, helper text, hint actions and validation chrome; your component owns only the control itself.',
      'Your component receives the field context — { id, name, value, onChange, disabled, readOnly, error, errors, describedBy }' + (isJs ? ' plus configuration and onBlur' : '') + '. Inside a <Schema>, omit value/onChange on the field and it binds to schema state by name, so edits land in the same state object every other field writes to; outside a schema, pass controlled value/onChange (or defaultValue) like any other field.',
    ],
    code: [
      {
        title: 'custom-field.tsx',
        code: `'use client';

import { useState } from 'react';
${imp(doc)}
import type { ${ctxType} } from 'filament-ui-react/components/forms';
import { Schema } from 'filament-ui-react/components/schemas';

function AddressPicker({ value, onChange, disabled, readOnly, errors, describedBy }: ${ctxType}<string>) {
  return (
    <div aria-describedby={describedBy}>
      <input
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={errors.length > 0 || undefined}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function Example({ order }: { order: { address?: string } }) {
  const [data, setData] = useState({ address: order.address ?? '' });
  return (
    <Schema state={data} onStateChange={setData}>
      <${doc.name}<string>
        name="address"
        label="Address"
        ${hostProp}={AddressPicker}
      />
    </Schema>
  );
}`,
      },
    ],
    bullets: [
      'Schema binding is by name: the field reads and writes data[name] (nested paths like "address.city" work too), and validation errors passed to <Schema errors={...}> arrive in the context as error/errors and render under the field.',
      'disabled/readOnly propagate from the schema and the field props into the context — honour them in your control instead of re-deriving them.',
      'Need extra per-field options? Close over them in a wrapper component or pass them as ordinary React props to your host component; keep the persisted value JSON-serializable so it can go straight to your API.',
    ],
  };
}

function fileUploadSection(doc: ComponentDoc): IntegrationSection {
  return {
    id: 'upload-handling',
    title: 'Upload handling & backend endpoint',
    intro: [
      'Connect FileUpload to your backend with the upload prop: an endpoint object ({ url, headers, fieldName, mapResponse, deleteUrl }) POSTs multipart FormData with real progress, or a handler function gives full control (signed URLs, S3, tus). The returned id/url/path land on the UploadedFileItem in value/onChange — persist path in your database. Without upload, files stay local (simulated progress, blob: preview) and you send them with the form instead. Existing files from the API are items whose url points at the stored file.',
    ],
    code: [
      {
        title: 'endpoint-upload.tsx',
        code: `'use client';

import { useState } from 'react';
import {
  FileUpload,
  type UploadedFileItem,
} from 'filament-ui-react/components/forms/file-upload';

// Your endpoint receives multipart FormData (field "image") and
// returns JSON like { "id": 123, "path": "avatars/123.png",
// "url": "https://cdn.example.com/avatars/123.png" }.
// mapResponse adapts any other shape; deleteUrl removes stored
// files ({id}/{path} are filled from the item).
export function AvatarField() {
  const [file, setFile] = useState<UploadedFileItem | null>(null);

  return (
    <FileUpload
      name="avatar"
      label="Avatar"
      image
      avatar
      accept={['image/*']}
      maxSizeKb={2048}
      value={file}
      onChange={(next) => setFile(Array.isArray(next) ? next[0] : next)}
      upload={{
        url: '/api/uploads',
        fieldName: 'image',
        headers: () => ({ Authorization: 'Bearer ' + getToken() }),
        data: { folder: 'avatars' },
        deleteUrl: '/api/uploads/{id}',
      }}
      onUploadError={(error) => toast.error(error.message)}
    />
  );
}

// On save, persist file?.path with the record. For full control
// (presigned S3 PUT, resumable uploads) pass a handler instead:
//   upload={async ({ file, onProgress, signal }) => {
//     const { uploadUrl, path } = await api.presign(file.name);
//     await putWithProgress(uploadUrl, file, onProgress, signal);
//     return { path, url: publicUrl(path) };
//   }}
// Or manage state with the hook: const avatar = useUpload({
//   upload: { url: '/api/uploads' } }); <FileUpload {...avatar.uploadProps} />`,
      },
      {
        title: 'immediate-upload.tsx',
        code: `'use client';

import { useState } from 'react';
import {
  FileUpload,
  type UploadedFileItem,
} from 'filament-ui-react/components/forms/file-upload';

// Upload as soon as a file is chosen; store only the server path
// in your form state, and show progress on the item itself.
export function AvatarField() {
  const [file, setFile] = useState<UploadedFileItem | null>(null);
  const [path, setPath] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();

  async function handleChange(next: UploadedFileItem | UploadedFileItem[] | null) {
    const item = Array.isArray(next) ? next[0] : next;
    setFile(item);
    setError(undefined);
    if (!item) {
      setPath(null);
      return;
    }

    const body = new FormData();
    body.append('file', await (await fetch(item.url!)).blob(), item.name);

    // XMLHttpRequest because fetch cannot report upload progress.
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/uploads');
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setFile({ ...item, progress: Math.round((event.loaded / event.total) * 100) });
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        // Expected response shape: { "path": "avatars/123.png", "url": "https://…" }
        const saved = JSON.parse(xhr.responseText) as { path: string; url: string };
        setPath(saved.path);
        setFile({ ...item, url: saved.url, progress: 100 });
      } else {
        setError('Upload failed. Try again.');
      }
    };
    xhr.onerror = () => setError('Upload failed. Check your connection.');
    xhr.send(body);
  }

  return (
    <FileUpload
      name="avatar"
      label="Avatar"
      image
      avatar
      accept={['image/*']}
      maxSizeKb={2048}
      value={file}
      onChange={handleChange}
      error={error}
    />
  );
}`,
      },
      {
        title: 'with-form-submit.tsx',
        code: `// Alternative: keep files in state and send them with the form.
// Existing API files render from their stored url.
const [attachments, setAttachments] = useState<UploadedFileItem[]>(
  record.attachments.map((a) => ({
    id: String(a.id),
    name: a.filename,
    size: a.size,
    type: a.mime_type,
    url: a.url,
  })),
);

async function save() {
  const body = new FormData();
  body.append('title', title);
  for (const item of attachments) {
    // New files have a blob: url; stored files keep their id only.
    if (item.url?.startsWith('blob:')) {
      body.append('attachments[]', await (await fetch(item.url)).blob(), item.name);
    } else {
      body.append('keep_attachment_ids[]', item.id);
    }
  }
  await fetch('/api/records/' + id, { method: 'POST', body });
}

<FileUpload
  name="attachments"
  label="Attachments"
  multiple
  reorderable
  accept={['.pdf', 'image/*']}
  maxFiles={5}
  value={attachments}
  onChange={(next) => setAttachments(Array.isArray(next) ? next : next ? [next] : [])}
/>`,
      },
    ],
    bullets: [
      'Validate on both sides: accept / maxSizeKb / maxFiles in the component for instant feedback, and again on the server — client checks are not security.',
      'Deleting: set upload.deleteUrl (or onDelete) and stored files are deleted server-side on removal; without it, send keep_attachment_ids on submit and let the server prune.',
      'Never send the blob: preview url to the API; send the File bytes (FormData) or the path returned by your upload endpoint.',
    ],
  };
}


function fileUploadResumableSection(doc: ComponentDoc): IntegrationSection {
  void doc;
  return {
    id: 'resumable-streaming',
    title: 'Resumable streaming uploads (chunked / tus)',
    intro: [
      'For large files, opt into resumable streaming with the resumable prop: the file is sent in chunks (chunkSize bytes each, default 5 MiB), the session is persisted, and an interrupted upload resumes from the server-confirmed offset instead of starting over — including after a page reload, once the same file is re-selected (the browser cannot persist the File itself; FileUpload surfaces interrupted sessions). Per-item pause / resume / cancel / retry controls are built in; cancelling aborts the server session and clears the persisted key, while a failure keeps the session so retry continues where it stopped. Without resumable, the existing single-shot upload above is unchanged.',
      'Three ways to connect a backend, one controller: (1) resumable + a plain endpoint { url } derives the chunked init/chunk/status/complete/abort routes under that URL; (2) explicit chunked endpoints (initUrl, chunkUrl, statusUrl, completeUrl, abortUrl) or a tus 1.0 endpoint ({ protocol: "tus", endpoint }); (3) a custom adapter object implementing init / uploadChunk / status / complete / abort over any transport (signed URLs, S3 multipart, your API client). A resumable source passed as upload opts in by itself; resumable={false} forces single-shot.',
    ],
    code: [
      {
        title: 'resumable-upload.tsx',
        code: `'use client';

import { useState } from 'react';
import {
  FileUpload,
  type UploadedFileItem,
} from 'filament-ui-react/components/forms/file-upload';

export function VideoField() {
  const [file, setFile] = useState<UploadedFileItem | null>(null);

  return (
    <FileUpload
      name="video"
      label="Video"
      accept={['video/*']}
      value={file}
      onChange={(next) => setFile(Array.isArray(next) ? next[0] : next)}
      // Shorthand: derives POST /api/uploads/init,
      // PUT /api/uploads/{uploadId}/chunks/{index},
      // GET /api/uploads/{uploadId},
      // POST /api/uploads/{uploadId}/complete,
      // DELETE /api/uploads/{uploadId}.
      resumable
      upload={{
        url: '/api/uploads',
        headers: () => ({ Authorization: 'Bearer ' + getToken() }),
        deleteUrl: '/api/uploads/files/{id}',
      }}
      onResumableProgress={(progress) =>
        console.log(progress.percent, progress.chunkIndex, '/', progress.totalChunks)
      }
      onResumableStatusChange={(status) => console.log('upload', status)}
      onUploadError={(error) => toast.error(error.message)}
    />
  );
}

// Full control — explicit endpoints, chunk size, checksum,
// persisted upload key:
//   resumable={{
//     chunkSize: 5 * 1024 * 1024,
//     checksum: true,               // SHA-256 per chunk + whole file
//     uploadKey: (file) => 'video:' + file.name + ':' + file.size,
//     // persist: false,            // memory-only session
//     maxChunkRetries: 3,
//   }}
//   upload={{
//     initUrl: '/api/uploads/init',
//     chunkUrl: '/api/uploads/{uploadId}/chunks/{index}',
//     statusUrl: '/api/uploads/{uploadId}',
//     completeUrl: '/api/uploads/{uploadId}/complete',
//     abortUrl: '/api/uploads/{uploadId}',
//   }}
//
// Or tus 1.0 against tusd / a tus server:
//   upload={{ protocol: 'tus', endpoint: '/api/files',
//             chunkSize: 5 * 1024 * 1024, checksum: true,
//             completeUrl: '/api/files/finalize' }}`,
      },
      {
        title: 'endpoint-contract.txt',
        code: `Chunked endpoint contract (JSON unless noted).
URL templates fill {uploadId} {sessionId} {uploadKey} {index} {offset}.
Auth headers (upload.headers) are sent on every request.

POST initUrl
  body: { uploadKey, fileName, size, type, lastModified,
          fieldName, chunkSize, totalChunks, checksum? }
  ->    { uploadId, uploadedBytes?, uploadedChunks?,
          chunkSize?, expiresAt? }
  Re-POSTing the same uploadKey MUST return the existing session
  (resume after reload works even if localStorage was cleared).

PUT chunkUrl            (raw chunk bytes, not FormData)
  headers: X-Upload-Key, X-Chunk-Index, X-Chunk-Offset,
           X-Chunk-Size, X-Total-Chunks, X-Total-Size,
           X-Chunk-Sha256 (when checksum is on)
  -> 200/204, optionally { uploadedBytes, uploadedChunks }
  -> 409 when the offset does not match the server:
     the client re-reads status and continues from there.
  Re-sending the same chunk index must be safe (overwrite).

GET statusUrl
  -> { uploadedBytes } or { offset }
     or { uploadedChunks: [0, 1, 3] }  (only missing chunks sent)

POST completeUrl
  body: { uploadKey, uploadId, fileName, size, type,
          totalChunks, checksum? }
  ->    { id, url, path }   (same mapping as single-shot upload;
                             must be idempotent)
  Assemble the chunks, verify size/checksum and mime type
  server-side, store the file, return its id/path/url.
  The client persists item.path with the record, as usual.

DELETE abortUrl
  -> discards the partial upload (cancel control).`,
      },
    ],
    bullets: [
      'Persisted upload key: the session (upload key, server session id, offset, file fingerprint, checksum — never file bytes) is stored in localStorage under filament-ui-react:resumable-upload:<uploadKey> for 7 days by default (sessionTtlMs). The default uploadKey derives from endpoint + field name + file name/size/type/lastModified, so re-selecting the same file resumes; pass resumable.uploadKey when identity must survive renames or image transforms, persist: false for a memory-only session, or resumable.storage to keep sessions in IndexedDB / a server draft record.',
      'Controls and states: each uploading item shows pause / resume / cancel, and retry after a failure. Statuses are idle → initializing → uploading ⇄ paused → completing → completed, plus failed and cancelled; observe them with onResumableStatusChange and rich progress (loaded/total/percent/chunkIndex/totalChunks) with onResumableProgress. Pause aborts the in-flight chunk and keeps the session; cancel calls the abort endpoint (or tus DELETE) and clears the persisted key; retry/resume re-reads server status first, so only missing chunks are sent. Chunks retry automatically on network/5xx/429 (maxChunkRetries, default 3, exponential backoff).',
      'Server checklist: make init idempotent by uploadKey and complete idempotent by uploadId; accept chunk re-sends for the same index; return 409 on offset mismatch instead of corrupting the file; expire and clean up abandoned sessions (expiresAt); verify total size, checksum and mime type at complete — client accept/maxSizeKb checks are not security; authenticate every init/chunk/status/complete/abort request, not just init.',
      'tus notes: creation POST with Upload-Length/Upload-Metadata, HEAD for the offset, PATCH application/offset+octet-stream chunks, DELETE termination on cancel, Upload-Checksum when checksum is on. Cross-origin tus servers must expose Location and Upload-Offset via Access-Control-Expose-Headers. tus has no complete call — pass completeUrl to finalize in your app (POST { uploadKey, uploadUrl, fileName, size, type, checksum? } -> { id, url, path }), otherwise the result is { id: uploadUrl, url: uploadUrl }.',
      'useUpload accepts the same upload/resumable props headlessly; the returned uploadProps spread onto FileUpload keeps the controls, progress and persistence identical.',
    ],
  };
}

function fileUploadCloudinarySection(doc: ComponentDoc): IntegrationSection {
  void doc;
  return {
    id: 'cloudinary-signed-upload',
    title: 'Cloudinary signed uploads',
    intro: [
      'createCloudinaryUploadAdapter uploads file bytes directly from the browser to Cloudinary, authorized by a short-lived signature from your backend — the API secret never reaches the client. The adapter POSTs file metadata to your signing endpoint (default /api/uploads/cloudinary/sign), then POSTs the file to Cloudinary with exactly the signed params your server returned. The asset public_id lands on item.path (persist it) and the secure_url on item.url (preview/download).',
      'Large files chunk automatically (sequential chunks, one X-Unique-Upload-Id, Content-Range per chunk, per-chunk retry, one re-sign if the one-hour signature expires mid-upload). createCloudinaryResumableAdapter plugs the same transport into the resumable controller for pause/resume/cancel/retry and a persisted session; Cloudinary has no status/abort endpoint for partial uploads, so resume trusts the persisted offset and cancel drops the local session only. Full contract, server checklist and Vercel env setup: docs/CLOUDINARY.md in the package repo.',
    ],
    code: [
      {
        title: 'cloudinary-upload.tsx',
        code: `'use client';

import { useState } from 'react';
import {
  FileUpload,
  createCloudinaryResumableAdapter,
  createCloudinaryUploadAdapter,
  type UploadedFileItem,
} from 'filament-ui-react/components/forms';

// Your backend signs; the browser uploads straight to Cloudinary.
// folder is a requested subfolder — the server scopes it under
// the caller's tenant and derives the public_id itself.
const cloudinary = createCloudinaryUploadAdapter({
  signUrl: '/api/uploads/cloudinary/sign',
  folder: 'products',
  tags: ['products'],
  // resourceType: 'auto' (default: inferred from mime type),
  // chunked: 'auto' (default), chunkSize: 20_000_000,
});

export function ProductImageField() {
  const [file, setFile] = useState<UploadedFileItem | null>(null);
  return (
    <FileUpload
      name="image"
      image
      accept={['image/*']}
      maxSizeKb={10240}
      value={file}
      onChange={(next) => setFile(Array.isArray(next) ? next[0] : next)}
      upload={cloudinary}
      // Deleting the stored asset is a backend job (signed
      // destroy / Admin API); without onDelete, removal is local.
      onDelete={(item) => api.deleteCloudinaryAsset(item.path)}
    />
  );
}

// Large files with pause/resume controls + persisted session:
//   <FileUpload name="video" accept={['video/*']}
//     upload={createCloudinaryResumableAdapter({
//       signUrl: '/api/uploads/cloudinary/sign',
//     })} />`,
      },
      {
        title: 'signing-endpoint-contract.txt',
        code: `POST /api/uploads/cloudinary/sign   (your backend, authenticated)
  body: { fileName, size, mimeType, fieldName, resourceType,
          uploadId, folder?, tags?, type? }
  ->    { cloudName, apiKey, timestamp, signature, resourceType,
          uploadUrl?, expiresAt?,
          params: { asset_folder, public_id, timestamp, type,
                    allowed_formats, overwrite, … } }

The client submits params verbatim + file + api_key + signature
to https://api.cloudinary.com/v1_1/<cloud>/<resource>/upload.
Signature: SHA-256 hex of the sorted name=value pairs joined
with &, API secret appended with no separator. Signatures are
valid for one hour; re-signing the same uploadId must return
the same asset_folder/public_id (chunk retry + resume rely on it).

Server rules: authenticate + tenant-scope the asset_folder/public_id,
validate size/mime/extension/folder/tags, reject unknown fields,
sign allowed_formats, rate-limit issuance, read
CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY /
CLOUDINARY_API_SECRET only from server env (never NEXT_PUBLIC_*,
never returned or logged), answer 503 when unconfigured.
Reference implementation: demo repo internal/api/cloudinary.go.
Vercel setup + full checklist: docs/CLOUDINARY.md.`,
      },
    ],
    bullets: [
      'Persist item.path (the Cloudinary public_id) with your record; item.url is the secure_url for preview/download. meta keeps the full Cloudinary response (asset_id, format, version, resource_type).',
      'type: "upload" (default) assets are publicly deliverable; private/authenticated assets need signed delivery URLs from your backend before previews load.',
      'The adapter refuses a signing response containing an API secret and an uploadUrl outside Cloudinary — if either fires, fix the signing endpoint, do not work around it client-side.',
      'Empty files are rejected client-side (Cloudinary cannot store them); validate accept/maxSizeKb in the component for instant feedback and again on the signing server — client checks are not security.',
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Schemas                                                             */
/* ------------------------------------------------------------------ */

function schemaSections(doc: ComponentDoc): IntegrationSection[] {
  const isWizard = doc.slug === 'wizard';
  const isTabs = doc.slug === 'tabs';
  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        doc.slug === 'schema' || doc.slug === 'form'
          ? 'Schema owns the form state object: pass state + onStateChange to control it from your page, or defaultState to let it manage itself. Fields inside bind by name (TextInput/Textarea automatically; other fields read/write the same object through your onChange), nested names like address.city write nested objects, and errors map by state path.'
          : `${doc.name} is a layout container inside a Schema: it holds no data itself — the fields inside it bind to the surrounding schema state by name, so moving a field into or out of ${doc.name} never changes the submitted object. This is the schemas category pattern, shown with ${doc.name} in place.`,
      ],
      code: [
        {
          title: 'schema-state.tsx',
          code: `'use client';

import { useState } from 'react';
import { Schema, Form } from 'filament-ui-react/components/schemas';
${imp(doc)}
import { TextInput } from 'filament-ui-react/components/forms';
import { Button } from 'filament-ui-react/components/primitives';

export function EditForm() {
  // One object = the whole form payload, exactly as the API sees it.
  const [data, setData] = useState<Record<string, unknown>>({
    name: '',
    address: { city: '' },
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  return (
    <Schema state={data} onStateChange={setData} errors={errors}>
      <Form onSubmit={() => save(data, setErrors)}>
        <${doc.name}${isWizard ? ' steps={steps}' : ''}>
          <TextInput name="name" label="Name" required />
          <TextInput name="address.city" label="City" />
        </${doc.name}>
        <Button type="submit">Save</Button>
      </Form>
    </Schema>
  );
}`,
        },
      ],
      bullets: [
        isWizard
          ? 'Wizard keeps every step mounted in the same schema state, so Next/Back never loses typed values; validate the current step before advancing and submit the whole object at the end.'
          : isTabs
            ? 'Tabs only switch visibility; hidden tab fields stay in schema state and still submit.'
            : 'Visibility (hidden/visible, hiddenOn operation) is presentational: hidden fields keep their state unless you clear them.',
        'operation="create" | "edit" | "view" drives disabledOn/hiddenOn rules per page type.',
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        'Fetch the record, drop it straight into schema state (field names match API keys), and submit the same object back. While loading, Schema loading shows the placeholder; a failed load goes to loadingError instead of an empty form.',
      ],
      code: [
        {
          title: 'api-schema-form.tsx',
          code: `'use client';

import { useEffect, useState } from 'react';
import { Schema, Form } from 'filament-ui-react/components/schemas';
import { TextInput } from 'filament-ui-react/components/forms';
import { Button } from 'filament-ui-react/components/primitives';

export function EditRecord({ id }: { id: string }) {
  const [data, setData] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  // API -> form
  useEffect(() => {
    fetch('/api/records/' + id)
      .then(async (res) => {
        if (!res.ok) throw new Error('Could not load the record.');
        setData(await res.json());
      })
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Form -> API, with 422 errors mapped back by field name.
  async function save() {
    setSaving(true);
    const res = await fetch('/api/records/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    setSaving(false);
    if (res.status === 422) {
      setErrors((await res.json()).errors ?? {});
    }
  }

  return (
    <Schema
      state={data}
      onStateChange={setData}
      errors={errors}
      loading={loading}
      loadingError={loadError}
      operation="edit"
    >
      <Form onSubmit={() => void save()}>
        <TextInput name="name" label="Name" required />
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </Form>
    </Schema>
  );
}`,
        },
      ],
      bullets: [
        'Zero-boilerplate version: <Form endpoint={{ url: "/api/records/" + id, method: "PATCH", mapData }}> submits schema state as JSON and maps 422 field errors onto fields automatically; submit={handler} is the function equivalent, and useForm() wraps the same pipeline headlessly.',
        'Strip read-only keys (id, created_at) before submit if your API rejects unknown fields.',
        'For create pages start from defaultState with empty values and POST instead of PATCH.',
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Tables                                                              */
/* ------------------------------------------------------------------ */

function tableSections(doc: ComponentDoc): IntegrationSection[] {
  if (doc.slug === 'filter-form') {
    return [
      {
        id: 'state-management',
        title: 'State management',
        intro: [
          'FilterForm renders the filter definitions you pass and reports every change through onChange with the full filter state object. Keep that object in page state (or the URL) and feed it to your data fetch — the form itself never fetches.',
        ],
        code: [
          {
            title: 'filter-state.tsx',
            code: `'use client';

import { useState } from 'react';
${imp(doc)}

const filters = [
  {
    name: 'status',
    kind: 'select' as const,
    label: 'Status',
    options: [
      { value: 'draft', label: 'Draft' },
      { value: 'published', label: 'Published' },
    ],
  },
  { name: 'is_visible', kind: 'ternary' as const, label: 'Visible' },
];

export function Example() {
  const [filterState, setFilterState] = useState<Record<string, unknown>>({});

  return (
    <FilterForm
      filters={filters}
      state={filterState}
      onChange={setFilterState}
    />
  );
}`,
          },
        ],
      },
      {
        id: 'with-api-data',
        title: 'With API data & backend integration',
        intro: [
          'Serialize the filter state into query parameters and refetch whenever it changes. Debounce text-like filters; select/ternary changes can fetch immediately.',
        ],
        code: [
          {
            title: 'filter-api.tsx',
            code: `useEffect(() => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filterState)) {
    if (value !== null && value !== undefined && value !== '') {
      params.set('filter[' + key + ']', String(value));
    }
  }
  fetch('/api/products?' + params.toString())
    .then((res) => res.json())
    .then(setRecords);
}, [filterState]);`,
          },
        ],
      },
    ];
  }

  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        'Two modes. Client mode: pass records + columns and the table runs the pipeline (filters, search, grouping, sort, pagination) locally. Server mode is official and complete: pass dataSource (a fetch function or createTableDataSource({ url })) and the table fetches one page per query change (search, column search, filters, sort, group, page/per-page), aborts stale requests, and paginates internally from the returned total (leave paginated on; no external Pagination wrapper). Changing search/filters/sort/group/per-page resets to page 1; if total shrinks below the current page, the page clamps and refetches. First load shows the skeleton; refetches keep previous rows visible, and a failed refetch keeps them under an error banner with Retry. Seed from the URL with initialQuery, refetch by bumping reloadKey, observe with onDataSourceSuccess/onDataSourceError. Selection is controlled with selectedIds + onSelectionChange; onQueryChange reports every query change for URL persistence.',
      ],
      code: [
        {
          title: 'table-state.tsx',
          code: `'use client';

import { useState } from 'react';
${imp(doc)}

interface Product {
  id: number;
  name: string;
  price: number;
  is_visible: boolean;
}

export function ProductsTable({ initial }: { initial: Product[] }) {
  const [records, setRecords] = useState(initial);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  return (
    <DataTable
      records={records}
      getRecordId={(record) => record.id}
      columns={[
        { name: 'name', label: 'Name', sortable: true, searchable: true },
        { name: 'price', label: 'Price', money: 'USD', sortable: true },
        { name: 'is_visible', label: 'Visible', kind: 'boolean' },
      ]}
      selectable
      selectedIds={selectedIds}
      onSelectionChange={setSelectedIds}
      onRecordUpdate={(record, column, value) =>
        setRecords((prev) =>
          prev.map((row) =>
            row.id === record.id ? { ...row, [column]: value } : row,
          ),
        )
      }
    />
  );
}`,
        },
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        'Fetch records from your API into state and pass them in; isLoading shows the skeleton while the request runs. For small/medium sets fetch once and let the table search/sort/paginate client-side. For large sets, listen to onQueryChange and refetch server-side with the query as parameters (next section). Inline cell edits and row actions call your API, then update local state — optimistically, with rollback on failure.',
      ],
      code: [
        {
          title: 'data-source.tsx',
          code: `'use client';

import {
  DataTable,
  createTableDataSource,
} from 'filament-ui-react/components/tables';

// Endpoint adapter: GET /api/products?search=&page=1&per_page=10
//   &sort=price&direction=desc&filter[status]=active
// Expected JSON: { data: [...rows], total: 123 } — Laravel
// { data, meta: { total } }, DRF { results, count } and bare
// arrays also map automatically; mapResponse adapts anything else.
const productsSource = createTableDataSource<Product>({
  url: '/api/products',
  headers: () => ({ Authorization: 'Bearer ' + getToken() }),
});

export function ProductsTable() {
  return (
    <DataTable
      dataSource={productsSource}
      getRecordId={(record) => record.id}
      searchable
      filters={[
        {
          name: 'status',
          kind: 'select',
          label: 'Status',
          options: [
            { value: 'draft', label: 'Draft' },
            { value: 'published', label: 'Published' },
          ],
        },
      ]}
      columns={[
        { name: 'name', label: 'Name', sortable: true, searchable: true },
        { name: 'price', label: 'Price', money: 'USD', sortable: true },
      ]}
      onDataSourceError={(error) => toast.error(error.message)}
    />
  );
}

// Restore state from the URL and refetch after mutations elsewhere:
//   <DataTable dataSource={productsSource} reloadKey={refreshCount}
//     initialQuery={{ page, perPage: 25, search, sortColumn: 'price',
//       sortDirection: 'desc', filters: { status: 'active' } }}
//     onDataSourceSuccess={(result, query) => syncUrl(query)}
//     onQueryChange={(query) => syncUrl(query)} ... />
// Filter serialization (tableQueryToSearchParams): multi-select
// filter[tags][]=x, date range filter[created][from]=..&[to]=..,
// nested objects bracketed recursively, query-builder rule trees
// as one JSON param. false/0 are kept; empty values are omitted.
//
// Any other transport: dataSource is just a function —
//   dataSource={async (query) => {
//     const page = await api.products.list({
//       q: query.search, page: query.page, perPage: query.perPage,
//       sort: query.sortColumn, filters: query.filters,
//     }, { signal: query.signal });
//     return { records: page.rows, total: page.total };
//   }}
// Headless alternative: const table = useTableQuery(productsSource);
// <DataTable {...table.tableProps} columns={columns} />`,
        },
        {
          title: 'api-table.tsx',
          code: `'use client';

import { useCallback, useEffect, useState } from 'react';
${imp(doc)}

export function ProductsPage() {
  const [records, setRecords] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Could not load products.');
      setRecords(await res.json());
      setError(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Load failed.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Optimistic inline edit: update the row now, roll back on failure.
  async function updateCell(record: Product, column: string, value: unknown) {
    const previous = records;
    setRecords((prev) =>
      prev.map((row) => (row.id === record.id ? { ...row, [column]: value } : row)),
    );
    const res = await fetch('/api/products/' + record.id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [column]: value }),
    });
    if (!res.ok) setRecords(previous);
  }

  if (error) return <p role="alert">{error}</p>;

  return (
    <DataTable
      records={records}
      getRecordId={(record) => record.id}
      isLoading={loading}
      columns={[
        { name: 'name', label: 'Name', sortable: true, searchable: true },
        { name: 'price', label: 'Price', money: 'USD', sortable: true },
        { name: 'is_visible', label: 'Visible', kind: 'toggle' },
      ]}
      onRecordUpdate={updateCell}
      pollIntervalMs={30000}
      onPoll={() => void load()}
    />
  );
}`,
        },
      ],
    },
    {
      id: 'filtering-search',
      title: 'Filtering, searching, sorting & pagination',
      intro: [
        'Declare filters as data (select, multi-select, ternary, trashed, query-builder, or a custom form) and mark columns searchable/sortable. Client-side, the table applies them to records for you. Server-side, prefer dataSource (previous section) and let the table own fetching and pagination. If the host must fetch itself, onQueryChange hands you the full query state: serialize it with tableQueryToSearchParams, pass the page back with serverSide + totalRecords so internal pagination stays correct, and keep isLoading on while fetching.',
      ],
      code: [
        {
          title: 'server-query.tsx',
          code: `'use client';

import { useRef, useState } from 'react';
import {
  DataTable,
  tableQueryToSearchParams,
  type TableQueryState,
} from 'filament-ui-react/components/tables';

export function ServerProductsTable() {
  const [records, setRecords] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  async function handleQueryChange(query: TableQueryState) {
    // Shared serializer: search/page/per_page/sort/direction/group,
    // filter[name] (arrays, ranges, query-builder JSON),
    // column_search[name].
    const params = tableQueryToSearchParams(query);

    // Ignore stale responses when the user types faster than the API.
    const id = ++requestId.current;
    setLoading(true);
    const res = await fetch('/api/products?' + params.toString());
    const body = await res.json();
    if (id === requestId.current) {
      setRecords(body.data);
      setTotal(body.total);
      setLoading(false);
    }
  }

  return (
    <DataTable
      records={records}
      // Host-fetched page: serverSide + totalRecords keep the
      // internal pagination driven by the server total.
      serverSide
      totalRecords={total}
      getRecordId={(record) => record.id}
      isLoading={loading}
      searchable
      filtersLayout="above-content-collapsible"
      filters={[
        {
          name: 'status',
          kind: 'select',
          label: 'Status',
          options: [
            { value: 'draft', label: 'Draft' },
            { value: 'published', label: 'Published' },
          ],
        },
        { name: 'is_visible', kind: 'ternary', label: 'Visible' },
      ]}
      columns={[
        { name: 'name', label: 'Name', sortable: true, searchable: true },
        { name: 'price', label: 'Price', money: 'USD', sortable: true },
      ]}
      onQueryChange={handleQueryChange}
    />
  );
}`,
        },
      ],
      bullets: [
        'Search input is debounced (searchDebounceMs, default 500); search/filter/sort/group/per-page changes reset to page 1.',
        'Whitelist sort/filter columns on the server; never pass raw column names into SQL.',
        'Persist the query in the URL and restore it with initialQuery if back/refresh should restore the table state.',
        'Return total from dataSource (or pass totalRecords with serverSide); without it the table cannot know how many pages exist.',
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

function actionSections(doc: ComponentDoc): IntegrationSection[] {
  const bulk = doc.slug.includes('bulk');
  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        `Actions are data, not components with hidden state: you build an ActionDef (label, icon, color, confirmation, modal form, lifecycle hooks) and ${doc.name} renders and runs it. The record${bulk ? 's and selectedIds' : ''} come from the host (usually a DataTable row${bulk ? ' selection' : ''}); after a successful run you update your own records state.`,
      ],
      code: [
        {
          title: 'action-def.tsx',
          code: `'use client';

${imp(doc)}
import type { ActionDef } from 'filament-ui-react/components/actions';

interface Product {
  id: number;
  name: string;
  is_visible: boolean;
}

const toggleVisibility: ActionDef<Product> = {
  name: 'toggle-visibility',
  label: (record) => (record?.is_visible ? 'Hide' : 'Show'),
  icon: (record) => (record?.is_visible ? 'o-eye-slash' : 'o-eye'),
  color: 'gray',
  onRun: async ({ record }) => {
    if (!record) return;
    await fetch('/api/products/' + record.id + '/toggle-visibility', {
      method: 'POST',
    });
  },
  successNotificationTitle: 'Visibility updated',
};

export function RowAction({ product }: { product: Product }) {
  return <${doc.name} def={toggleVisibility} record={product} />;
}`,
        },
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        'onRun is where the backend call lives: it may be async, and the button shows its processing state until the promise settles. Throw (or reject) to trigger the failure notification; return normally for success. Modal forms collect data first — fillForm seeds it from the record, validate returns field errors that keep the modal open, and onRun receives the submitted data.',
      ],
      code: [
        {
          title: 'api-action.tsx',
          code: `const adjustPrice: ActionDef<Product> = {
  name: 'adjust-price',
  label: 'Adjust price',
  icon: 'o-currency-dollar',
  color: 'warning',
  modal: { heading: 'Adjust price', submitLabel: 'Save' },
  // API record -> modal form
  fillForm: (record) => ({ price: record?.price ?? 0 }),
  form: ({ data, setData, errors }) => (
    <TextInput
      name="price"
      label="Price"
      type="number"
      value={String(data.price ?? '')}
      onChange={(price) => setData({ price })}
      error={errors.price}
    />
  ),
  validate: (data) =>
    Number(data.price) < 0 ? { price: 'Price cannot be negative.' } : null,
  // Modal form -> API
  onRun: async ({ record, data }) => {
    const res = await fetch('/api/products/' + record!.id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price: Number(data.price) }),
    });
    if (!res.ok) throw new Error('Could not update the price.');
  },
  successNotificationTitle: 'Price updated',
  failureNotificationTitle: 'Price update failed',
};`,
        },
        ...(bulk
          ? [
              {
                title: 'bulk-api.tsx',
                code: `const deleteSelected: ActionDef<Product> = {
  name: 'delete-selected',
  label: 'Delete selected',
  icon: 'o-trash',
  color: 'danger',
  requiresConfirmation: true,
  // selectedIds comes from the table selection; send ids, not rows.
  onRun: async ({ selectedIds }) => {
    const res = await fetch('/api/products/bulk-delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: selectedIds }),
    });
    if (!res.ok) throw new Error('Bulk delete failed.');
  },
  successNotificationTitle: 'Products deleted',
};`,
              },
            ]
          : []),
      ],
      bullets: [
        'Declarative version: request: { url: "/api/products/{id}/toggle-visibility", method: "POST", noBody: true } runs in the lifecycle (before → request → onRun → after); {id} fills from the record, modal data becomes the JSON body, bulk actions send { ids: selectedIds }. Keep onRun for local state updates after success.',
        'Optimistic: update records state in onRun before awaiting, roll back in a catch if the API fails.',
        'authorized / hidden / disabled can be functions of the record — but always re-check permissions on the server.',
        'Destructive actions: requiresConfirmation + color danger, and let the server soft-delete so restore stays possible.',
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Widgets                                                             */
/* ------------------------------------------------------------------ */

function widgetSections(doc: ComponentDoc): IntegrationSection[] {
  const chart = doc.slug.includes('chart');
  const stats = doc.slug === 'stats-overview-widget' || doc.slug === 'stat';
  const table = doc.slug === 'table-widget';
  const dataShape = chart
    ? 'ChartData ({ labels, datasets })'
    : stats
      ? 'StatDef[] (label, value, description, sparkline chart)'
      : table
        ? 'the same records + columns as DataTable'
        : 'plain props';
  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        `${doc.name} is presentational: the dashboard page owns the data state and passes ${dataShape} in. The widget adds layout state only — columnSpan/sort in the grid, lazy placeholder while isLoading, canView to hide it entirely, and pollingInterval + onPoll when it should refresh itself.`,
      ],
      code: [
        {
          title: 'widget-state.tsx',
          code: `'use client';

import { useState } from 'react';
${imp(doc)}

export function DashboardWidget() {
  const [data, setData] = useState(${chart ? "{ labels: [], datasets: [] }" : stats ? '[]' : 'null'});
  const [loading, setLoading] = useState(true);

  return (
    <${doc.name}
      ${chart ? 'data={data}' : stats ? 'stats={data}' : table ? 'records={data ?? []} columns={columns}' : 'data={data}'}
      isLoading={loading}
      columnSpan="full"
      pollingInterval={30000}
      onPoll={() => void refresh(setData, setLoading)}
    />
  );
}`,
        },
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        chart
          ? 'Fetch aggregated series from the API and map rows into labels + datasets; keep aggregation (grouping, sums) on the server and send only the points the chart draws. The filter select (filters + filterValue + onFilterChange) is the range switcher — refetch with the selected range.'
          : stats
            ? 'Fetch KPI aggregates and map each one to a StatDef; the sparkline chart array is just the recent series for that metric. Format money/percent on the server or with Intl on the client, consistently.'
            : 'Fetch on mount, store the response in state, pass it down. Refresh with pollingInterval + onPoll for near-live dashboards, or refetch after a mutation elsewhere on the page.',
      ],
      code: [
        {
          title: 'api-widget.tsx',
          code: chart
            ? `'use client';

import { useEffect, useState } from 'react';
${imp(doc)}
import type { ChartData } from 'filament-ui-react/components/widgets';

export function RevenueWidget() {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState<ChartData>({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch('/api/stats/revenue?range=' + range)
      .then((res) => res.json())
      .then((rows: { day: string; total: number }[]) => {
        if (cancelled) return;
        setData({
          labels: rows.map((row) => row.day),
          datasets: [{ label: 'Revenue', data: rows.map((row) => row.total) }],
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [range]);

  return (
    <${doc.name}
      heading="Revenue"
      data={data}
      isLoading={loading}
      filters={[
        { value: '7d', label: 'Last 7 days' },
        { value: '30d', label: 'Last 30 days' },
        { value: '12m', label: 'Last 12 months' },
      ]}
      filterValue={range}
      onFilterChange={setRange}
    />
  );
}`
            : `'use client';

import { useCallback, useEffect, useState } from 'react';
${imp(doc)}

export function DashboardWidget() {
  const [data, setData] = useState(${stats ? '[]' : 'null'});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/stats/overview');
      if (!res.ok) throw new Error('Could not load stats.');
      const body = await res.json();
      setData(${
        stats
          ? `[
        {
          label: 'Orders',
          value: body.orders.total,
          description: body.orders.change_label,
          descriptionIcon: 'o-arrow-trending-up',
          color: 'success',
          chart: body.orders.series,
        },
        { label: 'Revenue', value: body.revenue.formatted, chart: body.revenue.series },
      ]`
          : 'body'
      });
      setError(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Load failed.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <p role="alert">{error}</p>;

  return (
    <${doc.name}
      ${stats ? 'stats={data}' : table ? 'records={data ?? []} columns={columns}' : 'data={data}'}
      isLoading={loading}
      pollingInterval={30000}
      onPoll={() => void load()}
    />
  );
}`,
        },
      ],
      bullets: [
        'Cache dashboard aggregates server-side; polling every widget against raw tables gets expensive fast.',
        'Keep the previous data visible during poll refreshes (only the first load shows the placeholder).',
      ],
    },
    ...(chart || table
      ? [
          {
            id: 'filtering-search',
            title: 'Filtering',
            intro: [
              chart
                ? 'The built-in filter select is controlled: filters lists the ranges, filterValue holds the selection, onFilterChange refetches. For richer filters (date range, segment), keep them in page state above the widget grid and pass the same parameters to every widget fetch.'
                : 'TableWidget accepts the full DataTable props, including filters, searchable and onQueryChange — see the DataTable page for the server-side query pattern.',
            ],
            code: [
              {
                title: 'widget-filter.tsx',
                code: chart
                  ? `const [range, setRange] = useState('30d');
const [segment, setSegment] = useState('all');

// Both values go into every widget request on the page:
useEffect(() => {
  const params = new URLSearchParams({ range, segment });
  fetch('/api/stats/revenue?' + params.toString())
    .then((res) => res.json())
    .then(setData);
}, [range, segment]);`
                  : `<TableWidget
  records={records}
  columns={columns}
  searchable
  filters={[
    {
      name: 'status',
      kind: 'select',
      label: 'Status',
      options: [
        { value: 'draft', label: 'Draft' },
        { value: 'published', label: 'Published' },
      ],
    },
  ]}
  onQueryChange={handleQueryChange}
/>`,
              },
            ],
          } satisfies IntegrationSection,
        ]
      : []),
  ];
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

function notificationSections(doc: ComponentDoc): IntegrationSection[] {
  const database = doc.slug.includes('database');
  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        database
          ? 'Database notifications are server state rendered client-side: your API returns records ({ id, data: { title, body, status, actions }, readAt, createdAt }), the bell shows the unread count, and marking read is an API call that updates local state. Poll on an interval (Filament default 30s) or push over websockets/SSE and prepend.'
          : 'Toast state lives in NotificationProvider at the app root; any component below it calls useNotifications().toast(...) and the viewport renders the queue with auto-dismiss (6s default, persistent: true to keep). Mount the provider once, next to your layout.',
      ],
      code: [
        {
          title: database ? 'database-notifications.tsx' : 'toast-state.tsx',
          code: database
            ? `'use client';

import { useCallback, useEffect, useState } from 'react';
${imp(doc)}
import type { DatabaseNotificationRecord } from 'filament-ui-react/components/notifications';

export function NotificationsBell() {
  const [records, setRecords] = useState<DatabaseNotificationRecord[]>([]);

  const load = useCallback(async () => {
    const res = await fetch('/api/notifications');
    if (res.ok) setRecords(await res.json());
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 30000);
    return () => clearInterval(timer);
  }, [load]);

  async function markRead(id: string) {
    // Optimistic: clear the badge now, persist in the background.
    setRecords((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, readAt: new Date().toISOString() } : row,
      ),
    );
    await fetch('/api/notifications/' + id + '/read', { method: 'POST' });
  }

  return <${doc.name} items={records} onMarkAsRead={markRead} />;
}`
            : `'use client';

// app/layout.tsx — mount once at the root.
import { NotificationProvider } from 'filament-ui-react/components/notifications';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NotificationProvider>{children}</NotificationProvider>
      </body>
    </html>
  );
}

// Anywhere below the provider:
import { useNotifications } from 'filament-ui-react/components/notifications';

export function SaveButton() {
  const { toast } = useNotifications();
  return (
    <button
      onClick={() =>
        toast({ title: 'Saved', body: 'Your changes are live.', status: 'success' })
      }
    >
      Save
    </button>
  );
}`,
        },
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        database
          ? 'The backend creates notifications (order placed, job finished) and stores them per user; the frontend only reads, marks read, and deep-links through notification actions. Scope every query to the authenticated user on the server.'
          : 'The standard flow: run the API call, toast success with the server message, toast danger on failure — and for events the user must not miss (exports ready, mentions), have the backend also store a database notification.',
      ],
      code: [
        {
          title: 'api-toast.tsx',
          code: `async function saveProduct(id: string, payload: unknown) {
  const res = await fetch('/api/products/' + id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.ok) {
    toast({ title: 'Product saved', status: 'success' });
  } else {
    const body = await res.json().catch(() => null);
    toast({
      title: 'Save failed',
      body: body?.message ?? 'Please try again.',
      status: 'danger',
      persistent: true,
    });
  }
}`,
        },
      ],
      bullets: [
        'Action buttons inside a notification take href (deep link) or onClick; keep them to one primary action.',
        'Do not toast on every keystroke-level autosave; toast on explicit saves and background job completion.',
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

function navigationSections(doc: ComponentDoc): IntegrationSection[] {
  const search = doc.slug === 'global-search';
  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        search
          ? 'GlobalSearch owns its open/query state and the Cmd+K binding; you supply results. Pass static groups for client-side filtering, or onSearch for a debounced (300ms default) async lookup: it receives (query, signal), drives the loading state, stale queries abort, and a rejection shows an error (onSearchError observes it). It is called with an empty query on open, so it can return suggestions. In the app shell, wire the same handler through ShellChromeData (chrome.onSearch); chrome.searchGroups is the static fallback. onSelect navigates to the chosen record.'
          : `${doc.name} renders navigation data you build: items/groups with labels, icons, hrefs and badges, plus currentUrl so the active item highlights. Collapsed/mobile-open state is controlled by the layout (collapsed + onCollapsedChange), and badge counts come from your API. This is the navigation category pattern.`,
      ],
      code: [
        {
          title: search ? 'global-search.tsx' : 'navigation-state.tsx',
          code: search
            ? `'use client';

import { useRouter } from 'next/navigation';
${imp(doc)}

export function AppSearch() {
  const router = useRouter();

  return (
    <GlobalSearch
      placeholder="Search products, orders, customers…"
      onSearch={async (query, signal) => {
        const res = await fetch(
          '/api/search?q=' + encodeURIComponent(query),
          { signal },
        );
        const body = await res.json();
        // Map API rows into grouped results.
        return body.groups.map((group: any) => ({
          label: group.label,
          results: group.results.map((row: any) => ({
            id: row.id,
            title: row.title,
            details: { SKU: row.subtitle },
            href: row.url,
          })),
        }));
      }}
      onSelect={(result) => result.href && router.push(result.href)}
    />
  );
}`
            : `'use client';

import { usePathname } from 'next/navigation';
${imp(doc)}

export function AppNavigation({ badges }: { badges: Record<string, number> }) {
  const pathname = usePathname();

  return (
    <${doc.name}
      currentUrl={pathname}
      items={[
        { label: 'Dashboard', icon: 'o-home', href: '/admin' },
        {
          label: 'Products',
          icon: 'o-shopping-bag',
          href: '/admin/products',
          badge: badges.products,
          group: 'Shop',
        },
        {
          label: 'Orders',
          icon: 'o-shopping-cart',
          href: '/admin/orders',
          badge: badges.orders,
          group: 'Shop',
        },
      ]}
    />
  );
}`,
        },
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        search
          ? 'The search endpoint should query each resource with a LIMIT per group, return only records the user may see, and rank exact/prefix matches first. Debounce is built in (debounceMs, default 300); pass the supplied AbortSignal to fetch so stale queries cancel. Results from superseded calls are ignored even if the handler ignores the signal.'
          : 'Fetch badge counts (pending orders, unread notifications) from one lightweight endpoint and refresh them on navigation or a slow poll. Build the item list from the user permissions returned by your session endpoint so unauthorized sections never render — and still enforce authorization on the server.',
      ],
      code: [
        {
          title: search ? 'search-endpoint.ts' : 'nav-badges.tsx',
          code: search
            ? `// GET /api/search?q=shoes  ->
// {
//   "groups": [
//     { "label": "Products", "results": [
//       { "id": 1, "title": "Running shoes", "subtitle": "SKU-001", "url": "/admin/products/1" }
//     ]},
//     { "label": "Orders", "results": [ /* … */ ] }
//   ]
// }
// Server: one indexed query per resource, LIMIT 5 per group,
// scoped to the authenticated user/tenant.`
            : `'use client';

import { useEffect, useState } from 'react';

export function useNavBadges() {
  const [badges, setBadges] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetch('/api/nav-badges')
        .then((res) => res.json())
        .then((body) => {
          if (!cancelled) setBadges(body);
        })
        .catch(() => undefined);
    void load();
    const timer = setInterval(load, 60000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return badges;
}`,
        },
      ],
    },
    ...(search
      ? [
          {
            id: 'filtering-search',
            title: 'Filtering & searching',
            intro: [
              'Typing filters through onSearch (async, debounced, loading + error states) or the static groups (client-side by title/details/group) when no handler is supplied. The shell mirrors the choice: chrome.onSearch for async, chrome.searchGroups as static fallback, chrome.searchDebounceMs to tune it, chrome.onSearchSelect to own navigation. Keyboard: Cmd/Ctrl+K opens, arrows move, Enter selects, Esc closes.',
            ],
            code: [
              {
                title: 'static-groups.tsx',
                code: `<GlobalSearch
  groups={[
    {
      label: 'Pages',
      results: [
        { id: 'products', title: 'Products', href: '/admin/products' },
        { id: 'orders', title: 'Orders', href: '/admin/orders' },
      ],
    },
  ]}
  onSelect={(result) => result.href && router.push(result.href)}
/>`,
              },
              {
                title: 'shell-chrome.tsx',
                code: `// Async search in the app shell (static searchGroups is the
// fallback when onSearch is omitted):
const chrome: ShellChromeData = {
  user,
  onSearch: async (query, signal) => {
    const res = await fetch('/api/search?q=' + encodeURIComponent(query), {
      signal,
    });
    const body = await res.json();
    return body.groups; // [{ label, results: [{ id, title, href }] }]
  },
  searchDebounceMs: 250,
  // Optional: own navigation instead of the default href routing.
  onSearchSelect: (result) => result.href && router.push(result.href),
};

<AppShell panel={panel} pathname={pathname} onNavigate={navigate}
  chrome={chrome}>
  {children}
</AppShell>`,
              },
            ],
          } satisfies IntegrationSection,
        ]
      : []),
  ];
}

/* ------------------------------------------------------------------ */
/* Infolists                                                           */
/* ------------------------------------------------------------------ */

function infolistSections(doc: ComponentDoc): IntegrationSection[] {
  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        doc.slug === 'infolist'
          ? 'Infolist is a read-only layout: it arranges entries in a grid and optionally carries the record for composition. Entries receive plain values — there is no form state, nothing dehydrates or submits.'
          : `${doc.name} is a read-only entry: pass value (plus label/name) and it formats and displays it, with a placeholder for null/empty. No state lives in the entry; the page owns the record. This is the infolists category pattern.`,
      ],
      code: [
        {
          title: 'entry-state.tsx',
          code: `'use client';

${imp(doc)}
import { Infolist, TextEntry } from 'filament-ui-react/components/infolists';

export function RecordSummary({ record }: { record: Product }) {
  return (
    <Infolist record={record} columns={2}>
      <TextEntry name="name" label="Name" value={record.name} />
      <${doc.name} name="${doc.slug.replace(/-/g, '_')}" label="${doc.name}" value={record.${doc.slug.replace(/-/g, '_')}} />
    </Infolist>
  );
}`,
        },
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        'Fetch the record once on the view page and pass fields straight into entries. Format money/dates with Intl (or pre-format on the server) and let placeholder cover missing values instead of conditional rendering everywhere.',
      ],
      code: [
        {
          title: 'api-infolist.tsx',
          code: `'use client';

import { useEffect, useState } from 'react';
import { Infolist, TextEntry } from 'filament-ui-react/components/infolists';

export function ViewProduct({ id }: { id: string }) {
  const [record, setRecord] = useState<Product | null>(null);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    fetch('/api/products/' + id)
      .then(async (res) => {
        if (!res.ok) throw new Error('Product not found.');
        setRecord(await res.json());
      })
      .catch((err: Error) => setError(err.message));
  }, [id]);

  if (error) return <p role="alert">{error}</p>;
  if (!record) return <p>Loading…</p>;

  return (
    <Infolist record={record} columns={2}>
      <TextEntry name="name" label="Name" value={record.name} />
      <TextEntry
        name="price"
        label="Price"
        value={record.price}
        format={(value) =>
          new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
          }).format(Number(value))
        }
      />
      <TextEntry name="sku" label="SKU" value={record.sku} placeholder="—" />
    </Infolist>
  );
}`,
        },
      ],
      bullets: [
        'Related data (brand, category) should arrive embedded in the record response, not as extra per-entry fetches.',
        'After an edit action saves, refetch the record or merge the PATCH response into state so entries stay truthful.',
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Panels                                                              */
/* ------------------------------------------------------------------ */

function panelSections(doc: ComponentDoc): IntegrationSection[] {
  const auth = /login|register|password|mfa|verification|profile/.test(doc.slug);
  const list = /list|manage|relation/.test(doc.slug);
  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        auth
          ? `${doc.name} owns its field state and submitting flag; you supply initialValues and an onSubmit handler, and feed server errors back through error/errors. Return { requiresMfa: true } from login onSubmit to enter the MFA step.`
          : `${doc.name} is a page template: it composes the shell, header, breadcrumbs and actions, while your page owns data state and passes it down (table props for lists, schema state for record forms, widgets for dashboards). This is the panels category pattern.`,
      ],
      code: [
        {
          title: auth ? 'auth-state.tsx' : 'page-state.tsx',
          code: auth
            ? `'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
${imp(doc)}

export function LoginRoute() {
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();

  return (
    <${doc.name}
      error={error}
      onSubmit={async (values) => {
        setError(undefined);
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        if (res.ok) {
          router.push('/admin');
          router.refresh();
        } else {
          const body = await res.json().catch(() => null);
          setError(body?.message ?? 'These credentials do not match our records.');
        }
      }}
    />
  );
}`
            : `'use client';

import { useEffect, useState } from 'react';
${imp(doc)}

export function ProductsPage() {
  const [records, setRecords] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then(setRecords)
      .finally(() => setLoading(false));
  }, []);

  return (
    <${doc.name}
      heading="Products"
      ${list ? `table={{
        records,
        isLoading: loading,
        getRecordId: (record) => record.id,
        columns: [
          { name: 'name', label: 'Name', sortable: true, searchable: true },
          { name: 'price', label: 'Price', money: 'USD' },
        ],
      }}` : '/* schema / widgets / children composed here */'}
    />
  );
}`,
        },
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        auth
          ? 'Credentials go to your auth endpoint over HTTPS; the server sets an HttpOnly session cookie (never store tokens in localStorage). Rate-limit login attempts server-side and surface rateLimited when throttled.'
          : 'The page fetches, the template renders: list pages pass records into the table, create/edit pages load the record into schema state and PATCH/POST it back, view pages feed infolist entries. Guard the route server-side (middleware/session check) so unauthenticated users never receive panel HTML with data.',
      ],
      code: [
        {
          title: 'backend-contract.ts',
          code: auth
            ? `// POST /api/auth/login  { email, password, remember }
//   200 -> Set-Cookie: session=…; HttpOnly; SameSite=Lax
//   401 -> { "message": "These credentials do not match our records." }
//   429 -> show the rateLimited callout and disable submit briefly.
// POST /api/auth/logout -> clears the cookie.
// GET  /api/auth/session -> { "user": { id, name, email } | null }`
            : `// Resource endpoints the panel pages expect (adapt names to your API):
// GET    /api/products?search=&filter[status]=&sort=&page=&per_page=
// POST   /api/products            { …form state }        -> 201 record
// GET    /api/products/:id                               -> record
// PATCH  /api/products/:id        { …form state }        -> record | 422 { errors }
// DELETE /api/products/:id                               -> 204
// POST   /api/products/bulk-delete { ids: [...] }        -> 204`,
        },
      ],
      bullets: [
        'After create/update/delete, refetch the list or merge the returned record into state; do not trust stale rows.',
        'Tenant panels: include the tenant id in every request path/header and scope queries server-side.',
      ],
    },
    ...(list
      ? [
          {
            id: 'filtering-search',
            title: 'Filtering & searching',
            intro: [
              'List pages inherit DataTable filtering: declare filters/searchable columns in the table props and use onQueryChange for server-side search, filters, sort and pagination — see the DataTable page for the full query-serialization example. Tabs (getTabs) are just preset filters: onTabChange refetches with the tab constraint.',
            ],
            code: [
              {
                title: 'list-tabs.tsx',
                code: `const [activeTab, setActiveTab] = useState('all');

<ListRecordsPage
  heading="Orders"
  tabs={[
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending', badge: counts.pending },
    { id: 'shipped', label: 'Shipped', badge: counts.shipped },
  ]}
  activeTabId={activeTab}
  onTabChange={(tabId) => {
    setActiveTab(tabId);
    void load({ status: tabId === 'all' ? undefined : tabId });
  }}
  table={{ records, columns, searchable: true, onQueryChange: handleQueryChange }}
/>`,
              },
            ],
          } satisfies IntegrationSection,
        ]
      : []),
  ];
}

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

const STATEFUL_PRIMITIVES: Record<string, { state: string; usage: string }> = {
  modal: {
    state: 'const [open, setOpen] = useState(false);',
    usage: '<Modal open={open} onClose={() => setOpen(false)} heading="Delete product?">\n        This cannot be undone.\n      </Modal>',
  },
  dropdown: {
    state: 'const [open, setOpen] = useState(false);',
    usage: '<Dropdown trigger={<Button>Actions</Button>}>\n        <DropdownList>\n          <DropdownListItem onClick={edit}>Edit</DropdownListItem>\n        </DropdownList>\n      </Dropdown>',
  },
  tabs: {
    state: "const [active, setActive] = useState('details');",
    usage: '<Tabs label="Record tabs">\n        <TabsItem active={active === \'details\'} onClick={() => setActive(\'details\')}>\n          Details\n        </TabsItem>\n      </Tabs>',
  },
  pagination: {
    state: 'const [page, setPage] = useState(1);',
    usage: '<Pagination page={page} pageCount={12} onPageChange={setPage} />',
  },
  toggle: {
    state: 'const [checked, setChecked] = useState(false);',
    usage: '<Toggle checked={checked} onChange={setChecked} label="Visible" />',
  },
  'input-checkbox': {
    state: 'const [checked, setChecked] = useState(false);',
    usage: '<InputCheckbox checked={checked} onChange={(event) => setChecked(event.target.checked)} />',
  },
};

function primitiveSections(doc: ComponentDoc, meta: ComponentMeta | undefined): IntegrationSection[] {
  const stateful = STATEFUL_PRIMITIVES[doc.slug];
  const asyncButton = doc.slug === 'button' || doc.slug === 'icon-button';
  return [
    {
      id: 'state-management',
      title: 'State management',
      intro: [
        stateful
          ? `${doc.name} is controlled: the parent owns the state and passes it down with a change callback. Keep that state next to the data it affects (page or form state), not inside the primitive.`
          : `${doc.name} is presentational: it renders props and holds no data state. Derive its props from your page/record state so it always reflects the latest API response. This is the primitives category pattern.`,
      ],
      code: [
        {
          title: 'primitive-state.tsx',
          code: stateful
            ? `'use client';

import { useState } from 'react';
${imp(doc)}

export function Example() {
  ${stateful.state}

  return ${stateful.usage};
}`
            : `'use client';

${imp(doc)}

export function Example({ record }: { record: Product }) {
  // Props derive from record state; re-render follows the data.
  return <${doc.name}${has(meta, 'children') ? '>{\n      record.name\n    }</' + doc.name + '>' : ' />'};
}`,
        },
      ],
    },
    {
      id: 'with-api-data',
      title: 'With API data & backend integration',
      intro: [
        asyncButton
          ? 'For async actions, disable the button while the request runs (processing state) and re-enable on settle; pair with a toast for the result. Never fire the same mutation twice from double-clicks.'
          : `Feed ${doc.name} from fetched data: render a loading placeholder (LoadingPlaceholder / skeleton) while the request runs, the component with real props on success, and an EmptyState/Callout on error or empty results.`,
      ],
      code: [
        {
          title: 'api-primitive.tsx',
          code: asyncButton
            ? `'use client';

import { useState } from 'react';
${imp(doc)}
import { useNotifications } from 'filament-ui-react/components/notifications';

export function SaveButton({ id, payload }: { id: string; payload: unknown }) {
  const [saving, setSaving] = useState(false);
  const { toast } = useNotifications();

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch('/api/products/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Save failed.');
      toast({ title: 'Saved', status: 'success' });
    } catch {
      toast({ title: 'Save failed', status: 'danger' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <${doc.name} onClick={() => void save()} disabled={saving}>
      {saving ? 'Saving…' : 'Save'}
    </${doc.name}>
  );
}`
            : `'use client';

import { useEffect, useState } from 'react';
${imp(doc)}
import { EmptyState, LoadingPlaceholder } from 'filament-ui-react/components/primitives';

export function Example() {
  const [record, setRecord] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    fetch('/api/products/1')
      .then(async (res) => {
        if (!res.ok) throw new Error('Could not load the product.');
        setRecord(await res.json());
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingPlaceholder />;
  if (error || !record) {
    return <EmptyState heading="Nothing to show" description={error} />;
  }
  return <${doc.name} />;
}`,
        },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

export function integrationSections(
  doc: ComponentDoc,
  meta: ComponentMeta | undefined,
): IntegrationSection[] {
  switch (doc.category) {
    case 'forms':
      return formSections(doc, meta);
    case 'schemas':
      return schemaSections(doc);
    case 'tables':
      return tableSections(doc);
    case 'actions':
      return actionSections(doc);
    case 'widgets':
      return widgetSections(doc);
    case 'notifications':
      return notificationSections(doc);
    case 'navigation':
      return navigationSections(doc);
    case 'infolists':
      return infolistSections(doc);
    case 'panels':
      return panelSections(doc);
    default:
      return primitiveSections(doc, meta);
  }
}
