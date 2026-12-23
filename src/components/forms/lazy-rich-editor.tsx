/** Lazy RichEditor — TipTap loads only when the field renders. */
import { lazyField } from './lazy-field';
import type { RichEditorProps } from './rich-editor-types';

export const RichEditor = lazyField<RichEditorProps>(
  () => import('./RichEditor').then((m) => ({ default: m.RichEditor })),
  'rich editor',
);
