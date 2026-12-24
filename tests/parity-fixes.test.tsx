/**
 * Browser all-pages parity fixes: OTP keyboard, FileUpload preview,
 * table filters/sort/layout columns, notifications relative time.
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  computeFileUploadPreviewSize,
  FileUpload,
  insertFileUploadMediaPreview,
  insertFileUploadPreviewImage,
} from '../src/components/forms/FileUpload';
import { formatNotificationDate } from '../src/components/notifications/types';
import { InputOneTimeCode } from '../src/components/primitives/InputOneTimeCode';
import { DataTable } from '../src/components/tables/DataTable';

function OtpHarness({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return <InputOneTimeCode value={value} onChange={setValue} length={6} />;
}

describe('InputOneTimeCode keyboard', () => {
  it('typing advances, backspace retreats and clears, arrows/home/end move', async () => {
    render(<OtpHarness />);
    const boxes = screen.getAllByLabelText(/Digit \d of 6/);
    await userEvent.click(boxes[0]);
    await userEvent.keyboard('123');
    expect(boxes.map((b) => (b as HTMLInputElement).value)).toEqual([
      '1', '2', '3', '', '', '',
    ]);
    expect(document.activeElement).toBe(boxes[3]);
    // Backspace on empty box retreats and clears previous digit.
    await userEvent.keyboard('{Backspace}');
    expect((boxes[2] as HTMLInputElement).value).toBe('');
    expect(document.activeElement).toBe(boxes[2]);
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(boxes[1]);
    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(boxes[5]);
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(boxes[0]);
    // Delete clears current digit in place.
    await userEvent.keyboard('{Delete}');
    expect((boxes[0] as HTMLInputElement).value).toBe('');
    expect(document.activeElement).toBe(boxes[0]);
  });

  it('Ctrl+A selects all digits and Delete clears them', async () => {
    render(<OtpHarness initial="123456" />);
    const boxes = screen.getAllByLabelText(/Digit \d of 6/);
    await userEvent.click(boxes[2]);
    await userEvent.keyboard('{Control>}a{/Control}');
    for (const box of boxes) {
      expect(box.className).toContain('fi-selected');
    }
    await userEvent.keyboard('{Delete}');
    expect(boxes.map((b) => (b as HTMLInputElement).value)).toEqual([
      '', '', '', '', '', '',
    ]);
    expect(document.activeElement).toBe(boxes[0]);
  });

  it('Cmd+A then Backspace clears; typing replaces the whole code', async () => {
    render(<OtpHarness initial="123456" />);
    const boxes = screen.getAllByLabelText(/Digit \d of 6/);
    await userEvent.click(boxes[0]);
    await userEvent.keyboard('{Meta>}a{/Meta}');
    await userEvent.keyboard('9');
    expect(boxes.map((b) => (b as HTMLInputElement).value)).toEqual([
      '9', '', '', '', '', '',
    ]);
    await userEvent.keyboard('{Control>}a{/Control}{Backspace}');
    expect(boxes.map((b) => (b as HTMLInputElement).value)).toEqual([
      '', '', '', '', '', '',
    ]);
  });

  it('paste distributes a full code from the first box', async () => {
    render(<OtpHarness />);
    const boxes = screen.getAllByLabelText(/Digit \d of 6/);
    await userEvent.click(boxes[3]);
    fireEvent.paste(boxes[3], {
      clipboardData: { getData: () => '12 34-56' },
    });
    expect(boxes.map((b) => (b as HTMLInputElement).value)).toEqual([
      '1', '2', '3', '4', '5', '6',
    ]);
  });
});

describe('FileUpload image preview', () => {
  it('renders a visible preview img covering the panel for an uploaded PNG', async () => {
    const createObjectURL = vi.fn(() => 'blob:mock-preview');
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = vi.fn();
    class MockImage {
      width = 200;
      height = 100;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    }
    vi.stubGlobal('Image', MockImage);
    HTMLCanvasElement.prototype.getContext = (() => ({
      drawImage() {},
      fillRect() {},
      clearRect() {},
      save() {},
      restore() {},
      translate() {},
      scale() {},
      rotate() {},
    })) as never;

    function Harness() {
      const [value, setValue] = useState<unknown>(null);
      return (
        <FileUpload
          name="attachments"
          label="Attachments"
          value={value as never}
          onChange={setValue as never}
          multiple
        />
      );
    }
    const { container } = render(<Harness />);
    // Undefined aspect ratios must not leak into FilePond attributes
    // (they stringify to "undefined" and break preview measurement).
    const root = await waitFor(() => {
      const el = container.querySelector('.filepond--root');
      if (!el) throw new Error('pond not rendered');
      return el;
    });
    expect(root.getAttribute('data-style-panel-aspect-ratio')).not.toBe('undefined');
    expect(root.getAttribute('data-style-item-panel-aspect-ratio')).not.toBe('undefined');
    expect(root.getAttribute('data-style-panel-layout')).toBe('compact');

    // The preview overlay itself: a real img covering the item panel.
    // (FilePond's add pipeline does not run under jsdom, so the item
    // element is constructed as FilePond renders it; browser recapture
    // covers the live upload.)
    const item = document.createElement('li');
    item.className = 'filepond--item';
    item.id = 'filepond--item-test';
    item.innerHTML =
      '<fieldset class="filepond--file-wrapper"><div class="filepond--file">' +
      '<div class="filepond--file-info"><span class="filepond--file-info-main">test.png</span>' +
      '<span class="filepond--file-info-sub">4 bytes</span></div></div></fieldset>';
    document.body.appendChild(item);
    const preview = insertFileUploadPreviewImage(item, 'blob:mock-preview');
    expect(preview).not.toBeNull();
    expect(preview?.src).toContain('blob:mock-preview');
    expect(item.querySelector('.fi-fo-file-upload-preview-img')).toBe(preview);
    expect(item.firstElementChild).toBe(preview);
    // Idempotent: a second call does not stack another img.
    expect(insertFileUploadPreviewImage(item, 'blob:other')).toBeNull();
    item.remove();
  });

  it('preview sizing matches FilePond plugin (no full-width stretch)', () => {
    // Stored 80x80 thumb in a 748px panel: 80px panel, natural size.
    expect(
      computeFileUploadPreviewSize({
        naturalWidth: 80,
        naturalHeight: 80,
        panelWidth: 748,
      }),
    ).toEqual({ panelHeight: 80, displayWidth: 80, displayHeight: 80 });
    // Large 800x600: height capped at 256, contained + centered.
    const large = computeFileUploadPreviewSize({
      naturalWidth: 800,
      naturalHeight: 600,
      panelWidth: 748,
    });
    expect(large.panelHeight).toBe(256);
    expect(large.displayHeight).toBe(256);
    expect(large.displayWidth).toBeCloseTo(341.33, 1);
    // Panorama fills the width at its aspect height.
    expect(
      computeFileUploadPreviewSize({
        naturalWidth: 4000,
        naturalHeight: 500,
        panelWidth: 748,
      }),
    ).toEqual({ panelHeight: 93.5, displayWidth: 748, displayHeight: 93.5 });
    // Fixed imagePreviewHeight: panel is fixed, image not upscaled.
    expect(
      computeFileUploadPreviewSize({
        naturalWidth: 80,
        naturalHeight: 80,
        panelWidth: 748,
        fixedHeight: 250,
      }),
    ).toEqual({ panelHeight: 250, displayWidth: 80, displayHeight: 80 });
  });

  it('media preview: video player, PDF viewer, other types none', () => {
    const mk = () => {
      const item = document.createElement('li');
      item.className = 'filepond--item';
      document.body.appendChild(item);
      return item;
    };
    const videoItem = mk();
    const video = insertFileUploadMediaPreview(
      videoItem,
      'blob:clip',
      'video/mp4'
    ) as HTMLVideoElement;
    expect(video.tagName).toBe('VIDEO');
    expect(video.controls).toBe(true);
    expect(
      insertFileUploadMediaPreview(videoItem, 'blob:other', 'video/mp4')
    ).toBeNull();
    const pdfItem = mk();
    const frame = insertFileUploadMediaPreview(
      pdfItem,
      'blob:doc',
      'application/pdf'
    );
    expect(frame?.tagName).toBe('IFRAME');
    expect(
      insertFileUploadMediaPreview(mk(), 'blob:zip', 'application/zip')
    ).toBeNull();
    document.body.innerHTML = '';
  });
});

describe('DataTable parity', () => {
  const rows = [
    { id: '1', name: 'Alpha', publishedAt: '2026-12-22' },
    { id: '2', name: 'Beta', publishedAt: '2026-12-20' },
  ];

  it('above-content-collapsible is funnel-only until opened', async () => {
    render(
      <DataTable
        records={rows}
        columns={[{ name: 'name', label: 'Name', searchable: true }]}
        filters={[{ name: 'name', kind: 'select', label: 'Name', options: [] }]}
        filtersLayout="above-content-collapsible"
        paginated={false}
      />,
    );
    expect(screen.queryByTestId('filters-panel-above')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Filters' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /filters/i }));
    expect(screen.getByTestId('filters-panel-above')).toBeInTheDocument();
  });

  it('defaultSort is not the user sort: no active chevron until clicked; dates read Dec 22, 2026', async () => {
    const { container } = render(
      <DataTable
        records={rows}
        columns={[
          { name: 'name', label: 'Name', sortable: true },
          { name: 'publishedAt', label: 'Publishing date', sortable: true, date: true },
        ]}
        defaultSort={{ column: 'name', direction: 'asc' }}
        paginated={false}
      />,
    );
    expect(container.querySelectorAll('.fi-ta-sort-icon')).toHaveLength(2);
    // Filament: defaultSort orders rows but shows no active sort
    // (single chevron-down everywhere, no tableSortColumn in URL).
    expect(container.querySelectorAll('.fi-ta-sort-icon.fi-sorted')).toHaveLength(0);
    expect(screen.getByText('Dec 22, 2026')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sort by Name' }));
    expect(container.querySelectorAll('.fi-ta-sort-icon.fi-sorted')).toHaveLength(1);
  });

  it('layout-only columns render no header row (Authors card list)', () => {
    const { container } = render(
      <DataTable
        records={[{ id: '1', name: 'Ada', email: 'ada@example.com' }]}
        columns={[
          {
            name: 'layout',
            kind: 'layout-split',
            columns: [
              {
                name: 'identity',
                kind: 'layout-stack',
                columns: [
                  { name: 'name', label: 'Name', searchable: true },
                  { name: 'email', label: 'Email address', color: 'gray' },
                ],
              },
            ],
          },
        ]}
        paginated={false}
      />,
    );
    expect(container.querySelector('thead')).toBeNull();
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
  });

  it('individual column search inputs carry the Search placeholder', () => {
    render(
      <DataTable
        records={rows}
        columns={[
          { name: 'name', label: 'Name', individuallySearchable: true },
        ]}
        paginated={false}
      />,
    );
    expect(screen.getByLabelText('Search Name')).toHaveAttribute(
      'placeholder',
      'Search',
    );
  });
});

describe('notifications relative time', () => {
  it('formats weeks/months instead of an absolute date', () => {
    const twoWeeksAgo = new Date(Date.now() - 14 * 86400000).toISOString();
    expect(formatNotificationDate(twoWeeksAgo)).toMatch(/week/);
    const twoMonthsAgo = new Date(Date.now() - 61 * 86400000).toISOString();
    expect(formatNotificationDate(twoMonthsAgo)).toMatch(/month/);
  });
});
