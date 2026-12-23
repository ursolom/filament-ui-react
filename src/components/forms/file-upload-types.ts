/**
 * FileUpload public types — isolated from the FilePond
 * implementation so barrels and the lazy wrapper can reference
 * the props without pulling FilePond into the initial bundle.
 */
import type {
  FileDeleteHandler,
  FileUploadAdapter,
  FileUploadHandler,
  UploadedFileItem,
} from '../../adapters';
import type { ImageResizeMode } from './image-transform';
import type {
  ResumableUploadProp,
  ResumableUploadSource,
  ResumableUploadProgress,
  ResumableUploadSnapshot,
  ResumableUploadStatus,
} from './resumable-upload';
import type { BaseFieldProps } from './types';

export type { ImageResizeMode };

export type {
  ResumableChunkedEndpoint,
  ResumableTusEndpoint,
  ResumableUploadAdapter,
  ResumableUploadController,
  ResumableUploadEndpoint,
  ResumableUploadOptions,
  ResumableUploadProgress,
  ResumableUploadProp,
  ResumableUploadResult,
  ResumableUploadSession,
  ResumableUploadSnapshot,
  ResumableUploadSource,
  ResumableUploadStatus,
  ResumableUploadStorage,
} from './resumable-upload';

export type {
  FileDeleteHandler,
  FileUploadAdapter,
  FileUploadContext,
  FileUploadEndpoint,
  FileUploadHandler,
  FileUploadResult,
  UploadedFileItem,
} from '../../adapters';

export type {
  CloudinaryDeliveryType,
  CloudinaryResourceType,
  CloudinarySignedUpload,
  CloudinarySignRequest,
  CloudinaryUploadHandler,
  CloudinaryUploadOptions,
} from './cloudinary-upload';

export type FileUploadPanelLayout = 'compact' | 'grid' | 'compact circle';

export type FileUploadAlignment = 'start' | 'center' | 'end';

export interface FileUploadProps extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled single file or array of files (when multiple=true) */
  value?: UploadedFileItem | UploadedFileItem[] | null;
  /** Change callback matching single/multiple shape */
  onChange?: (value: UploadedFileItem | UploadedFileItem[] | null) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: UploadedFileItem | UploadedFileItem[] | null;
  /** Allow selecting multiple files */
  multiple?: boolean;
  /** Accepted MIME types or file extensions (e.g. ['image/*', '.pdf']) */
  accept?: readonly string[];
  /** Maximum file size in kilobytes */
  maxSizeKb?: number;
  /** Minimum file size in kilobytes */
  minSizeKb?: number;
  /** Maximum number of files (when multiple=true) */
  maxFiles?: number;
  /** Minimum number of files; below it the field is invalid (minFiles()) */
  minFiles?: number;
  /**
   * Append new files after existing ones (appendFiles()). Default
   * false: new files are prepended, as upstream.
   */
  appendFiles?: boolean;
  /** Cap on simultaneous uploads (maxParallelUploads()) */
  maxParallelUploads?: number;
  /** Show an Edit action on image items opening the crop editor (imageEditor()) */
  imageEditor?: boolean;
  /** Circular crop mask in the editor (circleCropper()); implies 1:1 */
  circleCropper?: boolean;
  /** Aspect ratios offered in the editor, e.g. ['16:9', '1:1', null] (null = free) */
  imageEditorAspectRatioOptions?: readonly (string | null)[];
  /** Editor output width in px (imageEditorViewportWidth()) */
  imageEditorViewportWidth?: number;
  /** Editor output height in px (imageEditorViewportHeight()) */
  imageEditorViewportHeight?: number;
  /** Image aspect ratio, e.g. '16:9' (imageAspectRatio()) */
  imageAspectRatio?: string;
  /** Crop images to imageAspectRatio before upload */
  automaticallyCropImagesToAspectRatio?: boolean;
  /** Resize images to this width before upload */
  automaticallyResizeImagesToWidth?: number;
  /** Resize images to this height before upload */
  automaticallyResizeImagesToHeight?: number;
  /** Resize mode: cover (default) / contain / force */
  automaticallyResizeImagesMode?: ImageResizeMode;
  /** Allow resizing beyond the source size (default false) */
  automaticallyUpscaleImagesWhenResizing?: boolean;
  /** Preset for image files */
  image?: boolean;
  /** Circular avatar preset (w-32, compact circle layout) */
  avatar?: boolean;
  /** Panel layout variant (default 'compact'; avatar defaults to 'compact circle') */
  panelLayout?: FileUploadPanelLayout;
  /** Horizontal alignment of the uploader (default 'start') */
  alignment?: FileUploadAlignment;
  /** Allow removing files (default true) */
  deletable?: boolean;
  /** Allow drag-reordering files in multiple mode (FilePond cursor-grab) */
  reorderable?: boolean;
  /** Show preview thumbnails for images (default true) */
  previewable?: boolean;
  /** Show open link for files with a URL */
  openable?: boolean;
  /** Show download link for files with a URL */
  downloadable?: boolean;
  /** Accept pasted clipboard files (default false) */
  pasteable?: boolean;
  /** Custom idle dropzone label (FilePond labelIdle; HTML allowed) */
  idleLabel?: string;
  /** Fixed image preview height in px (FilePond imagePreviewHeight) */
  imagePreviewHeight?: number;
  /** Item panel aspect ratio, e.g. '1:1' (FilePond styleItemPanelAspectRatio) */
  itemPanelAspectRatio?: string;
  /** Panel aspect ratio, e.g. '16:9' (FilePond stylePanelAspectRatio) */
  panelAspectRatio?: string;
  /**
   * Connect uploads to your backend. Either an endpoint object
   * ({ url, headers, fieldName, mapResponse, deleteUrl }) — the
   * component POSTs FormData with real progress — or a handler
   * function for full control. The returned id/url/path land on the
   * UploadedFileItem in value/onChange, ready to persist. Omit for
   * the local simulated upload (files never leave the browser).
   */
  upload?: FileUploadAdapter | ResumableUploadSource;
  /**
   * Opt into resumable chunked upload: persisted session,
   * resume after interruption/reload (re-select the same file),
   * chunkSize config, pause/resume/cancel/retry controls and
   * optional SHA-256 checksum. `true` derives init/chunk/status/
   * complete/abort endpoints from a plain `{ url }` upload
   * endpoint; pass an options object (optionally carrying its
   * own `endpoint`/`adapter`, incl. `{ protocol: 'tus', … }`) for
   * full control. A resumable source passed as `upload` opts in
   * by itself. Omit/false keeps the existing single-shot upload.
   */
  resumable?: ResumableUploadProp;
  /** Rich resumable progress (chunk index, percent, …) */
  onResumableProgress?: (
    progress: ResumableUploadProgress,
    file: File,
  ) => void;
  /** Resumable status transitions (paused/failed/completed/…) */
  onResumableStatusChange?: (
    status: ResumableUploadStatus,
    snapshot: ResumableUploadSnapshot,
    file: File,
  ) => void;
  /** Handler shorthand for `upload` (wins when both are set) */
  onUpload?: FileUploadHandler;
  /** Called when a stored file is removed; delete it server-side.
   *  Falls back to upload.deleteUrl when set. */
  onDelete?: FileDeleteHandler<UploadedFileItem>;
  /** Upload/delete failure hook (the item also shows the error) */
  onUploadError?: (error: Error, file: File | UploadedFileItem) => void;
}
