/** Lazy FileUpload — FilePond loads only when the field renders. */
import { lazyField } from './lazy-field';
import type { FileUploadProps } from './file-upload-types';

export const FileUpload = lazyField<FileUploadProps>(
  () => import('./FileUpload').then((m) => ({ default: m.FileUpload })),
  'file upload',
);
