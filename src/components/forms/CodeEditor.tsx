/**
 * CodeEditor — FORM-016-001
 *
 * Syntax-highlighted code editing field powered by CodeMirror 6,
 * with language selection, line wrapping and dark-theme support
 * matching Filament's production behaviour.
 *
 * Pinned source (5a081a5):
 * - packages/forms/src/Components/CodeEditor.php
 * - packages/forms/resources/css/components/code-editor.css
 * - packages/forms/resources/js/components/code-editor.js
 *
 * Real CodeMirror 6, mirroring upstream code-editor.js:
 * basicSetup + indentWithTab, language compartment (13-language
 * enum), theme compartment (oneDark while <html> has .dark,
 * live-reconfigured by MutationObserver), wrap via
 * EditorView.lineWrapping, disabled via EditorState.readOnly +
 * EditorView.editable(false), aria-label / aria-describedby /
 * aria-invalid on the content element, external state changes
 * replace the doc, doc changes emit the full string.
 *
 * basicSetup is spelled out from its @codemirror/* parts (the
 * exact composition of codemirror's basicSetup) instead of the
 * `codemirror` meta-package, so lineNumbers / tabSize can be
 * reconfigured through compartments; defaults are upstream's.
 *
 * No placeholder / height / autoresize setter exists upstream:
 * the scroller is min-h-48 (192px, code-editor.css) and grows
 * with the document. `placeholder` (BaseFieldProps) maps to
 * CodeMirror's placeholder extension, `readOnly` to
 * EditorState.readOnly while staying focusable/selectable
 * (disabled additionally turns editing off, as upstream), and
 * `theme` / `lineNumbers` are opt-outs whose defaults match
 * upstream.
 *
 * This module is only reached through lazy-code-editor.tsx, so
 * @codemirror/* stays out of initial bundles and independent
 * of the other editors.
 */

import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { css } from '@codemirror/lang-css';
import { go } from '@codemirror/lang-go';
import { html } from '@codemirror/lang-html';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { php } from '@codemirror/lang-php';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { xml } from '@codemirror/lang-xml';
import { yaml } from '@codemirror/lang-yaml';
import {
  bracketMatching,
  defaultHighlightStyle,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';
import { lintKeymap } from '@codemirror/lint';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import {
  Annotation,
  Compartment,
  EditorState,
  type Extension,
  type Transaction,
} from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  crosshairCursor,
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers as lineNumbersGutter,
  placeholder as placeholderExtension,
  rectangularSelection,
  type ViewUpdate,
} from '@codemirror/view';
import { useEffect, useId, useRef, useState } from 'react';
import { resolveDisabled, useSchema, useSchemaField } from '../schemas/schema';
import type { CodeEditorLanguage, CodeEditorProps } from './code-editor-types';
import { FieldWrapper } from './FieldWrapper';
import {
  buildDescribedBy,
  resolveDefaultLabel,
  useFieldErrors,
} from './types';

export type {
  CodeEditorLanguage,
  CodeEditorProps,
  CodeEditorTheme,
} from './code-editor-types';

/** Marks doc replacements coming from the controlled value, so the
 * update listener does not echo them back through onChange. */
const externalChange = Annotation.define<boolean>();

const languageExtensions: Record<CodeEditorLanguage, () => Extension> = {
  cpp,
  css,
  go,
  html,
  java,
  javascript,
  json,
  markdown,
  php,
  python,
  sql,
  xml,
  yaml,
};

/** @internal Language extension for the enum value (upstream map). */
export function codeEditorLanguageExtension(
  language: CodeEditorLanguage | undefined,
): Extension {
  return language ? languageExtensions[language]() : [];
}

/** @internal Whether the one-dark theme applies. */
export function codeEditorIsDark(
  theme: CodeEditorProps['theme'],
  htmlHasDarkClass: boolean,
): boolean {
  return theme === 'dark' || (theme !== 'light' && htmlHasDarkClass);
}

/**
 * @internal Minimal single change turning `before` into `after`
 * (common prefix/suffix trimmed), so an external value update
 * keeps the cursor/selection mapped instead of resetting it the
 * way upstream's whole-doc replacement does.
 */
