/**
 * MarkdownEditor — FORM-015-001
 *
 * Rebuilt to match Filament production (pinned source read as text):
 * - packages/forms/src/Components/MarkdownEditor.php
 *   getDefaultToolbarButtons(): [['bold','italic','strike','link'],['heading'],
 *   ['blockquote','codeBlock','bulletList','orderedList'],['table','attachFiles'],
 *   ['undo','redo']] (attachFiles only when file attachments enabled, default true).
 *   Disabled state renders static sanitized prose (fi-disabled + fi-prose,
 *   placeholder span when empty) — no toolbar, no textarea.
 * - packages/forms/resources/js/components/markdown-editor.js
 *   EasyMDE over CodeMirror 5: autoDownloadFontAwesome:false, autoRefresh:true,
 *   spellChecker:false, previewImagesInEditor:true, statusbar hidden by CSS,
 *   shortcuts togglePreview/toggleSideBySide disabled (Filament has NO
 *   write/preview tabs, side-by-side preview or fullscreen toolbar button),
 *   imageAccept png/jpeg/gif/avif/webp, drag-and-drop image upload through
 *   uploadFileAttachmentUsing with accepted-types / max-size validation.
 *   Toolbar buttons map to EasyMDE actions with names bold/italic/strikethrough/
 *   link/heading/quote/code/unordered-list/ordered-list/table/upload-image/
 *   undo/redo, groups separated by '|'.
 * - packages/forms/resources/css/components/markdown-editor.css
 *   Toolbar flex flex-wrap gap-1 border-b gray-200 px-2.5 py-2; buttons grid
 *   size-8 rounded-lg, icon size-5 gray-700 (dark gray-300), active bg-gray-50
 *   (dark white/5) + primary-600 (dark primary-400) icon; CodeMirror px-4,
 *   lines py-3, font-mono; heading scale h1 text-3xl … h6 text-sm in-editor;
 *   disabled block rounded-lg bg-gray-50 px-3 py-3 text-sm gray-500 ring-1.
 * - packages/forms/docs/11-markdown-editor.md — minHeight default 10rem
 *   (null → 3rem), fileAttachmentsAcceptedFileTypes default png/jpeg/gif/webp,
 *   fileAttachmentsMaxSize default 12288 KB.
 * - Upstream libs (root package.json): easymde ^2.18.0, codemirror ^5.65.8.
 *   Installed pinned: easymde@2.18.0 (pulls codemirror 5.x).
 *
 * Cursor contract: enabled toolbar buttons cursor-pointer; read-only toolbar
 * is inert. Icons via @heroicons/react only (injected into EasyMDE's toolbar
 * buttons, which Filament fills with size-5 mask icons). Tokens only.
 */

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import EasyMDE from 'easymde';
import 'easymde/dist/easymde.min.css';
import { Icon, type IconName } from '../primitives/Icon';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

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

const DEFAULT_TOOLBAR: readonly (readonly MarkdownToolbarButton[])[] = [
  ['bold', 'italic', 'strike', 'link'],
  ['heading'],
  ['blockquote', 'codeBlock', 'bulletList', 'orderedList'],
  ['table', 'attachFiles'],
  ['undo', 'redo'],
];

interface ToolbarButtonDef {
  /** EasyMDE button name (becomes its CSS class, as in Filament). */
  name: string;
  action: (editor: EasyMDE) => void;
  title: string;
  icon: IconName;
}

