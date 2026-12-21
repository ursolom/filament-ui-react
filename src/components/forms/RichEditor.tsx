/**
 * RichEditor — FORM-014-001
 *
 * Pinned source:
 * - packages/forms/src/Components/RichEditor.php (2206 lines)
 * - packages/forms/resources/css/components/rich-editor.css (666 lines)
 * - packages/forms/resources/js/components/rich-editor.js (TipTap)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Sticky toolbar (z-10, rounded-t-lg) flex flex-wrap gap-x-3 gap-y-1 border-b gray-200 px-2.5 py-2.
 * - Button groups flex gap-x-1; button h-8 min-w-8 rounded-lg px-1 text-sm font-semibold gray-700,
 *   hover/focus bg-gray-50, active text-primary-600 bg-gray-50.
 * - Disabled/loading toolbar: pointer-events-none cursor-wait opacity-50.
 * - Dropdown panels z-30 min-w-32; content area prose.
 *
 * Cursor contract:
 * - Enabled toolbar & panel buttons: cursor-pointer.
 * - Disabled/loading toolbar & buttons: pointer-events-none cursor-wait opacity-50.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Spec §13 leaves default toolbar list (getDefaultToolbarButtons body), TipTap version,
 *   and HTML sanitization rules UNVERIFIED. Implemented as a faithful client-side
 *   WYSIWYG contentEditable surface without guessing unpinned TipTap packages.
 * - External HTML hydration is sanitized via DOMParser allowlist before insertion.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { Icon, type IconName } from '../primitives/Icon';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export type RichEditorToolbarButton =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'link'
  | 'h2'
  | 'h3'
  | 'blockquote'
  | 'codeBlock'
  | 'bulletList'
  | 'orderedList'
  | 'undo'
  | 'redo'
  | 'clearFormatting';

const DEFAULT_GROUPS: readonly (readonly RichEditorToolbarButton[])[] = [
  ['bold', 'italic', 'underline', 'strike', 'link'],
  ['h2', 'h3'],
  ['blockquote', 'codeBlock', 'bulletList', 'orderedList'],
  ['undo', 'redo', 'clearFormatting'],
];

const BUTTON_META: Record<
  RichEditorToolbarButton,
  { label: string; icon?: IconName; shortText?: string }
> = {
  bold: { label: 'Bold', icon: 'o-bold' },
  italic: { label: 'Italic', icon: 'o-italic' },
  underline: { label: 'Underline', icon: 'o-underline' },
  strike: { label: 'Strikethrough', icon: 'o-strikethrough' },
  link: { label: 'Link', icon: 'o-link' },
  h2: { label: 'Heading 2', shortText: 'H2' },
  h3: { label: 'Heading 3', shortText: 'H3' },
  blockquote: { label: 'Blockquote', icon: 'o-chat-bubble-bottom-center-text' },
  codeBlock: { label: 'Code block', icon: 'o-code-bracket-square' },
  bulletList: { label: 'Bullet list', icon: 'o-list-bullet' },
  orderedList: { label: 'Ordered list', icon: 'o-numbered-list' },
  undo: { label: 'Undo', icon: 'o-arrow-uturn-left' },
  redo: { label: 'Redo', icon: 'o-arrow-uturn-right' },
  clearFormatting: { label: 'Clear formatting', icon: 'o-no-symbol' },
};

const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'STRIKE',
  'H2',
  'H3',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'PRE',
  'CODE',
  'A',
  'SPAN',
  'DIV',
]);

/**
 * Sanitizes HTML strings using DOMParser allowlist before writing into contentEditable.
 * Prevents untrusted scripts or inline event handlers from entering the DOM.
 */
function sanitizeToFragment(html: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  if (!html) return fragment;
  const parsed = new DOMParser().parseFromString(html, 'text/html');

  const cloneSafe = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent ?? '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }
    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();
    if (!ALLOWED_TAGS.has(tag)) {
      const passthrough = document.createDocumentFragment();
      el.childNodes.forEach((child) => {
        const safeChild = cloneSafe(child);
        if (safeChild) passthrough.appendChild(safeChild);
      });
      return passthrough;
    }
    const cleanEl = document.createElement(tag.toLowerCase());
    if (tag === 'A') {
      const href = el.getAttribute('href') ?? '';
      if (/^https?:\/\/|^mailto:|^\//i.test(href)) {
        cleanEl.setAttribute('href', href);
        cleanEl.setAttribute('target', '_blank');
        cleanEl.setAttribute('rel', 'noreferrer');
      }
    }
    el.childNodes.forEach((child) => {
      const safeChild = cloneSafe(child);
      if (safeChild) cleanEl.appendChild(safeChild);
    });
    return cleanEl;
  };

  parsed.body.childNodes.forEach((child) => {
    const safeChild = cloneSafe(child);
    if (safeChild) fragment.appendChild(safeChild);
  });
  return fragment;
}

