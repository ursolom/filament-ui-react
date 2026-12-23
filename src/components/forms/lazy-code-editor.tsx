/** Lazy CodeEditor — CodeMirror 6 loads only when the field renders. */
import { lazyField } from './lazy-field';
import type { CodeEditorProps } from './code-editor-types';

export const CodeEditor = lazyField<CodeEditorProps>(
  () => import('./CodeEditor').then((m) => ({ default: m.CodeEditor })),
  'code editor',
);
