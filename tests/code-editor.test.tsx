/**
 * CodeEditor (FORM-016-001) — real CodeMirror 6 behaviour.
 * The implementation is imported directly here; the lazy wrapper
 * gets its own test. Editing is driven through CodeMirror's real
 * keymap (Enter / Tab commands) on the content element, and the
 * state helpers are exercised with real EditorState transactions.
 */
import { EditorState } from '@codemirror/state';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CodeEditor,
  codeEditorDiffChange,
  codeEditorExternalTransaction,
  codeEditorHandleUpdate,
  codeEditorIsDark,
  codeEditorLanguageExtension,
} from '../src/components/forms/CodeEditor';
import type { CodeEditorLanguage } from '../src/components/forms/code-editor-types';
import { CodeEditor as LazyCodeEditor } from '../src/components/forms/lazy-code-editor';
import { Schema } from '../src/components/schemas/schema';

// CodeMirror measures text ranges, which jsdom lacks.
if (!Range.prototype.getClientRects) {
  Range.prototype.getClientRects = () =>
    ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as DOMRectList;
  Range.prototype.getBoundingClientRect = () =>
    ({ x: 0, y: 0, top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, toJSON: () => ({}) }) as DOMRect;
}

afterEach(async () => {
  await act(async () => {
    document.documentElement.classList.remove('dark');
    await Promise.resolve();
  });
});

function contentOf(container: HTMLElement): HTMLElement {
  const content = container.querySelector<HTMLElement>('.cm-content');
  if (!content) throw new Error('CodeMirror content not mounted');
  return content;
}

describe('CodeEditor CodeMirror mount', () => {
  it('mounts a real CM6 editor with line numbers, fold gutter and a11y attrs', () => {
    const { container } = render(
      <CodeEditor
        name="snippet"
        label="Snippet"
        language="php"
        value={'<?php\necho "x";\n'}
        onChange={() => {}}
        helperText="PHP only"
        error="Bad code"
      />,
    );
    expect(container.querySelector('.cm-editor')).not.toBeNull();
    expect(container.querySelector('.cm-scroller')).not.toBeNull();
    const gutter = container.querySelector('.cm-gutter.cm-lineNumbers');
    expect(gutter).not.toBeNull();
    expect(
      [...gutter!.querySelectorAll('.cm-gutterElement')].map(
        (el) => el.textContent,
      ),
    ).toEqual(expect.arrayContaining(['1', '2', '3']));
    expect(container.querySelector('.cm-gutter.cm-foldGutter')).not.toBeNull();

    const content = contentOf(container);
    expect(content).toHaveAttribute('aria-label', 'Snippet');
    expect(content).toHaveAttribute('aria-invalid', 'true');
    expect(content.getAttribute('aria-describedby')).toContain('-helper');
    expect(content.getAttribute('aria-describedby')).toContain('-error');
    expect(content.textContent).toContain('echo "x";');
    expect(container.querySelector('.fi-fo-code-editor')).toHaveAttribute(
      'data-language',
      'php',
    );
    const hidden = container.querySelector<HTMLInputElement>(
      'input[type="hidden"][name="snippet"]',
    );
    expect(hidden?.value).toBe('<?php\necho "x";\n');
  });

  it('lazy wrapper loads the editor on render', async () => {
    const { container } = render(
      <LazyCodeEditor name="lazy" label="Lazy" value="x" onChange={() => {}} />,
    );
    await waitFor(() =>
      expect(container.querySelector('.cm-editor')).not.toBeNull(),
    );
    expect(contentOf(container).textContent).toContain('x');
  });

  it('two editors stay independent', () => {
    const onA = vi.fn();
    const onB = vi.fn();
    const { container } = render(
      <>
        <CodeEditor name="a" label="A" value="aaa" onChange={onA} />
        <CodeEditor name="b" label="B" value="bbb" onChange={onB} />
      </>,
    );
    const editors = container.querySelectorAll('.cm-editor');
    expect(editors).toHaveLength(2);
    fireEvent.keyDown(contentOf(editors[0] as HTMLElement), { key: 'Enter' });
    expect(onA).toHaveBeenCalled();
    expect(onB).not.toHaveBeenCalled();
    expect(editors[1].querySelector('.cm-content')?.textContent).toContain(
      'bbb',
    );
  });
});

