/**
 * FileUpload — FORM-013-001 (documents BaseFileUpload contract)
 *
 * Pinned source:
 * - packages/forms/src/Components/FileUpload.php
 * - packages/forms/resources/css/components/file-upload.css
 * - packages/forms/resources/js/components/file-upload.js
 *
 * Filament bundles FilePond (package.json: "filepond": "^4.32.7") plus the
 * file-validate-size, file-validate-type, image-crop, image-edit,
 * image-exif-orientation, image-preview, image-resize and image-transform
 * plugins and a local media-preview plugin. This component uses the exact
 * pinned FilePond 4.32.7 with the validate-size (2.2.8), validate-type
 * (1.2.8), image-preview (4.6.11) and image-exif-orientation (1.0.11)
 * plugins, configured the way file-upload.js configures them
 * (credits: false, allowRemove/allowReorder gated on disabled,
 * stylePanelLayout, acceptedFileTypes, maxFiles, max/minFileSize,
 * imagePreviewHeight, labelIdle only when a placeholder is set).
 * The crop/edit/resize/transform plugins and Cropper image editor are not
 * installed: no editor props exist in this component's public API yet, so
 * registering them would only add dead weight (TODO-VERIFY when an
 * imageEditor prop is added).
 *
 * That is what gives the production anatomy the previous hand-rolled
 * version missed:
 * - Root panel: rounded-lg bg-white (dark white/5) shadow-sm
 *   ring-1 ring-gray-950/10 (dark white/20), overflow-hidden, font-sans;
 *   disabled bg-gray-50 (dark transparent, ring-white/10);
 *   'compact circle' rounded-full (file-upload.css).
 * - Drop label p-3, text-sm text-gray-600 (dark gray-400), default
 *   FilePond label "Drag & Drop your files or Browse" with the browse
 *   action text-primary-700 hover:text-primary-600 (dark primary-400 /
 *   hover primary-400) font-medium no-underline; drop label cursor is
 *   default, only the Browse action is cursor-pointer (FilePond CSS).
 * - File items are FilePond cards: dark item panel (#64605e idle and
 *   settled-complete like Filament's Livewire re-render, red #c44e47 on
 *   error/invalid — Filament's file-upload.css does not override these
 *   upstream colors), white file-info (name + size, document glyph for
 *   non-images), circular black/50 remove button, progress indicator,
 *   image-preview thumbnails covering the panel, drag reorder with
 *   cursor-grab / grabbing while dragging.
 * - Grid layout: items calc(50% - 0.5rem) wide, calc(33.33% - 0.5rem)
 *   at lg (file-upload.css) — the "card mode" gallery variant.
 * - Open/download links are prepended into .filepond--file-info-main
 *   for local files only (not avatar), size-4 white icons, like
 *   file-upload.js insertOpenLink/insertDownloadLink. Icons are cloned
 *   from rendered Heroicons (no hand-drawn glyphs).
 * - Error message below: text-sm text-danger-600 (dark danger-400).
 *
 * server.process runs the caller's upload adapter (endpoint object or
 * handler) with real progress when one is set, and simulates locally
 * otherwise; server.load fetches the item URL like Filament's load. Local object URLs are revoked on removal/unmount.
 * Tokens only (forms.css overrides); upstream FilePond CSS is imported
 * before forms.css in index.css, mirroring Filament's cascade.
 */

import './filepond-upstream.css';
import { useEffect, useId, useRef, useState } from 'react';
import * as FilePond from 'filepond';
import FilePondPluginFileValidateSize from 'filepond-plugin-file-validate-size';
import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type';
import FilePondPluginImageExifOrientation from 'filepond-plugin-image-exif-orientation';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';
import {
  AdapterHttpError,
  adapterErrorMessage,
  fillUrlTemplate,
  resolveAdapterHeaders,
  uploadFileToEndpoint,
  type FileDeleteHandler,
  type FileUploadAdapter,
  type FileUploadContext,
  type FileUploadHandler,
  type FileUploadResult,
  type UploadedFileItem,
} from '../../adapters';

