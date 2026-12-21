/**
 * FileUpload — FORM-013-001 (documents BaseFileUpload contract)
 *
 * Pinned source:
 * - packages/forms/src/Components/FileUpload.php (1223 lines)
 * - packages/forms/src/Components/BaseFileUpload.php
 * - packages/forms/resources/css/components/file-upload.css
 * - packages/forms/resources/js/components/file-upload.js (FilePond)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-fo-file-upload flex flex-col gap-y-2 (alignment variants) > input ctn h-full w-full (avatar: w-32).
 * - Panel: rounded-lg bg-white/dark white/5 shadow-sm ring-1 gray-950/10, p-3 items.
 * - Panel layouts: 'compact' (default), 'grid', 'compact circle' (avatar()).
 * - Drop label: text-sm gray-600/dark gray-400; browse link text-primary-700 hover primary-600 font-medium.
 * - Progress bar: bg-gray-400/dark gray-500.
 * - Error text: text-danger-600/dark danger-400 text-sm.
 *
 * Cursor contract:
 * - Dropzone / browse trigger: cursor-pointer (disabled: cursor-default opacity-70).
 * - Reorder handle: cursor-move.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - FilePond plugin set/versions, chunking, Cropper image editor overlay, and
 *   exact preview dimensions per layout are TODO-VERIFY per spec §1 & §13.
 * - Client-side only implementation (no server/Livewire uploads). Local object URLs
 *   are created for previews and revoked cleanly on removal/unmount.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton) only. Tokens only.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
} from 'react';
import { Icon } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface UploadedFileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  /** Local object URL or data URL for preview/download/open */
  url?: string;
  /** Optional simulated/reported upload progress 0..100 */
  progress?: number;
}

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
  /** Allow drag-reordering files in multiple mode (cursor-move) */
  reorderable?: boolean;
  /** Show preview thumbnails for images (default true) */
  previewable?: boolean;
  /** Show open link for files with a URL */
  openable?: boolean;
  /** Show download link for files with a URL */
  downloadable?: boolean;
  /** Accept pasted clipboard files (default false) */
  pasteable?: boolean;
  /** Custom idle dropzone label */
  idleLabel?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept: readonly string[] | undefined): boolean {
  if (!accept || accept.length === 0) return true;
  const lowerName = file.name.toLowerCase();
  const lowerType = file.type.toLowerCase();
  return accept.some((rule) => {
    const token = rule.trim().toLowerCase();
    if (!token) return true;
    if (token.startsWith('.')) return lowerName.endsWith(token);
    if (token.endsWith('/*')) return lowerType.startsWith(token.slice(0, -1));
    return lowerType === token;
  });
}