export function codeEditorDiffChange(
  before: string,
  after: string,
): { from: number; to: number; insert: string } | null {
  if (before === after) return null;
  let from = 0;
  const maxPrefix = Math.min(before.length, after.length);
  while (from < maxPrefix && before[from] === after[from]) from += 1;
  let beforeEnd = before.length;
  let afterEnd = after.length;
  while (
    beforeEnd > from &&
    afterEnd > from &&
    before[beforeEnd - 1] === after[afterEnd - 1]
  ) {
    beforeEnd -= 1;
    afterEnd -= 1;
  }
  return { from, to: beforeEnd, insert: after.slice(from, afterEnd) };
}

/** @internal Transaction applying an external value, if it differs. */
export function codeEditorExternalTransaction(
  state: EditorState,
  next: string,
): Transaction | null {
  const change = codeEditorDiffChange(state.doc.toString(), next);
  if (!change) return null;
  return state.update({
    changes: change,
    annotations: externalChange.of(true),
  });
}

/**
 * @internal Doc-change emission: user edits emit the full string;
 * external replacements and non-doc updates never do.
 */
export function codeEditorHandleUpdate(
  update: Pick<ViewUpdate, 'docChanged' | 'state' | 'transactions'>,
  emit: (value: string) => void,
): void {
  if (!update.docChanged) return;
  if (update.transactions.some((tr) => tr.annotation(externalChange))) return;
  emit(update.state.doc.toString());
}

/** codemirror basicSetup, spelled out (see header). */
function basicSetupExtensions(): Extension {
  return [
    highlightActiveLineGutter(),
    highlightSpecialChars(),
    history(),
    foldGutter(),
    drawSelection(),
    dropCursor(),
    EditorState.allowMultipleSelections.of(true),
    indentOnInput(),
    syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
    bracketMatching(),
    closeBrackets(),
    autocompletion(),
    rectangularSelection(),
    crosshairCursor(),
    highlightActiveLine(),
    highlightSelectionMatches(),
    keymap.of([
      ...closeBracketsKeymap,
      ...defaultKeymap,
      ...searchKeymap,
      ...historyKeymap,
      ...foldKeymap,
      ...completionKeymap,
      ...lintKeymap,
    ]),
  ];
}

