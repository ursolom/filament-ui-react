/**
 * MarkdownEditor — FORM-015-001
 *
 * Pinned source:
 * - packages/forms/src/Components/MarkdownEditor.php (205 lines)
 * - packages/forms/resources/css/components/markdown-editor.css (343 lines)
 * - packages/forms/resources/js/components/markdown-editor.js
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Toolbar: flex flex-wrap gap-1 border-b gray-200 px-2.5 py-2; buttons grid size-8 rounded-lg.
 * - Editor: font-mono px-3 py-1.5; preview prose px-4 (h1 text-3xl … h6 text-sm scale).
 * - Empty preview placeholder: rounded-lg bg-gray-50 px-3 py-3 text-sm gray-500 ring-1.
 * - Focus: focus-visible ring-2 primary-600 inset on preview area.
 *
 * Cursor contract:
 * - Enabled toolbar buttons: cursor-pointer.
 * - Disabled toolbar buttons: pointer-events-none cursor-wait opacity-50.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Spec §1, §2 & §13 leave the JS editor library (EasyMDE/CodeMirror INFERRED) and
 *   full default toolbar button list UNVERIFIED. Built as a faithful client-side
 *   Markdown surface with toolbar actions and safe React-element preview (no unsafe HTML injection).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only.
 */

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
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
  | 'quote'
  | 'code'
  | 'codeBlock'
  | 'bulletList'
  | 'orderedList'
  | 'attachFiles';

const DEFAULT_TOOLBAR: readonly (readonly MarkdownToolbarButton[])[] = [
  ['bold', 'italic', 'strike', 'link'],
  ['heading', 'quote', 'code', 'codeBlock'],
  ['bulletList', 'orderedList'],
  ['attachFiles'],
];

const TOOLBAR_META: Record<MarkdownToolbarButton, { label: string; icon: IconName }> = {
  bold: { label: 'Bold', icon: 'o-bold' },
  italic: { label: 'Italic', icon: 'o-italic' },
  strike: { label: 'Strikethrough', icon: 'o-strikethrough' },
  link: { label: 'Link', icon: 'o-link' },
  heading: { label: 'Heading', icon: 'o-hashtag' },
  quote: { label: 'Blockquote', icon: 'o-chat-bubble-bottom-center-text' },
  code: { label: 'Inline code', icon: 'o-code-bracket' },
  codeBlock: { label: 'Code block', icon: 'o-code-bracket-square' },
  bulletList: { label: 'Bullet list', icon: 'o-list-bullet' },
  orderedList: { label: 'Ordered list', icon: 'o-numbered-list' },
  attachFiles: { label: 'Attach file', icon: 'o-paper-clip' },
};

export interface MarkdownEditorProps extends BaseFieldProps {
  /** Controlled markdown string */
  value: string | null;
  /** Change callback */
  onChange: (value: string) => void;
  /** Grouped toolbar buttons */
  toolbarButtons?: readonly (readonly MarkdownToolbarButton[])[];
  /** Optional local attachment handler returning inserted URL */
  onUploadAttachment?: (file: File) => Promise<string>;
  /** Minimum editor height CSS value (e.g. '10rem') */
  minHeight?: string;
  /** Maximum editor height CSS value (e.g. '24rem') */
  maxHeight?: string;
  /** Max character length constraint */
  maxLength?: number;
}

function renderInlineMarkdown(line: string, keyPrefix: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }
    const raw = match[0];
    const key = `${keyPrefix}-${idx++}`;
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(<strong key={key}>{raw.slice(2, -2)}</strong>);
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(<em key={key}>{raw.slice(1, -1)}</em>);
    } else if (raw.startsWith('~~') && raw.endsWith('~~')) {
      tokens.push(<del key={key}>{raw.slice(2, -2)}</del>);
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(<code key={key}>{raw.slice(1, -1)}</code>);
    } else if (raw.startsWith('[')) {
      const linkMatch = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const href = linkMatch[2];
        const safeHref = /^https?:\/\/|^mailto:|^\//i.test(href) ? href : '#';
        tokens.push(
          <a key={key} href={safeHref} target="_blank" rel="noreferrer">
            {linkMatch[1]}
          </a>
        );
      } else {
        tokens.push(raw);
      }
    }
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }
  return tokens;
}

function renderMarkdownPreview(source: string): ReactNode[] {
  const lines = source.split('\n');
  const nodes: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const blockLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        blockLines.push(lines[i]);
        i += 1;
      }
      nodes.push(
        <pre key={`pre-${i}`}>
          <code>{blockLines.join('\n')}</code>
        </pre>
      );
      i += 1;
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInlineMarkdown(headingMatch[2], `h-${i}`);
      if (level === 1) nodes.push(<h1 key={`h-${i}`}>{content}</h1>);
      else if (level === 2) nodes.push(<h2 key={`h-${i}`}>{content}</h2>);
      else if (level === 3) nodes.push(<h3 key={`h-${i}`}>{content}</h3>);
      else if (level === 4) nodes.push(<h4 key={`h-${i}`}>{content}</h4>);
      else if (level === 5) nodes.push(<h5 key={`h-${i}`}>{content}</h5>);
      else nodes.push(<h6 key={`h-${i}`}>{content}</h6>);
      i += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      nodes.push(<blockquote key={`bq-${i}`}>{renderInlineMarkdown(line.slice(2), `bq-${i}`)}</blockquote>);
      i += 1;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(<li key={`ul-${i}`}>{renderInlineMarkdown(lines[i].replace(/^[-*]\s+/, ''), `ul-${i}`)}</li>);
        i += 1;
      }
      nodes.push(<ul key={`ulist-${i}`}>{items}</ul>);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(<li key={`ol-${i}`}>{renderInlineMarkdown(lines[i].replace(/^\d+\.\s+/, ''), `ol-${i}`)}</li>);
        i += 1;
      }
      nodes.push(<ol key={`olist-${i}`}>{items}</ol>);
      continue;
    }

    if (line.trim() === '') {
      i += 1;
      continue;
    }

    nodes.push(<p key={`p-${i}`}>{renderInlineMarkdown(line, `p-${i}`)}</p>);
    i += 1;
  }

  return nodes;
}

