/** Lazy MarkdownEditor — EasyMDE loads only when the field renders. */
import { lazyField } from './lazy-field';
import type { MarkdownEditorProps } from './markdown-editor-types';

export const MarkdownEditor = lazyField<MarkdownEditorProps>(
  () =>
    import('./MarkdownEditor').then((m) => ({ default: m.MarkdownEditor })),
  'markdown editor',
);