function isImageItem(item: UploadedFileItem): boolean {
  if (item.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(item.name);
}

export function FileUpload({
  id: providedId,
  name,
  value,
  onChange,
  multiple = false,
  accept,
  maxSizeKb,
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
  const ownedUrlsRef = useRef<Set<string>>(new Set());

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const owned = ownedUrlsRef.current;
    return () => {
      owned.forEach((url) => URL.revokeObjectURL(url));
      owned.clear();
    };
  }, []);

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

  const processIncomingFiles = (incoming: FileList | File[]) => {
    if (isDisabled || readOnly) return;
    setLocalError(null);
    const list = Array.from(incoming);
    if (list.length === 0) return;

    const acceptedItems: UploadedFileItem[] = [];
    for (const file of list) {
      if (!matchesAccept(file, resolvedAccept)) {
        setLocalError(`"${file.name}" is not an accepted file type.`);
        continue;
      }
      if (maxSizeKb !== undefined && file.size > maxSizeKb * 1024) {
        setLocalError(`"${file.name}" exceeds the maximum size of ${maxSizeKb} KB.`);
        continue;
      }
      const objectUrl = URL.createObjectURL(file);
      ownedUrlsRef.current.add(objectUrl);
      acceptedItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: objectUrl,
        progress: 100,
      });
    }

    if (acceptedItems.length === 0) return;

    if (!multiple) {
      const prevUrl = files[0]?.url;
      if (prevUrl && ownedUrlsRef.current.has(prevUrl)) {
        URL.revokeObjectURL(prevUrl);
        ownedUrlsRef.current.delete(prevUrl);
      }
      onChange(acceptedItems[0]);
      return;
    }

    const combined = [...files, ...acceptedItems];
    if (maxFiles !== undefined && combined.length > maxFiles) {
      setLocalError(`Maximum of ${maxFiles} file${maxFiles === 1 ? '' : 's'} allowed.`);
      const overflow = combined.slice(maxFiles);
      overflow.forEach((item) => {
        if (item.url && ownedUrlsRef.current.has(item.url)) {
          URL.revokeObjectURL(item.url);
          ownedUrlsRef.current.delete(item.url);
        }
      });
      onChange(combined.slice(0, maxFiles));
      return;
    }
    onChange(combined);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      processIncomingFiles(event.target.files);
    }
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      processIncomingFiles(event.dataTransfer.files);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (!pasteable || isDisabled || readOnly) return;
    if (event.clipboardData.files && event.clipboardData.files.length > 0) {
      event.preventDefault();
      processIncomingFiles(event.clipboardData.files);
    }
  };

  const handleRemove = (itemId: string) => {
    if (isDisabled || readOnly || !deletable) return;
    const target = files.find((f) => f.id === itemId);
    if (target?.url && ownedUrlsRef.current.has(target.url)) {
      URL.revokeObjectURL(target.url);
      ownedUrlsRef.current.delete(target.url);
    }
    setLocalError(null);
    if (!multiple) {
      onChange(null);
      return;
    }
    onChange(files.filter((f) => f.id !== itemId));
  };

  const handleReorderDrop = (targetIndex: number, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!reorderable || !multiple || dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    const next = [...files];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
    setDragIndex(null);
  };

  const alignmentClass =
    alignment === 'center'
      ? 'fi-align-center'
      : alignment === 'end'
        ? 'fi-align-end'
        : '';

  const isCircle = resolvedLayout === 'compact circle';
  const isGrid = resolvedLayout === 'grid';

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
        className={`fi-fo-file-upload ${alignmentClass}`.trim()}
        onPaste={handlePaste}
      >
        <div
          className={`fi-fo-file-upload-input-ctn ${avatar ? 'fi-fo-file-upload-avatar' : ''}`.trim()}
        >
          <input
            ref={inputRef}
            id={id}
            name={name}
            type="file"
            multiple={multiple}
            accept={resolvedAccept?.join(',')}
            disabled={isDisabled || readOnly}
            required={required && files.length === 0}
            aria-invalid={hasErrors ? true : undefined}
            aria-describedby={describedBy}
            onChange={handleInputChange}
            className="sr-only"
          />

          <div
            onDragOver={(event) => {
              if (!isDisabled && !readOnly) {
                event.preventDefault();
                setIsDragging(true);
              }
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={[
              'fi-fo-file-upload-panel',
              isCircle ? 'fi-fo-file-upload-circle' : '',
              isDragging ? 'fi-dragging' : '',
              isDisabled ? 'fi-disabled' : '',
              hasErrors ? 'fi-invalid' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {isCircle && files[0] && previewable && isImageItem(files[0]) && files[0].url ? (
              <div className="relative h-full w-full overflow-hidden rounded-full">
                <img
                  src={files[0].url}
                  alt={files[0].name}
                  className="aspect-square w-full object-cover"
                />
                {deletable && !isDisabled && !readOnly && (
                  <div className="mt-1 flex justify-center">
                    <IconButton
                      icon="o-x-mark"
                      color="danger"
                      size="xs"
                      label={`Remove ${files[0].name}`}
                      onClick={() => handleRemove(files[0].id)}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div
                role="button"
                tabIndex={isDisabled || readOnly ? -1 : 0}
                onClick={() => {
                  if (!isDisabled && !readOnly) {
                    inputRef.current?.click();
                  }
                }}
                onKeyDown={(event) => {
                  if (
                    (event.key === 'Enter' || event.key === ' ') &&
                    !isDisabled &&
                    !readOnly
                  ) {
                    event.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                className={`fi-fo-file-upload-dropzone ${isDisabled ? 'fi-disabled' : ''}`.trim()}
              >
                <Icon
                  name={image || avatar ? 'o-photo' : 'o-arrow-up-tray'}
                  size="md"
                  className="text-gray-400 dark:text-gray-500"
                />
                <span>
                  {idleLabel ?? (isCircle ? 'Upload' : 'Drag & drop files or ')}
                  {!idleLabel && !isCircle && (
                    <span className="fi-fo-file-upload-browse-link">Browse</span>
                  )}
                </span>
              </div>
            )}

            {!isCircle && files.length > 0 && (
              <div
                className={`fi-fo-file-upload-list ${isGrid ? 'fi-fo-file-upload-grid' : ''}`.trim()}
              >
                {files.map((item, idx) => (
                  <div
                    key={item.id}
                    draggable={reorderable && multiple && !isDisabled && !readOnly}
                    onDragStart={() =>
                      reorderable && multiple && !isDisabled && !readOnly && setDragIndex(idx)
                    }
                    onDragOver={(event) =>
                      reorderable && multiple && !isDisabled && !readOnly && event.preventDefault()
                    }
                    onDrop={(event) => handleReorderDrop(idx, event)}
                    onDragEnd={() => setDragIndex(null)}
                    className={`fi-fo-file-upload-item ${isGrid ? 'fi-fo-file-upload-item-grid' : ''}`.trim()}
                  >
                    {reorderable && multiple && !isDisabled && !readOnly && !isGrid && (
                      <span
                        className="fi-fo-file-upload-reorder-handle"
                        aria-label="Reorder file"
                        title="Reorder file"
                      >
                        <Icon name="o-arrows-up-down" size="sm" />
                      </span>
                    )}

                    {previewable && isImageItem(item) && item.url ? (
                      <img
                        src={item.url}
                        alt={item.name}
                        className={
                          isGrid
                            ? 'aspect-video w-full rounded-md object-cover'
                            : 'size-10 shrink-0 rounded-md object-cover'
                        }
                      />
                    ) : (
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-white text-gray-500 ring-1 ring-gray-950/5 dark:bg-white/5 dark:text-gray-400 dark:ring-white/10">
                        <Icon name="o-document" size="md" />
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-950 dark:text-white">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatFileSize(item.size)}
                      </p>
                      {item.progress !== undefined && item.progress < 100 && (
                        <div className="fi-fo-file-upload-progress">
                          <div
                            className="fi-fo-file-upload-progress-bar"
                            style={{ width: `${Math.max(0, Math.min(100, item.progress))}%` }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {openable && item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${item.name}`}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition duration-75 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200"
                        >
                          <Icon name="o-arrow-top-right-on-square" size="sm" />
                        </a>
                      )}
                      {downloadable && item.url && (
                        <a
                          href={item.url}
                          download={item.name}
                          aria-label={`Download ${item.name}`}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition duration-75 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200"
                        >
                          <Icon name="o-arrow-down-tray" size="sm" />
                        </a>
                      )}
                      {deletable && !isDisabled && !readOnly && (
                        <IconButton
                          icon="o-trash"
                          color="danger"
                          size="sm"
                          label={`Remove ${item.name}`}
                          onClick={() => handleRemove(item.id)}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {localError && (
          <p role="alert" className="fi-fo-file-upload-error">
            {localError}
          </p>
        )}
      </div>
    </FieldWrapper>
  );
}