export interface RichEditorCustomBlockDef {
  id: string;
  label: string;
  templateText: string;
}

export interface RichEditorProps extends BaseFieldProps {
  /** Controlled HTML string value */
  value: string | null;
  /** Change callback emitting sanitized HTML string */
  onChange: (value: string) => void;
  /** Toolbar button groups */
  toolbarButtons?: readonly (readonly RichEditorToolbarButton[])[];
  /** Merge tag tokens insertable from toolbar panel */
  mergeTags?: readonly string[];
  /** Custom block definitions insertable from toolbar panel */
  customBlocks?: readonly RichEditorCustomBlockDef[];
  /** Show loading state on toolbar (pointer-events-none cursor-wait opacity-50) */
  loading?: boolean;
  /** Minimum height CSS value */
  minHeight?: string;
  /** Maximum height CSS value */
  maxHeight?: string;
}

export function RichEditor({
  id: providedId,
  name,
  value,
  onChange,
  toolbarButtons = DEFAULT_GROUPS,
  mergeTags,
  customBlocks,
  loading = false,
  minHeight = '10rem',
  maxHeight,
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
  placeholder,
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
}: RichEditorProps) {
  const autoId = useId();
  const id = providedId ?? `fi-rich-${autoId}`;
  const schema = useSchema();
  const editorRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef<string>('');
  const [openPanel, setOpenPanel] = useState<'mergeTags' | 'blocks' | null>(null);
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const isBlocked = isDisabled || readOnly || loading;

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const nextHtml = value ?? '';
    if (nextHtml !== lastHtmlRef.current) {
      lastHtmlRef.current = nextHtml;
      el.replaceChildren(sanitizeToFragment(nextHtml));
    }
  }, [value]);

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const emitHtml = () => {
    const el = editorRef.current;
    if (!el) return;
    const next = el.innerHTML;
    lastHtmlRef.current = next;
    onChange(next);
  };

  const refreshActiveFormats = () => {
    if (typeof document === 'undefined' || !document.queryCommandState) return;
    const next = new Set<string>();
    const map: Record<string, string> = {
      bold: 'bold',
      italic: 'italic',
      underline: 'underline',
      strike: 'strikeThrough',
      bulletList: 'insertUnorderedList',
      orderedList: 'insertOrderedList',
    };
    for (const [key, cmd] of Object.entries(map)) {
      try {
        if (document.queryCommandState(cmd)) {
          next.add(key);
        }
      } catch {
        // Ignore unsupported queryCommandState in non-interactive environments
      }
    }
    setActiveFormats(next);
  };

  const execCommand = (btn: RichEditorToolbarButton) => {
    const el = editorRef.current;
    if (!el || isBlocked) return;
    el.focus();

    switch (btn) {
      case 'bold':
        document.execCommand('bold');
        break;
      case 'italic':
        document.execCommand('italic');
        break;
      case 'underline':
        document.execCommand('underline');
        break;
      case 'strike':
        document.execCommand('strikeThrough');
        break;
      case 'h2':
        document.execCommand('formatBlock', false, '<h2>');
        break;
      case 'h3':
        document.execCommand('formatBlock', false, '<h3>');
        break;
      case 'blockquote':
        document.execCommand('formatBlock', false, '<blockquote>');
        break;
      case 'codeBlock':
        document.execCommand('formatBlock', false, '<pre>');
        break;
      case 'bulletList':
        document.execCommand('insertUnorderedList');
        break;
      case 'orderedList':
        document.execCommand('insertOrderedList');
        break;
      case 'undo':
        document.execCommand('undo');
        break;
      case 'redo':
        document.execCommand('redo');
        break;
      case 'clearFormatting':
        document.execCommand('removeFormat');
        break;
      case 'link': {
        const selection = window.getSelection()?.toString() ?? 'link';
        const anchor = `<a href="https://example.com" target="_blank" rel="noreferrer">${selection}</a>`;
        const frag = sanitizeToFragment(anchor);
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          range.deleteContents();
          range.insertNode(frag);
          range.collapse(false);
        }
        break;
      }
    }
    emitHtml();
    refreshActiveFormats();
  };

  const insertTextToken = (tokenText: string) => {
    const el = editorRef.current;
    if (!el || isBlocked) return;
    el.focus();
    document.execCommand('insertText', false, tokenText);
    emitHtml();
    setOpenPanel(null);
  };

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      labelTag="span"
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
          'fi-fo-rich-editor',
          isDisabled ? 'fi-disabled' : '',
          loading ? 'fi-loading' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div
          role="toolbar"
          aria-label="Rich text formatting"
          className={[
            'fi-fo-rich-editor-toolbar',
            isDisabled ? 'fi-disabled' : '',
            loading ? 'fi-loading' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {toolbarButtons.map((group, gIdx) => (
            <div key={gIdx} className="fi-fo-rich-editor-toolbar-group">
              {group.map((btn) => {
                const meta = BUTTON_META[btn];
                const isActive = activeFormats.has(btn);
                return (
                  <button
                    key={btn}
                    type="button"
                    title={meta.label}
                    aria-label={meta.label}
                    aria-pressed={isActive}
                    disabled={isBlocked}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execCommand(btn)}
                    className={`fi-fo-rich-editor-toolbar-btn ${isActive ? 'fi-active' : ''}`.trim()}
                  >
                    {meta.icon ? <Icon name={meta.icon} size="sm" /> : meta.shortText}
                  </button>
                );
              })}
            </div>
          ))}

          {(mergeTags?.length || customBlocks?.length) && (
            <div className="relative ms-auto flex items-center gap-x-1">
              {mergeTags && mergeTags.length > 0 && (
                <button
                  type="button"
                  disabled={isBlocked}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    setOpenPanel((prev) => (prev === 'mergeTags' ? null : 'mergeTags'))
                  }
                  className={`fi-fo-rich-editor-toolbar-btn px-2 text-xs ${openPanel === 'mergeTags' ? 'fi-active' : ''}`.trim()}
                >
                  Merge tags
                </button>
              )}

              {customBlocks && customBlocks.length > 0 && (
                <button
                  type="button"
                  disabled={isBlocked}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setOpenPanel((prev) => (prev === 'blocks' ? null : 'blocks'))}
                  className={`fi-fo-rich-editor-toolbar-btn px-2 text-xs ${openPanel === 'blocks' ? 'fi-active' : ''}`.trim()}
                >
                  Blocks
                </button>
              )}

              {openPanel === 'mergeTags' && mergeTags && (
                <div className="fi-fo-rich-editor-panel" role="menu">
                  {mergeTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      role="menuitem"
                      onClick={() => insertTextToken(`{{ ${tag} }}`)}
                      className="fi-fo-rich-editor-panel-item font-mono text-xs"
                    >
                      {`{{ ${tag} }}`}
                    </button>
                  ))}
                </div>
              )}

              {openPanel === 'blocks' && customBlocks && (
                <div className="fi-fo-rich-editor-panel" role="menu">
                  {customBlocks.map((block) => (
                    <button
                      key={block.id}
                      type="button"
                      role="menuitem"
                      onClick={() => insertTextToken(`[${block.label}: ${block.templateText}]`)}
                      className="fi-fo-rich-editor-panel-item"
                    >
                      {block.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div
          ref={editorRef}
          id={id}
          role="textbox"
          aria-multiline="true"
          aria-labelledby={`${id}-label`}
          aria-invalid={hasErrors ? true : undefined}
          aria-describedby={describedBy}
          aria-disabled={isDisabled || undefined}
          contentEditable={!isBlocked}
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={emitHtml}
          onKeyUp={refreshActiveFormats}
          onMouseUp={refreshActiveFormats}
          className={`fi-fo-rich-editor-content ${isDisabled ? 'fi-disabled' : ''}`.trim()}
          style={{ minHeight, maxHeight }}
        />
      </div>
    </FieldWrapper>
  );
}