const TOOLBAR_DEFS: Record<string, ToolbarButtonDef> = {
  bold: { name: 'bold', action: EasyMDE.toggleBold, title: 'Bold', icon: 'bold' },
  italic: { name: 'italic', action: EasyMDE.toggleItalic, title: 'Italic', icon: 'italic' },
  strike: {
    name: 'strikethrough',
    action: EasyMDE.toggleStrikethrough,
    title: 'Strikethrough',
    icon: 'strikethrough',
  },
  link: { name: 'link', action: EasyMDE.drawLink, title: 'Link', icon: 'link' },
  heading: {
    name: 'heading',
    action: EasyMDE.toggleHeadingSmaller,
    title: 'Heading',
    icon: 'o-hashtag',
  },
  blockquote: {
    name: 'quote',
    action: EasyMDE.toggleBlockquote,
    title: 'Blockquote',
    icon: 'chat-bubble-bottom-center-text',
  },
  codeBlock: {
    name: 'code',
    action: EasyMDE.toggleCodeBlock,
    title: 'Code block',
    icon: 'code-bracket',
  },
  bulletList: {
    name: 'unordered-list',
    action: EasyMDE.toggleUnorderedList,
    title: 'Bullet list',
    icon: 'list-bullet',
  },
  orderedList: {
    name: 'ordered-list',
    action: EasyMDE.toggleOrderedList,
    title: 'Ordered list',
    icon: 'numbered-list',
  },
  table: { name: 'table', action: EasyMDE.drawTable, title: 'Table', icon: 'table-cells' },
  attachFiles: {
    name: 'upload-image',
    action: EasyMDE.drawUploadedImage,
    title: 'Attach files',
    icon: 'photo',
  },
  undo: { name: 'undo', action: EasyMDE.undo, title: 'Undo', icon: 'arrow-uturn-left' },
  redo: { name: 'redo', action: EasyMDE.redo, title: 'Redo', icon: 'arrow-uturn-right' },
};

function normalizeButton(btn: MarkdownToolbarButton): string {
  if (btn === 'quote') return 'blockquote';
  if (btn === 'code') return 'codeBlock';
  return btn;
}

const SAFE_HREF = /^(?:https?:\/\/|mailto:|tel:|\/|#)/i;

function renderInlineMarkdown(line: string, keyPrefix: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern =
    /(!\[[^\]]*\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) tokens.push(line.slice(lastIndex, match.index));
    const raw = match[0];
    const key = `${keyPrefix}-${idx++}`;
    if (raw.startsWith('![')) {
      const m = raw.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (m && SAFE_HREF.test(m[2])) tokens.push(<img key={key} src={m[2]} alt={m[1]} />);
      else tokens.push(raw);
    } else if (
      (raw.startsWith('**') && raw.endsWith('**')) ||
      (raw.startsWith('__') && raw.endsWith('__'))
    ) {
      tokens.push(<strong key={key}>{raw.slice(2, -2)}</strong>);
    } else if (
      (raw.startsWith('*') && raw.endsWith('*')) ||
      (raw.startsWith('_') && raw.endsWith('_'))
    ) {
      tokens.push(<em key={key}>{raw.slice(1, -1)}</em>);
    } else if (raw.startsWith('~~')) {
      tokens.push(<del key={key}>{raw.slice(2, -2)}</del>);
    } else if (raw.startsWith('`')) {
      tokens.push(<code key={key}>{raw.slice(1, -1)}</code>);
    } else if (raw.startsWith('[')) {
      const m = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        tokens.push(
          <a key={key} href={SAFE_HREF.test(m[2]) ? m[2] : '#'} target="_blank" rel="noreferrer">
            {renderInlineMarkdown(m[1], key)}
          </a>,
        );
      } else tokens.push(raw);
    }
    lastIndex = match.index + raw.length;
  }
  if (lastIndex < line.length) tokens.push(line.slice(lastIndex));
  return tokens;
}