export type { UploadedFileItem };
export {
  mapUploadResponse,
  uploadFileToEndpoint,
  type FileDeleteHandler,
  type FileUploadAdapter,
  type FileUploadContext,
  type FileUploadEndpoint,
  type FileUploadHandler,
  type FileUploadResult,
} from '../../adapters';
import { Icon } from '../primitives/Icon';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

FilePond.registerPlugin(
  FilePondPluginFileValidateSize,
  FilePondPluginFileValidateType,
  FilePondPluginImageExifOrientation,
  FilePondPluginImagePreview
);


export type FileUploadPanelLayout = 'compact' | 'grid' | 'compact circle';
export type FileUploadAlignment = 'start' | 'center' | 'end';

export interface FileUploadProps extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled single file or array of files (when multiple=true) */
  value: UploadedFileItem | UploadedFileItem[] | null;
  /** Change callback matching single/multiple shape */
  onChange: (value: UploadedFileItem | UploadedFileItem[] | null) => void;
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
  upload?: FileUploadAdapter;
  /** Handler shorthand for `upload` (wins when both are set) */
  onUpload?: FileUploadHandler;
  /** Called when a stored file is removed; delete it server-side.
   *  Falls back to upload.deleteUrl when set. */
  onDelete?: FileDeleteHandler<UploadedFileItem>;
  /** Upload/delete failure hook (the item also shows the error) */
  onUploadError?: (error: Error, file: File | UploadedFileItem) => void;
}

/** Extension -> MIME for the validate-type plugin, which only speaks MIME. */
const EXTENSION_MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.csv': 'text/csv',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.zip': 'application/zip',
  '.doc': 'application/msword',
  '.docx':
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx':
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

function toAcceptedFileTypes(accept: readonly string[] | undefined): string[] | undefined {
  if (!accept || accept.length === 0) return undefined;
  return accept.map((rule) => {
    const token = rule.trim().toLowerCase();
    return token.startsWith('.') ? (EXTENSION_MIME[token] ?? token) : token;
  });
}

/**
 * Overlay a real <img> covering the FilePond item panel. The
 * image-preview plugin canvas can measure 0 height when its CSS loads
 * lazily, leaving only the green success overlay; this img guarantees
 * the thumbnail visibly covers the panel like Filament. Exported for
 * DOM tests (FilePond's add pipeline does not run under jsdom).
 */
export function insertFileUploadPreviewImage(
  item: HTMLElement,
  src: string,
): HTMLImageElement | null {
  if (!src || item.querySelector('.fi-fo-file-upload-preview-img')) return null;
  const img = document.createElement('img');
  img.className = 'fi-fo-file-upload-preview-img';
  img.src = src;
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');
  item.prepend(img);
  return img;
}