export function CodeEditor({
  id: providedId,
  name,
  value: valueProp,
  onChange: onChangeProp,
  defaultValue,
  language,
  wrap = false,
  theme = 'auto',
  lineNumbers = true,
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
  const [boundValue, setBoundValue] = useSchemaField<string | null>(
    name,
    valueProp,
    onChangeProp ? (next) => onChangeProp(next ?? '') : undefined,
    defaultValue,
  );
  const text = boundValue ?? '';

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const errors = useFieldErrors(name, error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });
  const ariaLabel =
    typeof label === 'string' && label ? label : resolveDefaultLabel(name);

  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const compartmentsRef = useRef<{
    accessibility: Compartment;
    editable: Compartment;
    language: Compartment;
    lineNumbers: Compartment;
    placeholder: Compartment;
    tabSize: Compartment;
    theme: Compartment;
    wrap: Compartment;
  } | null>(null);
  if (!compartmentsRef.current) {
    compartmentsRef.current = {
      accessibility: new Compartment(),
      editable: new Compartment(),
      language: new Compartment(),
      lineNumbers: new Compartment(),
      placeholder: new Compartment(),
      tabSize: new Compartment(),
      theme: new Compartment(),
      wrap: new Compartment(),
    };
  }
  const compartments = compartmentsRef.current;

  // Latest callbacks/values for the once-created editor view.
  const emitRef = useRef<(value: string) => void>(() => {});
  emitRef.current = (next) => setBoundValue(next);
  const initialTextRef = useRef(text);
  const initialConfigRef = useRef({
    ariaLabel,
    describedBy,
    hasErrors,
    isDisabled,
    language,
    lineNumbers,
    placeholder,
    readOnly,
    required,
    tabSize,
    theme,
    wrap,
  });

  const [htmlDark, setHtmlDark] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark'),
  );
  useEffect(() => {
    if (theme !== 'auto') return;
    const sync = () =>
      setHtmlDark(document.documentElement.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, [theme]);
  const isDark = codeEditorIsDark(theme, htmlDark);

  const accessibilityExtension = (): Extension =>
    EditorView.contentAttributes.of({
      id,
      'aria-label': ariaLabel,
      ...(describedBy ? { 'aria-describedby': describedBy } : {}),
      ...(hasErrors ? { 'aria-invalid': 'true' } : {}),
      ...(required && !isDisabled ? { 'aria-required': 'true' } : {}),
      ...(readOnly && !isDisabled ? { 'aria-readonly': 'true' } : {}),
    });
  const editableExtension = (): Extension => [
    EditorState.readOnly.of(isDisabled || readOnly),
    EditorView.editable.of(!isDisabled),
  ];
  const tabSizeExtension = (): Extension => [
    EditorState.tabSize.of(Math.max(1, tabSize)),
    indentUnit.of(' '.repeat(Math.max(1, tabSize))),
  ];

  // Create the view once; every later prop change reconfigures a
  // compartment or dispatches a doc change (effects below), so
  // the editor instance, history and selection survive updates.
  useEffect(() => {
    if (!hostRef.current) return;
    const initial = initialConfigRef.current;
    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: initialTextRef.current,
        extensions: [
          // First, so the line-number gutter precedes the fold
          // gutter inside basicSetup (upstream gutter order).
          compartments.lineNumbers.of(
            initial.lineNumbers ? lineNumbersGutter() : [],
          ),
          basicSetupExtensions(),
          compartments.accessibility.of(
            EditorView.contentAttributes.of({
              id,
              'aria-label': initial.ariaLabel,
              ...(initial.describedBy
                ? { 'aria-describedby': initial.describedBy }
                : {}),
              ...(initial.hasErrors ? { 'aria-invalid': 'true' } : {}),
              ...(initial.required && !initial.isDisabled
                ? { 'aria-required': 'true' }
                : {}),
              ...(initial.readOnly && !initial.isDisabled
                ? { 'aria-readonly': 'true' }
                : {}),
            }),
          ),
          keymap.of([indentWithTab]),
          compartments.wrap.of(initial.wrap ? EditorView.lineWrapping : []),
          compartments.editable.of([
            EditorState.readOnly.of(initial.isDisabled || initial.readOnly),
            EditorView.editable.of(!initial.isDisabled),
          ]),
          compartments.tabSize.of([
            EditorState.tabSize.of(Math.max(1, initial.tabSize)),
            indentUnit.of(' '.repeat(Math.max(1, initial.tabSize))),
          ]),
          compartments.placeholder.of(
            initial.placeholder
              ? placeholderExtension(initial.placeholder)
              : [],
          ),
          EditorView.updateListener.of((update) =>
            codeEditorHandleUpdate(update, (next) => emitRef.current(next)),
          ),
          compartments.language.of(
            codeEditorLanguageExtension(initial.language),
          ),
          compartments.theme.of(
            codeEditorIsDark(
              initial.theme,
              document.documentElement.classList.contains('dark'),
            )
              ? oneDark
              : [],
          ),
        ],
      }),
    });
    viewRef.current = view;
    if (autofocus && !initial.isDisabled) view.focus();
    return () => {
      view.destroy();
      if (viewRef.current === view) viewRef.current = null;
    };
    // Mount-only: initial config is captured in refs above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Controlled / schema value -> doc (no onChange echo).
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const transaction = codeEditorExternalTransaction(view.state, text);
    if (transaction) view.dispatch(transaction);
  }, [text]);

  // Prop changes -> compartment reconfigures (upstream pattern).
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        compartments.accessibility.reconfigure(accessibilityExtension()),
        compartments.editable.reconfigure(editableExtension()),
        compartments.language.reconfigure(
          codeEditorLanguageExtension(language),
        ),
        compartments.lineNumbers.reconfigure(
          lineNumbers ? lineNumbersGutter() : [],
        ),
        compartments.placeholder.reconfigure(
          placeholder ? placeholderExtension(placeholder) : [],
        ),
        compartments.tabSize.reconfigure(tabSizeExtension()),
        compartments.theme.reconfigure(isDark ? oneDark : []),
        compartments.wrap.reconfigure(wrap ? EditorView.lineWrapping : []),
      ],
    });
    // accessibilityExtension/editableExtension/tabSizeExtension read
    // exactly the props listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    ariaLabel,
    describedBy,
    hasErrors,
    id,
    isDark,
    isDisabled,
    language,
    lineNumbers,
    placeholder,
    readOnly,
    required,
    tabSize,
    wrap,
  ]);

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
        role="group"
        aria-labelledby={disableLabel ? undefined : `${id}-label`}
        data-language={language}
        className={[
          'fi-fo-code-editor',
          isDisabled ? 'fi-disabled' : '',
          readOnly && !isDisabled ? 'fi-readonly' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div ref={hostRef} dir="ltr" />
        {/* Native form submission mirror (CodeMirror has no input). */}
        <input type="hidden" name={name} value={text} disabled={isDisabled} />
      </div>
    </FieldWrapper>
  );
}
