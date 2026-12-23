/**
 * Phase 3 — Form Fields Complete Barrel Exports (Batches 1–3 · 32 Form Specs)
 *
 * Citations:
 * - FIELD_OVERVIEW.md (FieldWrapper + InputWrapper + BaseFieldProps)
 * Batch 1 (12):
 * - FORM-001-001 TextInput
 * - FORM-002-001 Textarea
 * - FORM-003-001 Select
 * - FORM-004-001 MultiSelect (deprecated alias)
 * - FORM-005-001 Checkbox
 * - FORM-006-001 CheckboxList
 * - FORM-007-001 Toggle
 * - FORM-008-001 ToggleButtons
 * - FORM-009-001 Radio
 * - FORM-024-001 Hidden
 * - FORM-029-001 Placeholder (deprecated)
 * Batch 2 (12):
 * - FORM-010-001 DateTimePicker
 * - FORM-011-001 DatePicker
 * - FORM-012-001 TimePicker
 * - FORM-013-001 FileUpload (+ BaseFileUpload)
 * - FORM-020-001 KeyValue
 * - FORM-021-001 TagsInput
 * - FORM-022-001 ColorPicker
 * - FORM-023-001 Slider
 * - FORM-025-001 OneTimeCodeInput
 * - FORM-026-001 MorphToSelect
 * - FORM-027-001 ModalTableSelect
 * - FORM-028-001 TableSelect
 * Batch 3 (8):
 * - FORM-014-001 RichEditor
 * - FORM-015-001 MarkdownEditor
 * - FORM-016-001 CodeEditor
 * - FORM-017-001 Repeater
 * - FORM-018-001 RelationshipRepeater (deprecated alias)
 * - FORM-019-001 Builder
 * - FORM-030-001 ViewField
 * - FORM-031-001 JsField
 */

export { InputWrapper, type InputWrapperProps } from '../primitives/InputWrapper';
export { FieldWrapper, type FieldWrapperProps } from './FieldWrapper';

// Batch 1
export { TextInput, type TextInputProps, type TextInputType } from './TextInput';
export { Textarea, type TextareaProps } from './Textarea';
export {
  Select,
  createSelectOptionsLoader,
  mapSelectOption,
  type SelectOptionsEndpoint,
  type SelectOptionsLoader,
  type SelectOptionsSource,
  type SelectProps,
} from './Select';
export { MultiSelect, type MultiSelectProps } from './MultiSelect';
export { Checkbox, type CheckboxProps } from './Checkbox';
export { CheckboxList, type CheckboxListProps } from './CheckboxList';
export { Toggle, type ToggleProps } from './Toggle';
export { ToggleButtons, type ToggleButtonsProps } from './ToggleButtons';
export { Radio, type RadioProps } from './Radio';
export { Hidden, type HiddenProps } from './Hidden';
export { Placeholder, type PlaceholderProps } from './Placeholder';