describe('CodeEditor value flow', () => {
  it('typing commands emit the full string (Enter, Tab indent)', () => {
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState('line');
      return (
        <CodeEditor
          name="code"
          label="Code"
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
        />
      );
    }
    const { container } = render(<Controlled />);
    const content = contentOf(container);
    content.focus();
    fireEvent.keyDown(content, { key: 'Tab' });
    expect(onChange).toHaveBeenLastCalledWith('  line');
    fireEvent.keyDown(content, { key: 'Enter' });
    expect(onChange.mock.calls.at(-1)?.[0]).toContain('\n');
  });

  it('external value updates replace the doc without echoing onChange', () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <CodeEditor name="code" label="Code" value="one" onChange={onChange} />,
    );
    rerender(
      <CodeEditor name="code" label="Code" value="two" onChange={onChange} />,
    );
    expect(contentOf(container).textContent).toContain('two');
    expect(onChange).not.toHaveBeenCalled();
    rerender(
      <CodeEditor name="code" label="Code" value={null} onChange={onChange} />,
    );
    expect(contentOf(container).textContent).not.toContain('two');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('schema-bound by name: seeds from schema, edits write back', () => {
    const { container } = render(
      <Schema defaultState={{ snippet: 'from-schema' }}>
        <CodeEditor name="snippet" label="Snippet" />
      </Schema>,
    );
    expect(contentOf(container).textContent).toContain('from-schema');
    fireEvent.keyDown(contentOf(container), { key: 'Tab' });
    const hidden = container.querySelector<HTMLInputElement>(
      'input[type="hidden"][name="snippet"]',
    );
    expect(hidden?.value).toBe('  from-schema');
  });

  it('uncontrolled defaultValue is editable', () => {
    const { container } = render(
      <CodeEditor name="code" label="Code" defaultValue="seed" />,
    );
    fireEvent.keyDown(contentOf(container), { key: 'Tab' });
    expect(contentOf(container).textContent).toContain('seed');
    const hidden = container.querySelector<HTMLInputElement>(
      'input[type="hidden"][name="code"]',
    );
    expect(hidden?.value).toBe('  seed');
  });
});

describe('CodeEditor states and options', () => {
  it('disabled is non-editable with fi-disabled; re-enabling restores editing', () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <CodeEditor name="code" label="Code" value="x" onChange={onChange} disabled />,
    );
    expect(container.querySelector('.fi-fo-code-editor.fi-disabled')).not.toBeNull();
    expect(contentOf(container)).toHaveAttribute('contenteditable', 'false');
    expect(
      container.querySelector<HTMLInputElement>('input[type="hidden"]'),
    ).toBeDisabled();
    fireEvent.keyDown(contentOf(container), { key: 'Enter' });
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <CodeEditor name="code" label="Code" value="x" onChange={onChange} />,
    );
    expect(contentOf(container)).toHaveAttribute('contenteditable', 'true');
    fireEvent.keyDown(contentOf(container), { key: 'Enter' });
    expect(onChange).toHaveBeenCalled();
  });

  it('readOnly stays focusable/selectable but rejects edits', () => {
    const onChange = vi.fn();
    const { container } = render(
      <CodeEditor name="code" label="Code" value="x" onChange={onChange} readOnly />,
    );
    const content = contentOf(container);
    expect(content).toHaveAttribute('contenteditable', 'true');
    expect(content).toHaveAttribute('aria-readonly', 'true');
    expect(container.querySelector('.fi-readonly')).not.toBeNull();
    fireEvent.keyDown(content, { key: 'Enter' });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('placeholder shows only while empty and follows prop changes', () => {
    const { container, rerender } = render(
      <CodeEditor name="code" label="Code" value="" onChange={() => {}}
        placeholder="// write code" />,
    );
    expect(container.querySelector('.cm-placeholder')?.textContent).toBe(
      '// write code',
    );
    rerender(
      <CodeEditor name="code" label="Code" value="x" onChange={() => {}}
        placeholder="// write code" />,
    );
    expect(container.querySelector('.cm-placeholder')).toBeNull();
    rerender(
      <CodeEditor name="code" label="Code" value="" onChange={() => {}}
        placeholder="// other" />,
    );
    expect(container.querySelector('.cm-placeholder')?.textContent).toBe(
      '// other',
    );
  });

  it('wrap and lineNumbers toggle through compartments, doc preserved', () => {
    const { container, rerender } = render(
      <CodeEditor name="code" label="Code" value={'a\nb'} onChange={() => {}} />,
    );
    expect(contentOf(container).classList.contains('cm-lineWrapping')).toBe(false);
    expect(container.querySelector('.cm-lineNumbers')).not.toBeNull();

    rerender(
      <CodeEditor name="code" label="Code" value={'a\nb'} onChange={() => {}}
        wrap lineNumbers={false} />,
    );
    expect(contentOf(container).classList.contains('cm-lineWrapping')).toBe(true);
    expect(container.querySelector('.cm-lineNumbers')).toBeNull();
    expect(contentOf(container).textContent).toContain('a');
    expect(contentOf(container).textContent).toContain('b');
  });

  it('language switch keeps the doc; every enum language builds a state', () => {
    const languages: CodeEditorLanguage[] = [
      'cpp', 'css', 'go', 'html', 'java', 'javascript', 'json',
      'markdown', 'php', 'python', 'sql', 'xml', 'yaml',
    ];
    for (const language of languages) {
      const state = EditorState.create({
        doc: 'x',
        extensions: [codeEditorLanguageExtension(language)],
      });
      expect(state.doc.toString()).toBe('x');
    }
    const { container, rerender } = render(
      <CodeEditor name="code" label="Code" language="json"
        value='{"a":1}' onChange={() => {}} />,
    );
    rerender(
      <CodeEditor name="code" label="Code" language="python"
        value='{"a":1}' onChange={() => {}} />,
    );
    expect(container.querySelector('.fi-fo-code-editor')).toHaveAttribute(
      'data-language',
      'python',
    );
    expect(contentOf(container).textContent).toContain('{"a":1}');
  });

  it('tabSize drives Tab indentation', () => {
    const onChange = vi.fn();
    const { container } = render(
      <CodeEditor name="code" label="Code" value="x" onChange={onChange}
        tabSize={4} />,
    );
    fireEvent.keyDown(contentOf(container), { key: 'Tab' });
    expect(onChange).toHaveBeenLastCalledWith('    x');
  });
});

