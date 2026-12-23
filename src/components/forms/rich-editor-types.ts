/**
 * RichEditor public types — isolated from the TipTap
 * implementation (see file-upload-types.ts for the rationale).
 */
import type { Editor, Extensions } from '@tiptap/core';
import type { IconName } from '../primitives/Icon';
import type { BaseFieldProps } from './types';

export type RichEditorToolbarButton =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'subscript'
  | 'superscript'
  | 'link'
  | 'textColor'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'paragraph'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'blockquote'
  | 'code'
  | 'codeBlock'
  | 'bulletList'
  | 'orderedList'
  | 'table'
  | 'tableAddColumnBefore'
  | 'tableAddColumnAfter'
  | 'tableDeleteColumn'
  | 'tableAddRowBefore'
  | 'tableAddRowAfter'
  | 'tableDeleteRow'
  | 'tableMergeCells'
  | 'tableSplitCell'
  | 'tableToggleHeaderRow'
  | 'tableToggleHeaderCell'
  | 'tableDelete'
  | 'attachFiles'
  | 'customBlocks'
  | 'mergeTags'
  | 'horizontalRule'
  | 'highlight'
  | 'small'
  | 'lead'
  | 'undo'
  | 'redo'
  | 'alignStart'
  | 'alignCenter'
  | 'alignEnd'
  | 'alignJustify'
  | 'grid'
  | 'gridAddColumnBefore'
  | 'gridAddColumnAfter'
  | 'gridDeleteColumn'
  | 'gridDelete'
  | 'details'
  | 'clearFormatting';

export interface RichEditorToolbarButtonGroup {
  label: string;
  buttons: readonly RichEditorToolbarButton[];
  /** Fixed trigger icon; by default the active/first button's icon is shown. */
  icon?: IconName;
  /** Show icon + text label rows instead of an icon-only menu. */
  textualButtons?: boolean;
}

export type RichEditorToolbarItem = RichEditorToolbarButton | RichEditorToolbarButtonGroup;

export interface RichEditorCustomBlockDef {
  id: string;
  label: string;
  templateText: string;
  icon?: IconName;
  group?: string;
}

export interface RichEditorTextColor {
  label: string;
  color: string;
  darkColor?: string;
}

/** TipTap JSON document (json() state) */
export type RichEditorDocument = Record<string, unknown>;

export interface RichEditorMentionItem {
  id: string;
  label: string;
}

/**
 * Mention provider (Filament MentionProvider): typing the trigger
 * character opens a suggestion list; selecting inserts a mention node
 * (span[data-id][data-label][data-char], text "@label").
 */
export interface RichEditorMentionProvider {
  /** Trigger character (default '@') */
  triggerCharacter?: string;
  /** Static items, filtered client-side by the typed query */
  items?: readonly RichEditorMentionItem[];
  /** Server search (getSearchResultsUsing()); wins over items */
  getSearchResults?: (
    search: string
  ) => Promise<readonly RichEditorMentionItem[]> | readonly RichEditorMentionItem[];
  noItemsMessage?: string;
  noSearchResultsMessage?: string;
  searchPrompt?: string;
  searchingMessage?: string;
}

export interface RichEditorPluginTool {
  id: string;
  label: string;
  icon?: IconName;
  /** Run against the TipTap editor when the tool button is clicked */
  run: (editor: Editor) => void;
  isActive?: (editor: Editor) => boolean;
}

/**
 * Plugin (Filament plugins()/tools()): TipTap extensions appended to
 * the editor plus optional toolbar tools rendered after the built-ins.
 */
export interface RichEditorPlugin {
  name?: string;
  extensions?: Extensions;
  tools?: readonly RichEditorPluginTool[];
}

export interface RichEditorProps extends BaseFieldProps {
  /**
   * Controlled value: HTML string, or a TipTap JSON document object
   * (or its JSON string) when `json` is set.
   */
  value?: string | RichEditorDocument | null;
  /** Change callback emitting HTML, or the JSON document when `json` */
  onChange?: (value: string | RichEditorDocument) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: string | RichEditorDocument | null;
  /** Store state as TipTap JSON instead of HTML (Filament json()) */
  json?: boolean;
  /** Mention providers by trigger character (Filament mentions()) */
  mentions?: readonly RichEditorMentionProvider[];
  /** TipTap extension + tool plugins (Filament plugins()/tools()) */
  plugins?: readonly RichEditorPlugin[];
  /** Toolbar button groups (Filament toolbarButtons()) */
  toolbarButtons?: readonly (readonly RichEditorToolbarItem[])[];
  /** Floating toolbars by node name; false disables (Filament floatingToolbars()) */
  floatingToolbars?: Readonly<Record<string, readonly RichEditorToolbarItem[]>> | false;
  /** Merge tags: ids, or id → label map (Filament mergeTags()) */
  mergeTags?: readonly string[] | Readonly<Record<string, string>>;
  /** Custom block definitions (Filament customBlocks()) */
  customBlocks?: readonly RichEditorCustomBlockDef[];
  /** Panel open on load: 'customBlocks' | 'mergeTags' (Filament activePanel()) */
  activePanel?: 'customBlocks' | 'mergeTags' | null;
  /** Custom blocks panel as grid (Filament customBlocksGrid()) */
  customBlocksGrid?: boolean;
  /** Search field in custom blocks panel (Filament searchableCustomBlocks()) */
  searchableCustomBlocks?: boolean;
  /** Keep toolbar visible while scrolling (Filament stickyToolbar()) */
  stickyToolbar?: boolean;
  /** Keep panels visible while scrolling (Filament stickyPanels()) */
  stickyPanels?: boolean;
  /** Sticky offset CSS length (Filament stickyOffset()) */
  stickyOffset?: string;
  /** Text color palette: name → hex or {label,color,darkColor} (Filament textColors()) */
  textColors?: Readonly<Record<string, string | RichEditorTextColor>>;
  /** Allow custom colors in the text color modal (Filament customTextColors()) */
  customTextColors?: boolean;
  /** Allow drag-resizing images (Filament resizableImages()) */
  resizableImages?: boolean;
  /** Attachment upload hook; resolves to the inserted image URL */
  onUploadAttachment?: (file: File) => Promise<string>;
  /** Accepted attachment MIME types (default png/jpeg/gif/webp) */
  fileAttachmentsAcceptedFileTypes?: readonly string[];
  /** Max attachment size in KB (default 12288) */
  fileAttachmentsMaxSize?: number;
  /** Allowed link protocols (Filament linkProtocols()) */
  linkProtocols?: readonly string[];
  /** Show loading state on toolbar (pointer-events-none cursor-wait opacity-50) */
  loading?: boolean;
  /** Minimum height CSS value; null → intrinsic 3rem */
  minHeight?: string | null;
  /** Maximum height CSS value; null removes the cap */
  maxHeight?: string | null;
}
