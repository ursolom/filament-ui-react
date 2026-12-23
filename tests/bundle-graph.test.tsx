/**
 * Bundle-graph invariants (P1): scoped icons, no FilePond/editor
 * leaks through barrels, independent lazy editors.
 */
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon, registerIcons } from '../src/components/primitives/Icon';
import { Pagination } from '../src/components/primitives/Pagination';

const read = (path: string) => readFileSync(path, 'utf8');

describe('scoped icon registry', () => {
  it('Icon core does not import a category registry', () => {
    const icon = read('src/components/primitives/Icon.tsx');
    expect(icon).not.toContain("from './icon-registry'");
    // Only the four alias-map glyphs are seeded.
    expect(icon.match(/as Outline\w+Icon/g)).toHaveLength(4);
  });

  it('generated entries carry no icon-registry side effect', () => {
    const entry = read('src/entries/components/tables/data-table.ts');
    expect(entry).not.toContain('icon-registry');
  });

  it('hard-coded glyphs render without any category registry', () => {
    const { container } = render(
      <Pagination page={2} pageCount={5} extremeLinks onPageChange={() => {}} />,
    );
    // chevron-double-left/right + chevron-left/right, registered
    // by Pagination's own generated block.
    expect(container.querySelectorAll('svg').length).toBeGreaterThanOrEqual(4);
  });

  it('consumer names resolve after registerIcons, incl. digit names', () => {
    const Glyph = (props: React.SVGProps<SVGSVGElement>) => (
      <svg data-testid="glyph" {...props} />
    );
    registerIcons({ outline: { Squares2X2Icon: Glyph } });
    const { container } = render(<Icon name="o-squares-2x2" />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
});

describe('editor / upload isolation', () => {
  it('forms barrel does not statically import editor implementations', () => {
    const barrel = read('src/components/forms/index.ts');
    for (const impl of ['./FileUpload', './RichEditor', './MarkdownEditor', './Slider']) {
      expect(barrel).not.toContain(`from '${impl}'`);
    }
    expect(barrel).toContain("from '../../adapters'");
    expect(barrel).toContain("from './file-upload-types'");
  });

  it('each lazy wrapper dynamic-imports only its own editor', () => {
    const cases: Array<[string, string]> = [
      ['lazy-rich-editor', './RichEditor'],
      ['lazy-markdown-editor', './MarkdownEditor'],
      ['lazy-file-upload', './FileUpload'],
      ['lazy-slider', './Slider'],
    ];
    for (const [file, impl] of cases) {
      const source = read(`src/components/forms/${file}.tsx`);
      expect(source).toContain(`import('${impl}')`);
      for (const [, other] of cases) {
        if (other !== impl) expect(source).not.toContain(`import('${other}')`);
      }
      expect(source).not.toContain('lazyEditors');
    }
  });

  it('DataTable and action presets use direct imports, not barrels', () => {
    for (const file of [
      'src/components/tables/DataTable.tsx',
      'src/components/actions/presets.tsx',
      'src/components/actions/Action.tsx',
    ]) {
      const source = read(file);
      expect(source, file).not.toMatch(
        /from '\.\.\/(forms|actions|primitives|notifications)'/,
      );
    }
    const presets = read('src/components/actions/presets.tsx');
    expect(presets).toContain("from '../forms/lazy-file-upload'");
  });
});