export function MarkdownEditor({
  id: providedId,
  name,
  value,
  onChange,
  toolbarButtons = DEFAULT_TOOLBAR,
  onUploadAttachment,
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const text = value ?? '';

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const applySnippet = (before: string, after: string, fallback: string) => {
    const el = textareaRef.current;
    if (!el || isDisabled || readOnly) return;
    setMode('write');
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const selected = text.slice(start, end) || fallback;
    const next = `${text.slice(0, start)}${before}${selected}${after}${text.slice(end)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = start + before.length;
      el.selectionEnd = start + before.length + selected.length;
    });
  };

  const handleToolbarAction = (btn: MarkdownToolbarButton) => {
    if (isDisabled || readOnly) return;
    switch (btn) {
      case 'bold':
        applySnippet('**', '**', 'bold text');
        break;
      case 'italic':
        applySnippet('*', '*', 'italic text');
        break;
      case 'strike':
        applySnippet('~~', '~~', 'strikethrough');
        break;
      case 'link':
        applySnippet('[', '](https://example.com)', 'link text');
        break;
      case 'heading':
        applySnippet('## ', '', 'Heading');
        break;
      case 'quote':
        applySnippet('> ', '', 'Quote');
        break;
      case 'code':
        applySnippet('`', '`', 'code');
        break;
      case 'codeBlock':
        applySnippet('\n```\n', '\n```\n', 'code block');
        break;
      case 'bulletList':
        applySnippet('- ', '', 'List item');
        break;
      case 'orderedList':
        applySnippet('1. ', '', 'List item');
        break;
      case 'attachFiles':
        fileInputRef.current?.click();
        break;
    }
  };

  const handleAttachment = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (onUploadAttachment) {
      const url = await onUploadAttachment(file);
      applySnippet(`[${file.name}](`, ')', url);
    } else {
      applySnippet(`[${file.name}](`, ')', `#attachment-${encodeURIComponent(file.name)}`);
    }
  };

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
          'fi-fo-markdown-editor',
          isDisabled ? 'fi-disabled' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="sr-only"
          onChange={handleAttachment}
        />

        <div className="fi-fo-markdown-editor-toolbar" role="toolbar" aria-label="Markdown formatting">
          {toolbarButtons.map((group, gIdx) => (
            <div key={gIdx} className="fi-fo-markdown-editor-toolbar-group">
              {group.map((btn) => {
                const meta = TOOLBAR_META[btn];
                return (
                  <button
                    key={btn}
                    type="button"
                    title={meta.label}
                    aria-label={meta.label}
                    disabled={isDisabled || readOnly}
                    onClick={() => handleToolbarAction(btn)}
                    className="fi-fo-markdown-editor-toolbar-btn"
                  >
                    <Icon name={meta.icon} size="sm" />
                  </button>
                );
              })}
            </div>
          ))}

          <div className="ms-auto flex items-center gap-1">
            <button
              type="button"
              disabled={isDisabled}
              aria-pressed={mode === 'write'}
              onClick={() => setMode('write')}
              className={`fi-fo-markdown-editor-toolbar-btn w-auto px-2 text-xs font-medium ${mode === 'write' ? 'fi-active' : ''}`.trim()}
            >
              Write
            </button>
            <button
              type="button"
              disabled={isDisabled}
              aria-pressed={mode === 'preview'}
              onClick={() => setMode('preview')}
              className={`fi-fo-markdown-editor-toolbar-btn w-auto px-2 text-xs font-medium ${mode === 'preview' ? 'fi-active' : ''}`.trim()}
            >
              Preview
            </button>
          </div>
        </div>

        {mode === 'write' ? (
          <textarea
            ref={textareaRef}
            id={id}
            name={name}
            value={text}
            maxLength={maxLength}
            disabled={isDisabled}
            readOnly={readOnly}
            required={required}
            autoFocus={autofocus}
            placeholder={placeholder}
            aria-invalid={hasErrors ? true : undefined}
            aria-describedby={describedBy}
            onChange={(event) => onChange(event.target.value)}
            className="fi-fo-markdown-editor-textarea"
            style={{ minHeight, maxHeight }}
          />
        ) : (
          <div
            tabIndex={0}
            className="fi-fo-markdown-editor-preview"
            style={{ minHeight, maxHeight }}
          >
            {text.trim().length > 0 ? (
              renderMarkdownPreview(text)
            ) : (
              <div className="fi-fo-markdown-editor-preview-empty">
                Nothing to preview yet.
              </div>
            )}
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
