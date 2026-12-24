# Changelog

## 0.1.10

- Re-release of the FileUpload preview sizing fix: the 0.1.9 tarball published to npm predated it (the local tarball was regenerated under the same version after publishing), so consumers still got the old full-width 256px cover preview. This version ships the FilePond sizing described under 0.1.9 — verify `dist/components/forms.css` contains `--fi-file-upload-item-preview-height`.

## 0.1.9

- FileUpload image preview: compact/integrated panels now use FilePond's own preview sizing — panel height follows the image aspect, capped by the natural height and 256px (an 80x80 stored thumb gets an 80px panel), and the image is contained and centered at natural size on the #222 preview background instead of stretched/cover-cropped across the full panel width into an oversized blurred banner. The plugin canvas is no longer forced to 100%x100% either.
- Docs site: production security headers on every route — Content-Security-Policy (same-origin scripts/styles/fonts/fetches, badge/screenshot image hosts only), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, restrictive `Permissions-Policy`, HSTS, COOP/CORP, and no `X-Powered-By` header. The existing `/docs` cache header is unchanged.
- Panels CSS: removed a demo-specific auth wordmark rule (fixed 7.5rem gradient box) that clipped consumer brand logos on simple-layout auth pages; the logo slot now sizes to its content.
- README/docs: describe the live demo accurately as Prisma Postgres-ready — the public instance currently runs on seeded in-memory data until its `DATABASE_URL` is configured.

## 0.1.8

- FileUpload image preview: compact-layout items now render at FilePond's image-preview height (256px default, or `imagePreviewHeight`) with the real image covering the panel, instead of a 56px full-width strip with a blurred, cover-cropped preview. The plugin's downscaled canvas no longer paints over the sharp preview image, and the file name/size overlay gets an idle gradient + text shadow so it stays readable over light images.
- Includes the unpublished 0.1.7 DataTable row-click fix below.

## 0.1.7

- DataTable row click: copyable cells copy AND still activate the record (they no longer swallow navigation), and ctrl/cmd/shift-click opens `recordUrl` in a new tab even when plain clicks are handled via `onRecordClick` (SPA router).

## 0.1.6

- FileUpload stored preview: items persisted as an https URL in `path` (direct-to-cloud secure_url) are normalized to `url` with a name fallback, and image fields preview stored items that come back without a mime type instead of a generic file row. Cloudinary adapter docs now warn to persist the secure_url (or resolve the public_id server-side), never the bare public_id alone.
- Includes the 0.1.5 README fix (absolute URLs + README metadata in the publish tarball).

## 0.1.5

- README: absolute screenshot/license/changelog URLs so images render on npm; publish tarball carries README metadata for the npm page.

## 0.1.4

- DataTable: `recordActionsGrouped` prop (boolean or trigger options) wraps flat record actions in one ellipsis ActionGroup dropdown; ManageRecordsPage/RelationManager defaults land inside the group, and a pre-grouped single ActionGroup is never re-wrapped.
- Export: dependency-free XLSX writer (`createXlsx` / `createXlsxBlob` / `XLSX_MIME_TYPE` from the actions entry) so ExportAction's `xlsx` format can produce a real file client-side; typed numeric/boolean cells, text never becomes a formula.

## 0.1.3

- Fix React #418 hydration mismatch for stored collapsed sidebar / theme / nav groups that wiped the pre-paint dark class (dashboard opened light, menu click flipped dark, refresh reverted).
- apiSync: resetBaseline/resetApiBaseline after external store reload; cross-tenant id conflicts (PATCH 404 / POST 409) no longer retry forever.

## 0.1.2

- Collapsed sidebar: logo top padding, notifications badge overlay, working search overlay.

## 0.1.1

- Theme default is now `system`: OS dark/light respected before first paint, opening the user menu never changes theme, explicit choice persists.

All notable changes to filament-ui-react are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-23

First public release.

### Added

- 185 Filament-style components across 10 categories (actions, forms,
  infolists, navigation, notifications, panels, primitives, schemas,
  tables, widgets), recreated in React + TypeScript with the Filament
  design tokens, light/dark/system themes and RTL support.
- Tree-shakeable package: import everything, one category, or a single
  component subpath (`filament-ui-react/components/primitives/button`).
  ESM + CJS builds with TypeScript declarations; `'use client'`
  banners for React Server Components.
- shadcn-style CLI: `npx filament-ui-react add button` copies a
  component and only its transitive dependencies into your project.
- Any-backend adapters and hooks (`filament-ui-react/adapters`,
  `filament-ui-react/hooks`): file upload (including resumable/chunked
  and tus), server tables, form submit, async select options and
  action requests, with auth-header factories and validation-error
  mapping for Laravel/DRF/FastAPI-style APIs.
- Icons: Heroicons by default through a small registry
  (`registerIcons`), with any other icon package — Lucide, Tabler,
  Phosphor, react-icons, custom SVGs — registerable under Filament
  icon names, plus the opt-in `filament-ui-react/icons` entry.
- Documentation site with a page per component, backend/hook/CLI/icon
  guides, and machine-readable docs for AI agents (`llms.txt`,
  `llms-full.txt`, `/ai/<slug>.md`, `SKILL.md`).
