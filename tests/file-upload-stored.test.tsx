/**
 * Stored FileUpload items after save + refresh: a persisted https
 * URL in `path` (direct-to-cloud secure_url) must preview, and a
 * missing name falls back to the URL segment.
 */
import { describe, expect, it } from 'vitest';
import { normalizeStoredFileItem } from '../src/components/forms/FileUpload';

describe('normalizeStoredFileItem', () => {
  it('promotes an https path to url', () => {
    const item = normalizeStoredFileItem({
      id: 'upload_abc',
      name: '', size: 0, type: '',
      path: 'https://res.cloudinary.com/demo/image/upload/v1/upload_abc.jpg',
    });
    expect(item.url).toContain('res.cloudinary.com');
    expect(item.name).toBe('upload_abc.jpg');
  });

  it('keeps a bare provider id untouched (no invented URL)', () => {
    const item = normalizeStoredFileItem({
      id: 'upload_abc',
      name: 'upload_abc', size: 0, type: '',
      path: 'upload_abc',
    });
    expect(item.url).toBeUndefined();
    expect(item.name).toBe('upload_abc');
  });

  it('keeps an existing url/name', () => {
    const item = normalizeStoredFileItem({
      id: '1',
      name: 'photo.png', size: 10, type: 'image/png',
      url: '/api/uploads/x/preview',
      path: 'uploads/x/photo.png',
    });
    expect(item.url).toBe('/api/uploads/x/preview');
    expect(item.name).toBe('photo.png');
  });
});
