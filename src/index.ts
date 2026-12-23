/**
 * Library entry — the reusable surface of filament-ui-react.
 *
 * Re-exports the component categories, the layout shell and the
 * design tokens (values + types). The demo, gallery and app shell
 * are deliberately NOT part of this entry, and neither is the
 * domain state layer (`src/state/`): a consuming dashboard brings
 * its own data layer, or imports the store explicitly from
 * `filament-ui-react/state` and injects its own seed builder
 * (see docs/ARCHITECTURE.md).
 *
 * CSS is not imported here; consumers import the token sheet and
 * the component sheets they use, e.g.
 *   import 'filament-ui-react/tokens.css';
 *   import 'filament-ui-react/components/primitives/primitives.css';
 * or the aggregate `filament-ui-react/styles.css`.
 *
 * This file is the package `exports["."]` target.
 */

export * from './components';
export * from './adapters';
export * from './hooks';
export * from './layout';
export * from './tokens';

/* Collision: layout and panels both export SimpleLayout.
 * The layout shell keeps the bare name; the panels auth/simple
 * page frame is aliased. Category imports are unaffected. */
export { SimpleLayout, type SimpleLayoutProps } from './layout';
export {
  SimpleLayout as PanelSimpleLayout,
  type SimpleLayoutProps as PanelSimpleLayoutProps,
} from './components/panels';

/* Same type via components + adapters; pin the canonical export. */
export type { UploadedFileItem } from './adapters';

/* Resumable upload surface is re-exported by both the forms
 * barrel and hooks; pin the canonical root exports. */
export {
  ResumableUploadCancelledError,
  computeFileChecksum,
  createLocalStorageResumableUploadStorage,
  createMemoryResumableUploadStorage,
  createResumableUpload,
  createResumableUploadHandler,
  deriveResumableUploadKey,
  discardPersistedResumableUpload,
  isResumableUploadAdapter,
  isResumableUploadEndpoint,
  isResumableUploadSource,
  listPersistedResumableUploads,
  resolveResumableUpload,
  resumableEndpointFromUploadEndpoint,
  uploadFileResumable,
  DEFAULT_RESUMABLE_CHUNK_SIZE,
  RESUMABLE_UPLOAD_STORAGE_PREFIX,
  type ResumableChunkedEndpoint,
  type ResumableTusEndpoint,
  type ResumableUploadAdapter,
  type ResumableUploadController,
  type ResumableUploadEndpoint,
  type ResumableUploadOptions,
  type ResumableUploadProgress,
  type ResumableUploadProp,
  type ResumableUploadResult,
  type ResumableUploadSession,
  type ResumableUploadSnapshot,
  type ResumableUploadSource,
  type ResumableUploadStatus,
  type ResumableUploadStorage,
} from './components/forms/resumable-upload';