// Batch 2
export {
  DateTimePicker,
  type DateTimePickerMode,
  type DateTimePickerProps,
} from './DateTimePicker';
export {
  displayPartsToStored,
  formatWithPhpFormat,
  parseWithPhpFormat,
  storedToDisplayParts,
  type DateTimeParts,
} from './date-time-format';
export { DatePicker, type DatePickerProps } from './DatePicker';
export { TimePicker, type TimePickerProps } from './TimePicker';
export {
  ColorPicker,
  type ColorPickerFormat,
  type ColorPickerProps,
} from './ColorPicker';
export { Slider } from './lazy-slider';
export type { SliderPipsConfig, SliderProps } from './slider-types';
export { TagsInput, type TagsInputProps } from './TagsInput';
export { KeyValue, type KeyValueProps } from './KeyValue';
export { OneTimeCodeInput, type OneTimeCodeInputProps } from './OneTimeCodeInput';
export { FileUpload } from './lazy-file-upload';
// Upload transport + types live outside the FilePond implementation:
// re-exporting them from the FileUpload implementation would
// statically pull FilePond into every forms-barrel consumer.
export { mapUploadResponse, uploadFileToEndpoint } from '../../adapters';
export type {
  FileDeleteHandler,
  FileUploadAdapter,
  FileUploadAlignment,
  FileUploadContext,
  FileUploadEndpoint,
  FileUploadHandler,
  FileUploadPanelLayout,
  FileUploadProps,
  FileUploadResult,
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
  UploadedFileItem,
} from './file-upload-types';
// Cloudinary signed-upload adapter (no FilePond in this graph).
export {
  createCloudinaryResumableAdapter,
  createCloudinaryUploadAdapter,
  inferCloudinaryResourceType,
  mapCloudinaryUploadResponse,
  DEFAULT_CLOUDINARY_CHUNK_SIZE,
  DEFAULT_CLOUDINARY_SIGN_URL,
  MAX_CLOUDINARY_CHUNK_SIZE,
  MIN_CLOUDINARY_CHUNK_SIZE,
  type CloudinaryDeliveryType,
  type CloudinaryResourceType,
  type CloudinarySignedUpload,
  type CloudinarySignRequest,
  type CloudinaryUploadHandler,
  type CloudinaryUploadOptions,
} from './cloudinary-upload';
// Resumable chunked transport (no FilePond in this graph).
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
} from './resumable-upload';
export {
  MorphToSelect,
  type MorphToSelectProps,
  type MorphToSelectType,
  type MorphToSelectValue,
} from './MorphToSelect';
export {
  TableSelect,
  type TableSelectProps,
  type TableSelectRenderContext,
} from './TableSelect';
export {
  ModalTableSelect,
  type ModalTableSelectProps,
  type ModalTableSelectRenderContext,
} from './ModalTableSelect';
export {
  SelectableTable,
  type SelectableTableProps,
  type TableSelectColumn,
  type TableSelectLoader,
  type TableSelectPage,
  type TableSelectQuery,
  type TableSelectRow,
  type TableSelectTableConfig,
} from './selectable-table';

// Batch 3
export {
  Repeater,
  type RepeaterItemAction,
  type RepeaterItemRecord,
  type RepeaterProps,
  type RepeaterTableColumn,
} from './Repeater';
export {
  RelationshipRepeater,
  type RelationshipRepeaterProps,
} from './RelationshipRepeater';
export {
  Builder,
  type BuilderBlockDef,
  type BuilderBlockItem,
  type BuilderItemAction,
  type BuilderProps,
} from './Builder';
export { CodeEditor } from './lazy-code-editor';
export type {
  CodeEditorLanguage,
  CodeEditorProps,
  CodeEditorTheme,
} from './code-editor-types';
export { MarkdownEditor } from './lazy-markdown-editor';
export type {
  MarkdownEditorProps,
  MarkdownToolbarButton,
} from './markdown-editor-types';
export { RichEditor } from './lazy-rich-editor';
export type {
  RichEditorCustomBlockDef,
  RichEditorDocument,
  RichEditorMentionItem,
  RichEditorMentionProvider,
  RichEditorPlugin,
  RichEditorPluginTool,
  RichEditorProps,
  RichEditorTextColor,
  RichEditorToolbarButton,
  RichEditorToolbarButtonGroup,
  RichEditorToolbarItem,
} from './rich-editor-types';
export {
  ViewField,
  type CustomFieldRenderContext,
  type ViewFieldProps,
} from './ViewField';
export {
  JsField,
  type JsFieldProps,
  type JsFieldRenderContext,
} from './JsField';

export {
  ItemStateProvider,
  buildDescribedBy,
  cloneItemData,
  flattenOptions,
  isOptionGroup,
  normalizeSearchText,
  sameFieldKey,
  toBooleanValue,
  resolveDefaultLabel,
  resolveErrorList,
  type BaseFieldProps,
  type FieldError,
  type FieldHintProps,
  type FieldKey,
  type FieldOption,
  type FieldOptionGroup,
  type FieldOptionsEntry,
  type FieldSlotsProps,
  type ItemStateProviderProps,
} from './types';

export { SmoothCaret } from './SmoothCaret';
