/**
 * MarkdownEditor public types — isolated from the EasyMDE
 * implementation (see file-upload-types.ts for the rationale).
 */
import type { BaseFieldProps } from './types';

export type MarkdownToolbarButton =
  | 'bold'
  | 'italic'
  | 'strike'
  | 'link'
  | 'heading'
  | 'blockquote'
  | 'codeBlock'
  | 'bulletList'
  | 'orderedList'
  | 'table'
  | 'attachFiles'
  | 'undo'
  | 'redo'
  /** @deprecated Pre-rebuild alias for 'blockquote'. */
  | 'quote'
  /** @deprecated Pre-rebuild alias for 'codeBlock'. */
  | 'code';

export interface MarkdownEditorProps extends BaseFieldProps {
  /** Controlled markdown string */
  value?: string | null;
  /** Change callback */
  onChange?: (value: string) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: string | null;
  /** Grouped toolbar buttons (Filament toolbarButtons()) */
  toolbarButtons?: readonly (readonly MarkdownToolbarButton[])[];
  /** Buttons removed from the toolbar (disableToolbarButtons()) */
  disableToolbarButtons?: readonly MarkdownToolbarButton[];
  /** Buttons added back / ensured present (enableToolbarButtons()) */
  enableToolbarButtons?: readonly MarkdownToolbarButton[];
  /** Attachment upload hook; resolves to the inserted image URL */
  onUploadAttachment?: (file: File) => Promise<string>;
  /** Accepted attachment MIME types (Filament fileAttachmentsAcceptedFileTypes()) */
  fileAttachmentsAcceptedFileTypes?: readonly string[];
  /** Max attachment size in KB (Filament fileAttachmentsMaxSize(), default 12288) */
  fileAttachmentsMaxSize?: number;
  /** Minimum editor height CSS value; null → 3rem (Filament minHeight(null)) */
  minHeight?: string | null;
  /** Maximum editor height CSS value; null removes the cap */
  maxHeight?: string | null;
  /** Max character length constraint */
  maxLength?: number;
  /**
   * EasyMDE rendering config for preview HTML. Upstream passes none, so
   * EasyMDE defaults apply (singleLineBreaks: true → marked breaks).
   */
  renderingConfig?: {
    singleLineBreaks?: boolean;
    codeSyntaxHighlighting?: boolean;
    sanitizerFunction?: (html: string) => string;
    markedOptions?: Record<string, unknown>;
  };
  /** Custom preview renderer (EasyMDE previewRender) */
  previewRender?: (plainText: string) => string;
  /**
   * Setup hook called with the EasyMDE instance after creation
   * (Filament setUpUsing()); return a cleanup to run on unmount.
   */
  onSetup?: (editor: unknown) => void | (() => void);
}
