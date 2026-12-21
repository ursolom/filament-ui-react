/**
 * CodeEditor — FORM-016-001
 *
 * Pinned source:
 * - packages/forms/src/Components/CodeEditor.php (109 lines)
 * - packages/forms/resources/css/components/code-editor.css
 * - packages/forms/resources/js/components/code-editor.js (CodeMirror 6)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-fo-code-editor overflow-hidden > .cm-editor (gutters + scroller min-h-48 / 192px).
 * - Gutters: bg-gray-100/dark gray-950, border-e gray-300/dark gray-800;
 *   active line gutter bg-gray-200/dark gray-800; line numbers ms-1 rounded-s-md.
 * - Disabled: active-line highlights transparent.
 * - Language enum: cpp, css, go, html, java, javascript, json, markdown, php, python, sql, xml, yaml.
 * - CanWrap: wrap() toggle.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Spec §13 leaves CodeMirror 6 theme, tab size, line-number defaults, and exact
 *   @codemirror/* extension packages/versions unverified. Implemented as a faithful
 *   client-side editor surface without guessing unpinned CodeMirror packages.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import {
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type UIEvent,
} from 'react';
import { Badge } from '../primitives/Badge';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export type CodeEditorLanguage =
  | 'cpp'
  | 'css'
  | 'go'
  | 'html'
  | 'java'
  | 'javascript'
  | 'json'
  | 'markdown'
  | 'php'
  | 'python'
  | 'sql'
  | 'xml'
  | 'yaml';

export interface CodeEditorProps extends BaseFieldProps {
  /** Controlled source code string */
  value: string | null;
  /** Change callback */
  onChange: (value: string) => void;
  /** Language identifier (metadata badge + TODO-VERIFY syntax highlighting) */
  language?: CodeEditorLanguage;
  /** Wrap long lines (default false) */
  wrap?: boolean;
  /** Number of spaces inserted on Tab (default 2 — TODO-VERIFY) */
  tabSize?: number;
}

export function CodeEditor({
  id: providedId,
  name,
  value,
  onChange,
  language,
  wrap = false,
  tabSize = 2,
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
}: CodeEditorProps) {
  const autoId = useId();
  const id = providedId ?? `fi-code-${autoId}`;
  const schema = useSchema();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [activeLine, setActiveLine] = useState(1);

  const text = value ?? '';
  const lineCount = useMemo(() => Math.max(1, text.split('\n').length), [text]);
  const lineNumbers = useMemo(
    () => Array.from({ length: lineCount }, (_, idx) => idx + 1),
    [lineCount]
  );

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const updateActiveLine = (target: HTMLTextAreaElement) => {
    const pos = target.selectionStart ?? 0;
    const line = target.value.slice(0, pos).split('\n').length;
    setActiveLine(line);
  };

  const handleScroll = (event: UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = event.currentTarget.scrollTop;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Tab' && !isDisabled && !readOnly) {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const indent = ' '.repeat(Math.max(1, tabSize));
      const next = `${text.slice(0, start)}${indent}${text.slice(end)}`;
      onChange(next);
      window.requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + indent.length;
          textareaRef.current.selectionEnd = start + indent.length;
        }
      });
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
          'fi-fo-code-editor',
          isDisabled ? 'fi-disabled fi-fo-code-editor-disabled' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="fi-fo-code-editor-header">
          <div className="flex items-center gap-2">
            {language ? (
              <Badge size="xs" color="gray">
                {language}
              </Badge>
            ) : (
              <span>Plain text</span>
            )}
            <span>{wrap ? 'Wrap: on' : 'Wrap: off'}</span>
          </div>
          <span>Ln {activeLine} · {lineCount} lines</span>
        </div>

        <div className="cm-editor" dir="ltr">
          <div className="cm-scroller">
            <div ref={gutterRef} aria-hidden="true" className="cm-gutters">
              {lineNumbers.map((num) => (
                <div
                  key={num}
                  className={`cm-gutterElement ${!isDisabled && num === activeLine ? 'cm-activeLineGutter' : ''}`.trim()}
                >
                  {num}
                </div>
              ))}
            </div>

            <textarea
              ref={textareaRef}
              id={id}
              name={name}
              value={text}
              disabled={isDisabled}
              readOnly={readOnly}
              required={required}
              autoFocus={autofocus}
              placeholder={placeholder}
              spellCheck={false}
              wrap={wrap ? 'soft' : 'off'}
              aria-invalid={hasErrors ? true : undefined}
              aria-describedby={describedBy}
              onChange={(event) => {
                onChange(event.target.value);
                updateActiveLine(event.target);
              }}
              onClick={(event) => updateActiveLine(event.currentTarget)}
              onKeyUp={(event) => updateActiveLine(event.currentTarget)}
              onScroll={handleScroll}
              onKeyDown={handleKeyDown}
              className="cm-content"
            />
          </div>
        </div>
      </div>
    </FieldWrapper>
  );
}