describe('CodeEditor theme', () => {
  it('auto follows the html dark class live (upstream MutationObserver)', async () => {
    const { container } = render(
      <CodeEditor name="code" label="Code" value="x" onChange={() => {}} />,
    );
    const editor = container.querySelector('.cm-editor')!;
    const lightClass = editor.className;
    const toggleDark = async (on: boolean) => {
      await act(async () => {
        document.documentElement.classList.toggle('dark', on);
        // MutationObserver delivery is a microtask; flush it in act.
        await Promise.resolve();
        await Promise.resolve();
      });
    };
    await toggleDark(true);
    expect(editor.className).not.toBe(lightClass);
    await toggleDark(false);
    expect(editor.className).toBe(lightClass);
  });

  it('explicit light/dark pin the theme', () => {
    document.documentElement.classList.add('dark');
    const light = render(
      <CodeEditor name="l" label="L" value="x" onChange={() => {}} theme="light" />,
    );
    const dark = render(
      <CodeEditor name="d" label="D" value="x" onChange={() => {}} theme="dark" />,
    );
    expect(
      dark.container.querySelector('.cm-editor')!.className,
    ).not.toBe(light.container.querySelector('.cm-editor')!.className);
    expect(codeEditorIsDark('auto', true)).toBe(true);
    expect(codeEditorIsDark('auto', false)).toBe(false);
    expect(codeEditorIsDark('light', true)).toBe(false);
    expect(codeEditorIsDark('dark', false)).toBe(true);
    expect(codeEditorIsDark(undefined, true)).toBe(true);
  });
});

describe('CodeEditor state helpers (real EditorState)', () => {
  it('diff change trims common prefix/suffix', () => {
    expect(codeEditorDiffChange('abc', 'abc')).toBeNull();
    expect(codeEditorDiffChange('abc', 'axc')).toEqual({
      from: 1, to: 2, insert: 'x',
    });
    expect(codeEditorDiffChange('abc', 'abcd')).toEqual({
      from: 3, to: 3, insert: 'd',
    });
    expect(codeEditorDiffChange('', 'x')).toEqual({
      from: 0, to: 0, insert: 'x',
    });
  });

  it('external transaction is annotated and never emits; user edits emit', () => {
    const state = EditorState.create({ doc: 'one' });
    const external = codeEditorExternalTransaction(state, 'two')!;
    const emit = vi.fn();
    codeEditorHandleUpdate(
      {
        docChanged: true,
        state: external.state,
        transactions: [external],
      },
      emit,
    );
    expect(external.state.doc.toString()).toBe('two');
    expect(emit).not.toHaveBeenCalled();
    expect(codeEditorExternalTransaction(external.state, 'two')).toBeNull();

    const user = external.state.update({
      changes: { from: 3, insert: '!' },
    });
    codeEditorHandleUpdate(
      { docChanged: true, state: user.state, transactions: [user] },
      emit,
    );
    expect(emit).toHaveBeenCalledWith('two!');
    codeEditorHandleUpdate(
      { docChanged: false, state: user.state, transactions: [] },
      emit,
    );
    expect(emit).toHaveBeenCalledTimes(1);
  });

  it('label falls back to the derived field label', () => {
    const { container } = render(
      <CodeEditor name="config_json" value="x" onChange={() => {}} />,
    );
    // Upstream labels both the group (aria-labelledby) and the
    // content element (aria-label) with the field label.
    expect(contentOf(container)).toHaveAttribute('aria-label', 'Config json');
    expect(screen.getByRole('group')).toHaveAttribute(
      'aria-labelledby',
      expect.stringContaining('-label'),
    );
  });
});
