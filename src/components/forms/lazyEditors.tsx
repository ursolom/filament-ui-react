/**
 * Phase 7 QA — code-split heavy upstream editors.
 *
 * TipTap (RichEditor), EasyMDE (MarkdownEditor), FilePond
 * (FileUpload) and noUiSlider (Slider) are the largest dependencies
 * in the bundle; Filament itself lazy-loads these Alpine components.
 * The barrel (index.ts) re-exports these Suspense wrappers so every
 * existing consumer keeps the same API while the heavy code loads
 * only when a field actually renders.
 */

import { lazy, Suspense, type ComponentType } from 'react';
import type { FileUploadProps } from './FileUpload';
import type { MarkdownEditorProps } from './MarkdownEditor';
import type { RichEditorProps } from './RichEditor';
import type { SliderProps } from './Slider';

function lazyField<P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
  label: string,
): ComponentType<P> {
  const Inner = lazy(load);
  return function LazyField(props: P) {
    return (
      <Suspense
        fallback={
          <div
            className="fi-loading-placeholder"
            role="status"
            aria-label={`Loading ${label}`}
            aria-busy="true"
          />
        }
      >
        <Inner {...props} />
      </Suspense>
    );
  };
}

export const RichEditor = lazyField<RichEditorProps>(
  () => import('./RichEditor').then((m) => ({ default: m.RichEditor })),
  'rich editor',
);

export const MarkdownEditor = lazyField<MarkdownEditorProps>(
  () =>
    import('./MarkdownEditor').then((m) => ({ default: m.MarkdownEditor })),
  'markdown editor',
);

export const FileUpload = lazyField<FileUploadProps>(
  () => import('./FileUpload').then((m) => ({ default: m.FileUpload })),
  'file upload',
);

export const Slider = lazyField<SliderProps>(
  () => import('./Slider').then((m) => ({ default: m.Slider })),
  'slider',
);
