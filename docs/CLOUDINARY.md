# Cloudinary signed uploads for FileUpload

`filament-ui-react` ships a Cloudinary adapter for `FileUpload` /
`useUpload`. The browser uploads file bytes **directly to
Cloudinary**; your backend only issues a short-lived signature
that authorizes one upload. The Cloudinary API secret stays on
the server and is never sent to, or needed by, the browser.

```
Browser (FileUpload + adapter)          Your backend            Cloudinary
──────────────────────────────          ────────────            ──────────
POST /api/uploads/cloudinary/sign  ──►  auth + tenant scope
  { fileName, size, mimeType,           + validate + sign
    fieldName, resourceType,            (secret from env)
    uploadId, folder?, tags? }     ◄──  { cloudName, apiKey,
                                          timestamp, signature,
                                          resourceType, params }
POST api.cloudinary.com/v1_1/<cloud>/<resource>/upload
  multipart: file, api_key, signature, …params verbatim  ──►  asset stored
                                                          ◄──  { public_id,
                                                                 secure_url, … }
item.path = public_id   (persist this)
item.url  = secure_url  (preview / download)
```

## Package usage

```tsx
'use client';

import {
  FileUpload,
  createCloudinaryUploadAdapter,
  type UploadedFileItem,
} from 'filament-ui-react/components/forms';

const cloudinary = createCloudinaryUploadAdapter({
  signUrl: '/api/uploads/cloudinary/sign', // your backend
  folder: 'products', // requested subfolder; the server scopes
                      // it under the caller's tenant
  tags: ['products'],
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
    />
  );
}
```

Options (`CloudinaryUploadOptions`):

| Option | Default | Meaning |
| --- | --- | --- |
| `signUrl` | `/api/uploads/cloudinary/sign` | Your signing endpoint |
| `sign` | — | Custom signer function instead of `signUrl` |
| `headers` / `credentials` | — | Auth for the signing request (`credentials: 'include'` for a cross-origin API) |
| `resourceType` | `auto` | `image` / `video` / `raw`, or inferred from the mime type (audio counts as `video` on Cloudinary) |
| `folder` / `tags` / `type` | — / — / `upload` | Requested subfolder, tags, delivery type — the server validates and scopes them |
| `chunked` | `auto` | Chunk large files (see below); `true` / `false` to force |
| `chunkSize` | `20_000_000` | Bytes per chunk; must be > 5,000,000 and ≤ 100,000,000 |
| `chunkThresholdBytes` | `chunkSize` | `auto` chunks above this size |
| `maxChunkRetries` | `3` | Per-chunk retries on network / 5xx / 429, with backoff |
| `fetch` / `transport` | XHR | Inject fetch (tests) or force the transport; XHR gives real progress |
| `apiBaseUrl` | `https://api.cloudinary.com/v1_1` | Regional endpoint or test double |

The adapter refuses a signing response that contains an API
secret, and refuses an `uploadUrl` outside Cloudinary, so a
misconfigured signer cannot leak the secret or redirect file
bytes elsewhere.

### Large files: chunked + resumable

Files above the threshold upload with Cloudinary's chunked
protocol: sequential chunks sharing one `X-Unique-Upload-Id`,
each carrying `Content-Range: bytes <start>-<end>/<total>`.
Every chunk except the last is larger than 5 MB (Cloudinary's
rule), intermediate responses are `{ done: false }`, and the
final chunk returns the asset. Failed chunks retry with the
same range and upload id; a `401` (signatures are valid for one
hour) triggers one re-sign with the same upload id, so a
deterministic signer re-issues the same `public_id` and the
retry stays idempotent.

For pause / resume / cancel / retry controls and a session that
survives a page reload, use the resumable adapter — it plugs
the same transport into FileUpload's resumable controller:

```tsx
import {
  FileUpload,
  createCloudinaryResumableAdapter,
} from 'filament-ui-react/components/forms';

<FileUpload
  name="video"
  accept={['video/*']}
  upload={createCloudinaryResumableAdapter({
    signUrl: '/api/uploads/cloudinary/sign',
  })}
/>
```

Honest limits of the Cloudinary protocol: there is **no status
or abort endpoint** for a partial chunked upload. Resume trusts
the persisted offset (re-select the same file after a reload;
the session id is the `X-Unique-Upload-Id`, so chunks keep
addressing the same partial upload), and cancel drops the local
session only. If every chunk landed but the final response was
lost, Cloudinary cannot report the asset back — remove the file
and upload it again. Deleting stored assets is likewise a
backend job (signed `destroy` or the Admin API): wire it through
`onDelete`; without it, removing an item only removes it
locally.

Delivery types: `type: 'upload'` (default) assets are publicly
deliverable at their `secure_url`. `private` / `authenticated`
assets need signed delivery URLs from your backend before
previews will load.

## Signing endpoint contract

Your backend endpoint receives:

```json
POST /api/uploads/cloudinary/sign
{
  "fileName": "photo.png",
  "size": 123456,
  "mimeType": "image/png",
  "fieldName": "image",
  "resourceType": "image",
  "uploadId": "11111111-2222-3333-4444-555555555555",
  "folder": "products",
  "tags": ["products"],
  "type": "upload"
}
```