export function FileUpload({
  id: providedId,
  name,
  value,
  onChange,
  multiple = false,
  accept,
  maxSizeKb,
  minSizeKb,
  maxFiles,
  image = false,
  avatar = false,
  panelLayout,
  alignment = 'start',
  deletable = true,
  reorderable = false,
  previewable = true,
  openable = false,
  downloadable = false,
  pasteable = false,
  idleLabel,
  imagePreviewHeight,
  itemPanelAspectRatio,
  panelAspectRatio,
  upload,
  onUpload,
  onDelete,
  onUploadError,
  label,
  hiddenLabel,
  disableLabel,
  inlineLabel,
  helperText,
  hint,
  hintIcon,
  hintIconTooltip,
  hintColor,
  hintActions,
  required = false,
  markAsRequired,
  requiredDescription,
  disabled,
  disabledOn,
  readOnly = false,
  error,
  showAllValidationMessages,
  aboveLabel,
  belowLabel,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  beforeContent,
  afterContent,
  aboveErrorMessage,
  belowErrorMessage,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  className = '',
}: FileUploadProps) {
  const autoId = useId();
  const id = providedId ?? `fi-upload-${autoId}`;
  const schema = useSchema();
  const inputRef = useRef<HTMLInputElement>(null);
  const iconTemplateRef = useRef<HTMLSpanElement>(null);
  const pondRef = useRef<FilePond.FilePond | null>(null);
  const ownedUrlsRef = useRef<Set<string>>(new Set());
  /** pond file id -> item, for files added through the browser/drop/paste */
  const addedItemsRef = useRef<Map<string, UploadedFileItem>>(new Map());
  /** Pond ids FilePond rejected (type/size validation) — shown, not valued */
  const invalidIdsRef = useRef<Set<string>>(new Set());
  /** Signature of the last value we emitted, to tell external changes apart */
  const lastEmittedRef = useRef<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });
  const pondDisabled = isDisabled || readOnly;

  const resolvedLayout: FileUploadPanelLayout =
    panelLayout ?? (avatar ? 'compact circle' : 'compact');
  const resolvedAccept = accept ?? (image || avatar ? ['image/*'] : undefined);
  const files: UploadedFileItem[] = Array.isArray(value)
    ? value
    : value
      ? [value]
      : [];

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0 || Boolean(localError);
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const latestRef = useRef({
    onChange, multiple, openable, downloadable, avatar,
    upload, onUpload, onDelete, onUploadError, name,
  });
  latestRef.current = {
    onChange, multiple, openable, downloadable, avatar,
    upload, onUpload, onDelete, onUploadError, name,
  };

  const signature = (items: UploadedFileItem[]) =>
    items.map((item) => `${item.id}:${item.url ?? ''}:${item.name}`).join('|');

  const toPondFiles = (items: UploadedFileItem[]): FilePond.FilePondInitialFile[] =>
    items.map((item) => ({
      source: item.url ?? item.id,
      options: {
        type: 'local',
        file: { name: item.name, size: item.size, type: item.type },
        metadata: { itemId: item.id, itemUrl: item.url, item },
      },
    }));

  // Create the pond once; option changes are pushed via setOptions below.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    const emit = (pondFiles: FilePond.FilePondFile[]) => {
      const items: UploadedFileItem[] = [];
      for (const file of pondFiles) {
        // Invalid / errored files stay visible in the pond (red panel,
        // error message) but are not part of the field value.
        if (
          invalidIdsRef.current.has(file.id) ||
          file.status === FilePond.FileStatus.PROCESSING_ERROR ||
          file.status === FilePond.FileStatus.LOAD_ERROR
        ) {
          continue;
        }
        const added = addedItemsRef.current.get(file.id);
        if (added) {
          items.push({
            ...added,
            progress:
              file.status === FilePond.FileStatus.PROCESSING_COMPLETE
                ? 100
                : added.progress,
          });
          continue;
        }
        const metaItem = file.getMetadata('item') as UploadedFileItem | undefined;
        if (metaItem) items.push(metaItem);
      }
      lastEmittedRef.current = signature(items);
      const { onChange: emitChange, multiple: isMultiple } = latestRef.current;
      emitChange(isMultiple ? items : (items[0] ?? null));
    };

    const insertActionLink = (
      file: FilePond.FilePondFile,
      kind: 'open' | 'download'
    ) => {
      const { openable: canOpen, downloadable: canDownload, avatar: isAvatar } =
        latestRef.current;
      if (isAvatar || file.origin !== FilePond.FileOrigin.LOCAL) return;
      if (kind === 'open' ? !canOpen : !canDownload) return;
      const metaItem = file.getMetadata('item') as UploadedFileItem | undefined;
      const href = metaItem?.url ?? (typeof file.source === 'string' ? file.source : undefined);
      if (!href) return;
      const main = document
        .getElementById(`filepond--item-${file.id}`)
        ?.querySelector('.filepond--file-info-main');
      if (!main || main.querySelector(`.fi-fo-file-upload-${kind}-link`)) return;
      const anchor = document.createElement('a');
      anchor.className = `fi-fo-file-upload-${kind}-link`;
      anchor.href = href;
      if (kind === 'open') {
        anchor.target = '_blank';
        anchor.rel = 'noreferrer';
        anchor.setAttribute('aria-label', 'Open');
        anchor.title = 'Open';
      } else {
        anchor.download = file.filename;
        anchor.setAttribute('aria-label', 'Download');
        anchor.title = 'Download';
      }
      const template = iconTemplateRef.current?.querySelector(
        `[data-icon="${kind}"] svg`
      );
      if (template) anchor.appendChild(template.cloneNode(true));
      main.prepend(anchor);
    };

    // Guaranteed image preview: FilePond's canvas preview can draw at
    // zero height when the item is measured before the lazy upstream
    // CSS/layout settles (compact row), leaving only the green success
    // overlay over the dark panel. Filament always shows the image
    // covering the panel, so overlay a real <img> for image files;
    // the plugin wrapper/overlays stay above it for the idle gradient.
    const insertPreviewImage = (file: FilePond.FilePondFile) => {
      if (!previewable || !/^image\//.test(file.fileType ?? '')) return;
      const item = document.getElementById(`filepond--item-${file.id}`);
      if (!item || item.querySelector('.fi-fo-file-upload-preview-img')) return;
      const added = addedItemsRef.current.get(file.id);
      const metaItem = file.getMetadata('item') as UploadedFileItem | undefined;
      let src = added?.url ?? metaItem?.url;
      if (!src && file.file instanceof File) {
        src = URL.createObjectURL(file.file);
        ownedUrlsRef.current.add(src);
      }
      if (!src) return;
      insertFileUploadPreviewImage(item, src);
    };

    const deleteStoredFile = async (item: UploadedFileItem) => {
      const { onDelete: handler, upload: adapter, onUploadError: onError } =
        latestRef.current;
      try {
        if (handler) {
          await handler(item);
          return;
        }
        if (adapter && typeof adapter !== 'function' && adapter.deleteUrl) {
          const url =
            typeof adapter.deleteUrl === 'function'
              ? adapter.deleteUrl(item)
              : fillUrlTemplate(adapter.deleteUrl, {
                  id: item.id,
                  path: item.path ?? item.id,
                });
          const response = await fetch(url, {
            method: adapter.deleteMethod ?? 'DELETE',
            headers: await resolveAdapterHeaders(adapter.headers),
            credentials: adapter.credentials,
          });
          if (!response.ok) {
            const body = await response.text().catch(() => '');
            let parsed: unknown = body;
            try { parsed = JSON.parse(body) as unknown; } catch { /* text */ }
            throw new AdapterHttpError(
              response.status,
              parsed,
              adapterErrorMessage(response.status, parsed),
            );
          }
        }
      } catch (err) {
        const failure = err instanceof Error ? err : new Error(String(err));
        onError?.(failure, item);
        setLocalError(failure.message);
      }
    };

    const pond = FilePond.create(input, {
      acceptedFileTypes: toAcceptedFileTypes(resolvedAccept),
      allowImageExifOrientation: true,
      allowImagePreview: previewable,
      allowMultiple: multiple,
      allowPaste: pasteable && !pondDisabled,
      allowRemove: deletable && !pondDisabled,
      allowReorder: reorderable && !pondDisabled,
      credits: false,
      disabled: pondDisabled,
      files: toPondFiles(files),
      ...(imagePreviewHeight != null && { imagePreviewHeight }),
      itemInsertLocation: 'after',
      ...(idleLabel != null && { labelIdle: idleLabel }),
      maxFiles: multiple ? maxFiles : 1,
      maxFileSize: maxSizeKb != null ? `${maxSizeKb}KB` : null,
      minFileSize: minSizeKb != null ? `${minSizeKb}KB` : null,
      name,
      server: {
        load: (source, load, error) => {
          const item = files.find((f) => f.id === source || f.url === source);
          if (!item?.url) {
            load(new Blob([], { type: item?.type ?? '' }));
            return;
          }
          fetch(item.url)
            .then((response) => response.blob())
            .then((blob) => load(blob))
            .catch(() => error('Could not load file'));
        },
        process: (fieldName, file, _metadata, load, error, progress, abort) => {
          const { upload: adapter, onUpload: handler, name: field } =
            latestRef.current;
          const run = handler
            ? (ctx: FileUploadContext) => handler(ctx)
            : adapter
              ? typeof adapter === 'function'
                ? adapter
                : (ctx: FileUploadContext) => uploadFileToEndpoint(adapter, ctx)
              : null;

          if (!run) {
            // No adapter: simulate the upload so FilePond's progress
            // indicator and processing states render like production.
            // The file never leaves the browser.
            let uploaded = 0;
            const total = Math.max(file.size, 1);
            const timer = window.setInterval(() => {
              uploaded = Math.min(total, uploaded + total / 8);
              progress(true, uploaded, total);
              if (uploaded >= total) {
                window.clearInterval(timer);
                load(`${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
              }
            }, 60);
            return {
              abort: () => {
                window.clearInterval(timer);
                abort();
              },
            };
          }

          // Real upload through the caller's handler/endpoint. The
          // pond item keeps its local preview; the server result
          // (id/url/path) is merged onto the emitted item.
          const controller = new AbortController();
          const pondFile = pondRef.current
            ?.getFiles()
            .find((candidate) => candidate.file === file);
          run({
            file: file as File,
            fieldName: fieldName || field,
            onProgress: (loaded, total) =>
              progress(true, loaded, Math.max(total, 1)),
            signal: controller.signal,
          })
            .then((result) => {
              const mapped: FileUploadResult =
                typeof result === 'string'
                  ? { path: result, id: result }
                  : (result ?? {});
              const added = pondFile
                ? addedItemsRef.current.get(pondFile.id)
                : undefined;
              if (added) {
                if (mapped.id !== undefined) added.id = String(mapped.id);
                if (mapped.path) added.path = mapped.path;
                if (mapped.url) added.url = mapped.url;
                if (mapped.name) added.name = mapped.name;
                if (mapped.size !== undefined) added.size = mapped.size;
                if (mapped.type) added.type = mapped.type;
                if (mapped.meta) added.meta = mapped.meta;
                added.progress = 100;
              }
              load(
                mapped.id !== undefined
                  ? String(mapped.id)
                  : (mapped.path ?? added?.id ?? file.name),
              );
            })
            .catch((err: unknown) => {
              if (controller.signal.aborted) return;
              const failure =
                err instanceof Error ? err : new Error(String(err));
              latestRef.current.onUploadError?.(failure, file as File);
              setLocalError(failure.message);
              error(failure.message);
            });
          return {
            abort: () => {
              controller.abort();
              abort();
            },
          };
        },
        remove: (source, load) => {
          // Stored file removed: notify the backend (handler wins,
          // then endpoint deleteUrl). Removal in the UI is not
          // blocked on the request; failures surface via
          // onUploadError + the field error line.
          const item = files.find(
            (f) => f.id === source || f.url === source || f.path === source,
          );
          if (item) void deleteStoredFile(item);
          load();
        },
        revert: (uniqueFileId, load) => {
          const item = [...addedItemsRef.current.values()].find(
            (f) => f.id === uniqueFileId || f.path === uniqueFileId,
          );
          if (item) void deleteStoredFile(item);
          load();
        },
      },
      // Never pass undefined aspect ratios: FilePond stringifies them
      // into data-style-*-aspect-ratio="undefined", which breaks its
      // panel/preview measurement.
      ...(itemPanelAspectRatio != null && {
        styleItemPanelAspectRatio: itemPanelAspectRatio,
      }),
      ...(panelAspectRatio != null && {
        stylePanelAspectRatio: panelAspectRatio,
      }),
      // 'grid' is supported at runtime (Filament passes it through) but
      // missing from FilePond's published types.
      stylePanelLayout: resolvedLayout as FilePond.FilePondOptions['stylePanelLayout'],
      onaddfilestart: (file) => {
        setLocalError(null);
        if (file.origin === FilePond.FileOrigin.INPUT && file.file instanceof File) {
          const objectUrl = URL.createObjectURL(file.file);
          ownedUrlsRef.current.add(objectUrl);
          addedItemsRef.current.set(file.id, {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: file.file.name,
            size: file.file.size,
            type: file.file.type,
            url: objectUrl,
            progress: 0,
          });
        }
      },
      onaddfile: (addError, file) => {
        if (addError) {
          invalidIdsRef.current.add(file.id);
          emit(pond.getFiles());
          // FilePond renders the error on the item itself; in the compact
          // circle layout there is no room, so surface it below the field
          // (file-upload.js does the same).
          if (resolvedLayout === 'compact circle') {
            const { main, sub } = addError as unknown as {
              main: string;
              sub: string;
            };
            setLocalError(`${main}: ${sub}`.replace('Expects  or', 'Expects'));
          }
          return;
        }
        insertActionLink(file, 'download');
        insertActionLink(file, 'open');
        insertPreviewImage(file);
        // Non-image files (PDF etc.) get no preview in Filament — the
        // settled item is the dark panel with name/size. Prepend a
        // document glyph so the file type reads at a glance.
        if (!/^image\//.test(file.fileType ?? '')) {
          const main = document
            .getElementById(`filepond--item-${file.id}`)
            ?.querySelector('.filepond--file-info-main');
          const template = iconTemplateRef.current?.querySelector(
            '[data-icon="file"] svg'
          );
          if (main && template && !main.querySelector('.fi-fo-file-upload-file-icon')) {
            const span = document.createElement('span');
            span.className = 'fi-fo-file-upload-file-icon';
            span.appendChild(template.cloneNode(true));
            main.prepend(span);
          }
        }
        if (addedItemsRef.current.has(file.id)) emit(pond.getFiles());
      },
      onprocessfile: (_processError, file) => {
        insertPreviewImage(file);
        // Remeasure so the complete-state panel covers info + status.
        window.requestAnimationFrame(() =>
          window.dispatchEvent(new Event('resize'))
        );
        const added = addedItemsRef.current.get(file.id);
        if (added) added.progress = 100;
        emit(pond.getFiles());
      },
      onremovefile: (_removeError, file) => {
        const added = addedItemsRef.current.get(file.id);
        if (added?.url && ownedUrlsRef.current.has(added.url)) {
          URL.revokeObjectURL(added.url);
          ownedUrlsRef.current.delete(added.url);
        }
        addedItemsRef.current.delete(file.id);
        invalidIdsRef.current.delete(file.id);
        setLocalError(null);
        emit(pond.getFiles());
      },
      onreorderfiles: (pondFiles) => emit(pondFiles),
      onwarning: (warning) => {
        if (warning.body === 'Max files' && maxFiles != null) {
          setLocalError(
            `Maximum of ${maxFiles} file${maxFiles === 1 ? '' : 's'} allowed.`
          );
        }
      },
    });
    pondRef.current = pond;
    lastEmittedRef.current = signature(files);

    // The upstream FilePond CSS ships in this lazy chunk and can apply
    // after FilePond first measures item heights, locking in a panel
    // too short for the file info. Nudge a relayout once styles/fonts
    // settle (FilePond remeasures on window resize).
    const relayout = () => window.dispatchEvent(new Event('resize'));
    const raf = window.requestAnimationFrame(relayout);
    const timer = window.setTimeout(relayout, 300);

    const browser = pond.element?.querySelector('.filepond--browser');
    browser?.setAttribute('aria-labelledby', `${id}-label`);
    if (describedBy) browser?.setAttribute('aria-describedby', describedBy);
    if (hasErrors) browser?.setAttribute('aria-invalid', 'true');

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      pond.destroy();
      pondRef.current = null;
      ownedUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      ownedUrlsRef.current.clear();
      addedItemsRef.current.clear();
    };
    // Created once per mount; live option/value sync happens below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push option changes into the existing pond.
  const acceptKey = (resolvedAccept ?? []).join(',');
  useEffect(() => {
    pondRef.current?.setOptions({
      acceptedFileTypes: toAcceptedFileTypes(resolvedAccept),
      allowImagePreview: previewable,
      allowMultiple: multiple,
      allowPaste: pasteable && !pondDisabled,
      allowRemove: deletable && !pondDisabled,
      allowReorder: reorderable && !pondDisabled,
      disabled: pondDisabled,
      ...(imagePreviewHeight != null && { imagePreviewHeight }),
      ...(idleLabel != null && { labelIdle: idleLabel }),
      maxFiles: multiple ? maxFiles : 1,
      maxFileSize: maxSizeKb != null ? `${maxSizeKb}KB` : null,
      minFileSize: minSizeKb != null ? `${minSizeKb}KB` : null,
      ...(itemPanelAspectRatio != null && {
        styleItemPanelAspectRatio: itemPanelAspectRatio,
      }),
      ...(panelAspectRatio != null && {
        stylePanelAspectRatio: panelAspectRatio,
      }),
      // 'grid' is supported at runtime (Filament passes it through) but
      // missing from FilePond's published types.
      stylePanelLayout: resolvedLayout as FilePond.FilePondOptions['stylePanelLayout'],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    acceptKey,
    previewable,
    multiple,
    pasteable,
    deletable,
    reorderable,
    pondDisabled,
    imagePreviewHeight,
    idleLabel,
    maxFiles,
    maxSizeKb,
    minSizeKb,
    itemPanelAspectRatio,
    panelAspectRatio,
    resolvedLayout,
  ]);

  // Sync external value changes (not our own emissions) into the pond.
  const valueSignature = signature(files);
  useEffect(() => {
    const pond = pondRef.current;
    if (!pond || valueSignature === lastEmittedRef.current) return;
    lastEmittedRef.current = valueSignature;
    pond.files = toPondFiles(files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueSignature]);

  const alignmentClass =
    alignment === 'center'
      ? 'fi-align-center'
      : alignment === 'end'
        ? 'fi-align-end'
        : alignment === 'start'
          ? 'fi-align-start'
          : '';

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      helperText={helperText}
      hint={hint}
      hintIcon={hintIcon}
      hintIconTooltip={hintIconTooltip}
      hintColor={hintColor}
      hintActions={hintActions}
      required={required}
      markAsRequired={markAsRequired}
      requiredDescription={requiredDescription}
      disabled={isDisabled}
      error={error}
      showAllValidationMessages={showAllValidationMessages}
      aboveLabel={aboveLabel}
      belowLabel={belowLabel}
      beforeLabel={beforeLabel}
      afterLabel={afterLabel}
      aboveContent={aboveContent}
      belowContent={belowContent}
      beforeContent={beforeContent}
      afterContent={afterContent}
      aboveErrorMessage={aboveErrorMessage}
      belowErrorMessage={belowErrorMessage}
      hidden={hidden}
      visible={visible}
      hiddenOn={hiddenOn}
      visibleOn={visibleOn}
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
      className={className}
    >
      <div
        className={[
          'fi-fo-file-upload',
          alignmentClass,
          avatar ? 'fi-fo-file-upload-avatar' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="fi-fo-file-upload-input-ctn">
          <input
            ref={inputRef}
            id={id}
            name={name}
            type="file"
            multiple={multiple}
            disabled={pondDisabled}
            required={required && files.length === 0}
            aria-invalid={hasErrors ? true : undefined}
            aria-describedby={describedBy}
          />
        </div>

        {/* Heroicon templates cloned into FilePond item info (open/download) */}
        <span ref={iconTemplateRef} hidden aria-hidden="true">
          <span data-icon="open">
            <Icon name="o-arrow-top-right-on-square" size="sm" />
          </span>
          <span data-icon="download">
            <Icon name="o-arrow-down-tray" size="sm" />
          </span>
          <span data-icon="file">
            <Icon name="o-document-text" size="sm" />
          </span>
        </span>

        {localError && (
          <p role="alert" className="fi-fo-file-upload-error-message">
            {localError}
          </p>
        )}
      </div>
    </FieldWrapper>
  );
}
