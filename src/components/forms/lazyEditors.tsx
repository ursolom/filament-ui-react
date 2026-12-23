/**
 * @deprecated Import each lazy wrapper from its own module
 * (lazy-rich-editor, lazy-markdown-editor, lazy-file-upload,
 * lazy-slider) so importing one editor does not pull the others
 * into the bundle graph. Kept as a re-export shim for existing
 * internal imports.
 */
export { RichEditor } from './lazy-rich-editor';
export { MarkdownEditor } from './lazy-markdown-editor';
export { FileUpload } from './lazy-file-upload';
export { Slider } from './lazy-slider';