and returns the signed parameters (a flat response with the
signed fields at the top level is also accepted):

```json
{
  "cloudName": "your-cloud",
  "apiKey": "123456789012345",
  "timestamp": 1700000000,
  "signature": "<sha-256 hex>",
  "resourceType": "image",
  "uploadUrl": "https://api.cloudinary.com/v1_1/your-cloud/image/upload",
  "expiresAt": "2023-11-14T23:13:20Z",
  "params": {
    "allowed_formats": "avif,bmp,gif,jpeg,jpg,png,tiff,webp",
    "asset_folder": "your-app/<tenant>/products",
    "use_asset_folder_as_public_id_prefix": "true",
    "invalidate": "true",
    "overwrite": "true",
    "public_id": "upload_0123456789abcdef0123456789abcdef",
    "tags": "your-app,products",
    "timestamp": "1700000000",
    "type": "upload",
    "unique_filename": "false",
    "use_filename": "false"
  }
}
```

Signature scheme (Cloudinary's documented one): sort the
`params` by name, join `name=value` pairs with `&` (escaping
`&` inside values as `%26`), append the API secret with no
separator, hash with SHA-256 (SHA-1 is also accepted), hex
encode. `file`, `api_key`, `cloud_name` and `resource_type`
are never part of the signed string. The client submits
`params` verbatim plus `file`, `api_key` and `signature` —
adding or dropping a field invalidates the signature.

Server checklist:

- **Authenticate** the signing request and scope by tenant:
  derive the `asset_folder` (`<base>/<tenant>[/<subfolder>]`;
  new Cloudinary environments use dynamic folder mode, where
  the legacy `folder` parameter is deprecated — sign
  `asset_folder` plus `use_asset_folder_as_public_id_prefix`
  instead) and
  `public_id` (e.g. a hash of tenant + user + `uploadId`) on
  the server, never from client input. Deterministic derivation
  makes re-signs (retry, resume) return the same asset identity.
- **Validate** the declaration: size cap, mime/extension
  allowlist per resource type, field name, upload id shape,
  subfolder segments (no traversal), tag count/shape, delivery
  type. Reject unknown JSON fields so clients cannot inject
  extra signed parameters (presets, transformations, …).
- Sign **`allowed_formats`** so Cloudinary enforces the format
  allowlist on the actual file, not just the declaration.
- **Rate-limit** signature issuance per user; a signature is a
  one-hour bearer capability for that one asset.
- Read credentials **only from environment variables** (below),
  trimming whitespace from every value — a trailing newline
  from a dashboard paste breaks every signature with
  `Invalid Signature` and no other hint. Never return, log,
  or default the secret. If unconfigured, answer `503` so
  the client can fall back.

A complete reference implementation ships in the demo repo:
`internal/api/cloudinary.go` (`POST /api/uploads/cloudinary/sign`,
session-authenticated and tenant-scoped like every demo
endpoint, with tests using fake env values).

## Vercel environment setup

Set these on the **server** project that runs your signing
endpoint (for the demo, the `filament-ui-react-demo` Vercel
project). They are server-only: **never** prefix them with
`NEXT_PUBLIC_`, which would inline them into the browser
bundle.

| Variable | Required | Value |
| --- | --- | --- |
| `CLOUDINARY_CLOUD_NAME` | yes | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | yes | API key (safe to return to the browser; still keep it server-configured) |
| `CLOUDINARY_API_SECRET` | yes | API secret — server only, never in code, chat, or the client |
| `CLOUDINARY_UPLOAD_FOLDER` | no | Base folder (demo default `filament-ui-react-demo`) |
| `CLOUDINARY_UPLOAD_PRESET` | no | A **signed** upload preset to include in every signature |
| `CLOUDINARY_UPLOAD_MAX_BYTES` | no | Size-cap override (demo defaults: 100 MiB images, 512 MiB video/raw) |

Dashboard: Vercel project → **Settings → Environment
Variables** → add each variable, select the environments that
need it (Production, and Preview if preview deploys should
upload), save, then **redeploy** — environment changes do not
apply to already-running deployments.

CLI equivalent (run it yourself; paste values only into the
CLI prompt, never into chat or a committed file):

```bash
vercel env add CLOUDINARY_CLOUD_NAME production
vercel env add CLOUDINARY_API_KEY production
vercel env add CLOUDINARY_API_SECRET production
# optional:
vercel env add CLOUDINARY_UPLOAD_FOLDER production
vercel env add CLOUDINARY_UPLOAD_PRESET production
vercel env add CLOUDINARY_UPLOAD_MAX_BYTES production
vercel --prod   # redeploy so the new env takes effect
```

For local development, put the same names in `.env.local`
(git-ignored) — see `.env.example` for the names with empty
values. Verify after deploying: an unauthenticated
`POST /api/uploads/cloudinary/sign` answers `401`, a signed-in
request with the env unset answers `503`, and with the env set
it returns a signature (no secret anywhere in the response).
Rotate the API secret in the Cloudinary console if it is ever
exposed, then update the Vercel variable and redeploy.
