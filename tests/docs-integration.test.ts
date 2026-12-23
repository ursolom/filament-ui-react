import { describe, expect, it } from 'vitest';
import { COMPONENT_DOCS } from '../src/docs/components-data';
import { COMPONENT_META } from '../src/docs/component-meta';
import { integrationSections } from '../src/docs/integration';

describe('docs integration guides', () => {
  it('covers every component with state + backend sections and real code', () => {
    expect(COMPONENT_DOCS.length).toBe(185);
    for (const doc of COMPONENT_DOCS) {
      const sections = integrationSections(doc, COMPONENT_META[doc.slug]);
      const ids = sections.map((s) => s.id);
      expect(ids, doc.slug).toContain('state-management');
      expect(ids, doc.slug).toContain('with-api-data');
      for (const section of sections) {
        expect(section.intro.join(' ').length, `${doc.slug}:${section.id}`)
          .toBeGreaterThan(60);
        expect(section.code.length, `${doc.slug}:${section.id}`)
          .toBeGreaterThan(0);
        for (const block of section.code) {
          expect(block.code.length, `${doc.slug}:${block.title}`)
            .toBeGreaterThan(80);
          expect(block.code).not.toContain('${');
          expect(block.code).not.toContain('[object Object]');
        }
      }
    }
  });

  it('tailors filtering, upload and search sections to the component', () => {
    const bySlug = (slug: string) => {
      const doc = COMPONENT_DOCS.find((c) => c.slug === slug)!;
      return integrationSections(doc, COMPONENT_META[slug]);
    };

    const upload = bySlug('file-upload');
    expect(upload.map((s) => s.id)).toContain('upload-handling');
    expect(upload.map((s) => s.id)).toContain('resumable-streaming');
    const resumable = upload.find((s) => s.id === 'resumable-streaming')!;
    const resumableText = [
      ...resumable.intro,
      ...resumable.code.map((c) => c.code),
      ...(resumable.bullets ?? []),
    ].join('\n');
    for (const term of [
      'resumable',
      'chunkSize',
      'initUrl',
      'chunkUrl',
      'statusUrl',
      'completeUrl',
      'abortUrl',
      'pause',
      'resume',
      'cancel',
      'retry',
      'uploadKey',
      'persisted',
      'onResumableProgress',
      'onResumableStatusChange',
      'tus',
    ]) {
      expect(resumableText, term).toContain(term);
    }
    const uploadCode = upload.flatMap((s) => s.code.map((c) => c.code)).join('\n');
    expect(uploadCode).toContain('FormData');
    expect(uploadCode).toContain('onprogress');

    for (const slug of ['data-table', 'select', 'global-search']) {
      expect(bySlug(slug).map((s) => s.id), slug).toContain('filtering-search');
    }

    const tableCode = bySlug('data-table')
      .flatMap((s) => s.code.map((c) => c.code))
      .join('\n');
    expect(tableCode).toContain('onQueryChange');
    expect(tableCode).toContain('filter[');

    const selectCode = bySlug('select')
      .flatMap((s) => s.code.map((c) => c.code))
      .join('\n');
    expect(selectCode).toContain('searchOptions');
  });
});