/** Safe React-element markdown rendering for the disabled (static prose) state. */
function renderMarkdown(source: string): ReactNode[] {
  const lines = source.split('\n');
  const nodes: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const block: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) block.push(lines[i++]);
      nodes.push(
        <pre key={`pre-${i}`}>
          <code>{block.join('\n')}</code>
        </pre>,
      );
      i += 1;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const content = renderInlineMarkdown(heading[2], `h-${i}`);
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      nodes.push(<Tag key={`h-${i}`}>{content}</Tag>);
      i += 1;
      continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      nodes.push(<hr key={`hr-${i}`} />);
      i += 1;
      continue;
    }
    // Table: header row followed by a --- separator row.
    if (
      line.trim().startsWith('|') &&
      i + 1 < lines.length &&
      /^\|?[\s:|-]+\|?$/.test(lines[i + 1]) &&
      lines[i + 1].includes('-')
    ) {
      const splitRow = (row: string) =>
        row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
      const header = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(splitRow(lines[i++]));
      nodes.push(
        <table key={`table-${i}`}>
          <thead>
            <tr>
              {header.map((cell, c) => (
                <th key={c}>{renderInlineMarkdown(cell, `th-${i}-${c}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}>{renderInlineMarkdown(cell, `td-${i}-${r}-${c}`)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>,
      );
      continue;
    }
    if (line.startsWith('> ')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) quote.push(lines[i++].slice(2));
      nodes.push(
        <blockquote key={`bq-${i}`}>
          {quote.map((q, qIdx) => (
            <p key={qIdx}>{renderInlineMarkdown(q, `bq-${i}-${qIdx}`)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }
    if (/^[-*+]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
        const raw = lines[i].replace(/^[-*+]\s+/, '');
        const task = raw.match(/^\[( |x|X)\]\s+(.*)$/);
        items.push(
          <li key={`ul-${i}`}>
            {task ? (
              <>
                <input type="checkbox" checked={task[1].toLowerCase() === 'x'} disabled readOnly />{' '}
                {renderInlineMarkdown(task[2], `ul-${i}`)}
              </>
            ) : (
              renderInlineMarkdown(raw, `ul-${i}`)
            )}
          </li>,
        );
        i += 1;
      }
      nodes.push(<ul key={`ulist-${i}`}>{items}</ul>);
      continue;
    }
    if (/^\d+[.)]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i])) {
        items.push(
          <li key={`ol-${i}`}>
            {renderInlineMarkdown(lines[i].replace(/^\d+[.)]\s+/, ''), `ol-${i}`)}
          </li>,
        );
        i += 1;
      }
      nodes.push(<ol key={`olist-${i}`}>{items}</ol>);
      continue;
    }
    if (line.trim() === '') {
      i += 1;
      continue;
    }
    const para: string[] = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,6}\s|>|```|[-*+]\s|\d+[.)]\s|\|)/.test(lines[i])
    ) {
      para.push(lines[i++]);
    }
    nodes.push(<p key={`p-${i}`}>{renderInlineMarkdown(para.join(' '), `p-${i}`)}</p>);
  }
  return nodes;
}

export interface MarkdownEditorProps extends BaseFieldProps {
  /** Controlled markdown string */
  value: string | null;
  /** Change callback */
  onChange: (value: string) => void;
  /** Grouped toolbar buttons (Filament toolbarButtons()) */
  toolbarButtons?: readonly (readonly MarkdownToolbarButton[])[];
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
}

export function MarkdownEditor({
  id: providedId,
  name,
  value,
  onChange,
  toolbarButtons = DEFAULT_TOOLBAR,
  onUploadAttachment,
  fileAttachmentsAcceptedFileTypes,
  fileAttachmentsMaxSize = 12288,
  minHeight = '10rem',
  maxHeight,
  maxLength,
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
  autofocus = false,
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
}: MarkdownEditorProps) {
  const autoId = useId();
  const id = providedId ?? `fi-md-${autoId}`;
  const schema = useSchema();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editorRef = useRef<EasyMDE | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const uploadRef = useRef(onUploadAttachment);
  uploadRef.current = onUploadAttachment;
  const valueRef = useRef(value ?? '');
  valueRef.current = value ?? '';

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const toolbarKey = JSON.stringify(toolbarButtons);
  const acceptedTypesKey = JSON.stringify(fileAttachmentsAcceptedFileTypes ?? null);

  useEffect(() => {
    if (isDisabled || !textareaRef.current) return;
    const groups = JSON.parse(toolbarKey) as MarkdownToolbarButton[][];
    const acceptedTypes = JSON.parse(acceptedTypesKey) as string[] | null;
    const canAttachFiles = groups.some((group) =>
      group.some((btn) => normalizeButton(btn) === 'attachFiles'),
    );

    // Filament getToolbar(): buttons per group, '|' separator between groups.
    const toolbar: ('|' | EasyMDE.ToolbarIcon)[] = [];
    groups.forEach((group) => {
      group.forEach((btn) => {
        const def = TOOLBAR_DEFS[normalizeButton(btn)];
        if (def) {
          toolbar.push({
            name: def.name,
            action: def.action,
            className: def.name,
            title: def.title,
          });
        }
      });
      if (group.length > 0) toolbar.push('|');
    });
    if (toolbar[toolbar.length - 1] === '|') toolbar.pop();

    const editor = new EasyMDE({
      autoDownloadFontAwesome: false,
      autoRefresh: true,
      autofocus,
      element: textareaRef.current,
      imageAccept: 'image/png, image/jpeg, image/gif, image/avif, image/webp',
      imageUploadFunction: (file, onSuccess, onError) => {
        if (acceptedTypes && !acceptedTypes.includes(file.type)) {
          onError(`File type not accepted. Accepted types: ${acceptedTypes.join(', ')}`);
          return;
        }
        if (fileAttachmentsMaxSize && file.size > fileAttachmentsMaxSize * 1024) {
          onError(`File is too large. Maximum size: ${fileAttachmentsMaxSize} KB`);
          return;
        }
        const upload = uploadRef.current;
        if (upload) {
          upload(file).then(onSuccess, () => onError('Upload failed'));
        } else {
          // No backend hook supplied: insert a local object URL so attach /
          // drag-and-drop still works in the gallery and local demos.
          onSuccess(URL.createObjectURL(file));
        }
      },
      initialValue: valueRef.current,
      maxHeight: maxHeight ?? undefined,
      minHeight: minHeight ?? '3rem',
      placeholder,
      previewImagesInEditor: true,
      shortcuts: {
        togglePreview: null,
        toggleSideBySide: null,
      },
      spellChecker: false,
      status: [{ className: 'upload-image', defaultValue: '' } as never],
      toolbar,
      uploadImage: canAttachFiles,
    });
    editorRef.current = editor;

    // Filament fills toolbar buttons with size-5 icons via CSS masks;
    // inject the equivalent Heroicons instead.
    const iconRoots: Root[] = [];
    const container = textareaRef.current.parentElement;
    container?.querySelectorAll<HTMLButtonElement>('.editor-toolbar button').forEach((button) => {
      const def = Object.values(TOOLBAR_DEFS).find((d) => button.classList.contains(d.name));
      if (!def) return;
      button.setAttribute('aria-label', def.title);
      const root = createRoot(button);
      root.render(<Icon name={def.icon} />);
      iconRoots.push(root);
    });

    const inputField = editor.codemirror.getInputField();
    if (label) inputField.setAttribute('aria-label', String(label));
    if (describedBy) inputField.setAttribute('aria-describedby', describedBy);
    if (hasErrors) inputField.setAttribute('aria-invalid', 'true');
    editor.codemirror.setOption('direction', document.documentElement?.dir === 'rtl' ? 'rtl' : 'ltr');
    if (readOnly) editor.codemirror.setOption('readOnly', 'nocursor');

    let applyingExternal = false;
    const handleChange = () => {
      if (applyingExternal) return;
      let next = editor.value();
      if (maxLength !== undefined && next.length > maxLength) {
        next = next.slice(0, maxLength);
        applyingExternal = true;
        const cursor = editor.codemirror.getCursor();
        editor.value(next);
        editor.codemirror.setCursor(cursor);
        applyingExternal = false;
      }
      if (next !== valueRef.current) onChangeRef.current(next);
    };
    editor.codemirror.on('change', handleChange);

    return () => {
      editor.codemirror.off('change', handleChange);
      iconRoots.forEach((root) => root.unmount());
      editor.cleanup();
      editor.toTextArea();
      editorRef.current = null;
    };
    // Re-create only when the editor's structural config changes; value,
    // onChange and upload hook are read through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDisabled, toolbarKey, acceptedTypesKey, fileAttachmentsMaxSize, minHeight, maxHeight, placeholder, readOnly]);

  // Apply external value changes without echoing the editor's own input.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const next = value ?? '';
    if (next !== editor.value()) editor.value(next);
  }, [value]);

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
      {isDisabled ? (
        <div
          id={id}
          role="group"
          aria-labelledby={`${id}-label`}
          aria-describedby={describedBy}
          tabIndex={maxHeight ? 0 : undefined}
          className="fi-fo-markdown-editor fi-disabled fi-prose"
          style={
            {
              '--min-height': minHeight ?? undefined,
              '--max-height': maxHeight ?? undefined,
            } as React.CSSProperties
          }
        >
          {(value ?? '').trim() ? (
            renderMarkdown(value ?? '')
          ) : (
            <span className="fi-fo-markdown-editor-placeholder">{placeholder}</span>
          )}
        </div>
      ) : (
        <div
          id={id}
          role="group"
          aria-labelledby={`${id}-label`}
          className={[
            'fi-fo-markdown-editor',
            readOnly ? 'fi-readonly' : '',
            hasErrors ? 'fi-invalid' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <textarea ref={textareaRef} name={name} hidden />
        </div>
      )}
    </FieldWrapper>
  );
}
