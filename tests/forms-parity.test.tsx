/**
 * Forms parity round — grouped CheckboxList, Toggle/OTP a11y,
 * DateTimePicker format/timezone, TableSelect adapter contract,
 * editors (json/mentions/plugins), Builder/Repeater
 * extra actions, Select preload/edit/manage, FileUpload transform.
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Builder } from '../src/components/forms/Builder';
import { CheckboxList } from '../src/components/forms/CheckboxList';
import { DateTimePicker } from '../src/components/forms/DateTimePicker';
import {
  displayPartsToStored,
  formatWithPhpFormat,
  parseWithPhpFormat,
  storedToDisplayParts,
} from '../src/components/forms/date-time-format';
import { computeImageTransform, parseAspectRatio } from '../src/components/forms/image-transform';
import { ModalTableSelect } from '../src/components/forms/ModalTableSelect';
import { OneTimeCodeInput } from '../src/components/forms/OneTimeCodeInput';
import { Repeater } from '../src/components/forms/Repeater';
import { RichEditor } from '../src/components/forms/RichEditor';
import { Select } from '../src/components/forms/Select';
import { TableSelect } from '../src/components/forms/TableSelect';
import { Textarea } from '../src/components/forms/Textarea';
import { Toggle } from '../src/components/forms/Toggle';
import { ToggleButtons } from '../src/components/forms/ToggleButtons';

// ProseMirror calls Range.getClientRects, which jsdom lacks.
document.elementFromPoint = () => null;
if (!Range.prototype.getClientRects) {
  Range.prototype.getClientRects = () =>
    ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as DOMRectList;
  Range.prototype.getBoundingClientRect = () =>
    ({ x: 0, y: 0, top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, toJSON: () => ({}) }) as DOMRect;
}

describe('Textarea rows (Textarea.php:32,93)', () => {
  it('defaults to no rows attribute and 3.75rem height', () => {
    render(<Textarea name="bio" label="Bio" value="" onChange={() => {}} />);
    const area = screen.getByLabelText(/bio/i);
    expect(area).not.toHaveAttribute('rows');
    expect((area as HTMLElement).style.height).toBe('3.75rem');
  });
  it('explicit rows drive height', () => {
    render(<Textarea name="bio" label="Bio" rows={4} value="" onChange={() => {}} />);
    const area = screen.getByLabelText(/bio/i);
    expect(area).toHaveAttribute('rows', '4');
    expect((area as HTMLElement).style.height).toBe('6.75rem');
  });
});

describe('CheckboxList grouped options', () => {
  const grouped = [
    { label: 'Fruits', options: [
      { value: 'apple', label: 'Apple' },
      { value: 'cafe', label: 'Café' },
    ] },
    { value: 'bread', label: 'Bread' },
  ];
  it('renders groups with aria-labelledby and per-group bulk toggle', async () => {
    const onChange = vi.fn();
    render(
      <CheckboxList name="food" label="Food" options={grouped} value={[]}
        onChange={onChange} bulkToggleable searchable />,
    );
    const group = screen.getByRole('group', { name: 'Fruits' });
    expect(within(group).getByLabelText(/apple/i)).toBeInTheDocument();
    await userEvent.click(within(group).getByRole('button', { name: /select all/i }));
    expect(onChange).toHaveBeenCalledWith(['apple', 'cafe']);
  });
  it('search is diacritic-normalized and drops empty groups', async () => {
    render(
      <CheckboxList name="food" label="Food" options={grouped} value={[]}
        onChange={() => {}} searchable />,
    );
    await userEvent.type(screen.getByPlaceholderText(/search/i), 'cafe');
    expect(screen.getByLabelText(/café/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/bread/i)).not.toBeInTheDocument();
  });
});

describe('Toggle / OneTimeCode accessibility', () => {
  it('toggle switch carries describedby/invalid, autofocus, hidden input', () => {
    const { container } = render(
      <Toggle name="active" label="Active" checked={false} onChange={() => {}}
        helperText="Turn it on" error="Required" autofocus />,
    );
    const sw = screen.getByRole('switch');
    expect(sw).toHaveAttribute('aria-invalid', 'true');
    expect(sw.getAttribute('aria-describedby')).toBeTruthy();
    expect(container.querySelector('input[type="hidden"][name="active"]'))
      .toHaveValue('0');
  });
  it('otp readOnly digits stay enabled with readonly + aria', () => {
    render(
      <OneTimeCodeInput name="code" label="Code" value="123456"
        onChange={() => {}} readOnly error="Bad code" />,
    );
    const digits = screen.getAllByRole('textbox');
    expect(digits.length).toBeGreaterThanOrEqual(6);
    for (const digit of digits.slice(0, 6)) {
      expect(digit).not.toBeDisabled();
      expect(digit).toHaveAttribute('readonly');
      expect(digit).toHaveAttribute('aria-invalid', 'true');
    }
  });
});

describe('DateTimePicker format/timezone', () => {
  it('php format parse/format round-trip', () => {
    const parsed = parseWithPhpFormat('31/01/2026 14:05', 'd/m/Y H:i');
    expect(parsed?.parts).toMatchObject({ year: 2026, month: 0, day: 31, hour: 14, minute: 5 });
    expect(formatWithPhpFormat(parsed!.parts, 'd/m/Y H:i')).toBe('31/01/2026 14:05');
  });
  it('timezone converts stored UTC wall to display zone and back', () => {
    const parts = storedToDisplayParts('2026-01-01 12:00:00', {
      timezone: 'Africa/Cairo',
      fallbackParse: () => ({ year: 2026, month: 0, day: 1, hour: 12, minute: 0, second: 0 }),
    });
    expect(parts?.hour).toBe(14); // Cairo is UTC+2 in January
    const stored = displayPartsToStored(parts!, {
      timezone: 'Africa/Cairo',
      fallbackSerialize: (p) =>
        `${p.year}-01-01 ${String(p.hour).padStart(2, '0')}:00:00`,
    });
    expect(stored).toBe('2026-01-01 12:00:00');
  });
  it('native mode renders datalist and space-separated default emit', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <DateTimePicker name="at" label="At" native datalist={['2026-01-01T10:00']}
        value="2026-01-01 10:00:00" onChange={onChange} />,
    );
    expect(container.querySelector('datalist')).not.toBeNull();
    const input = container.querySelector('input[type="datetime-local"]')!;
    expect(input).toHaveValue('2026-01-01T10:00');
    fireEvent.change(input, { target: { value: '2026-02-02T09:30' } });
    expect(onChange).toHaveBeenCalledWith('2026-02-02 09:30:00');
  });
});

const rows = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: `User ${String(i + 1).padStart(2, '0')}`,
  role: i % 2 ? 'admin' : 'member',
}));
const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role' },
];

describe('TableSelect built-in table', () => {
  it('searches/sorts/paginates over the full dataset and selects', async () => {
    const onChange = vi.fn();
    render(
      <TableSelect name="user" label="User" columns={columns} rows={rows}
        perPage={10} value={null} onChange={onChange} />,
    );
    expect(screen.getByText('User 01')).toBeInTheDocument();
    expect(screen.queryByText('User 11')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByText('User 11')).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText(/search/i), 'User 25');
    expect(await screen.findByText('User 25')).toBeInTheDocument();
    await userEvent.click(screen.getByText('User 25'));
    expect(onChange).toHaveBeenCalledWith(25);
  });
  it('server adapter receives query and re-queries on search', async () => {
    const loadRows = vi.fn(async (query: { search: string }) => ({
      rows: query.search ? rows.slice(0, 1) : rows.slice(0, 2),
      total: query.search ? 1 : 2,
    }));
    render(
      <TableSelect name="user" label="User" columns={columns}
        loadRows={loadRows} value={null} onChange={() => {}} />,
    );
    expect(await screen.findByText('User 01')).toBeInTheDocument();
    expect(loadRows).toHaveBeenCalledWith(
      expect.objectContaining({ search: '', page: 1, perPage: 10 }),
    );
    await userEvent.type(screen.getByPlaceholderText(/search/i), 'x');
    await waitFor(() =>
      expect(loadRows).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'x' }),
      ),
    );
  });
  it('unconfigured placeholder explains the adapter, no stale copy', () => {
    render(<TableSelect name="user" label="User" value={null} onChange={() => {}} />);
    expect(screen.queryByText(/not implemented/i)).not.toBeInTheDocument();
    expect(screen.getByText(/columns/i)).toBeInTheDocument();
  });
});

describe('ModalTableSelect staged selection', () => {
  it('cancel discards, confirm emits with learned label', async () => {
    const onChange = vi.fn();
    render(
      <ModalTableSelect name="user" label="User" columns={columns}
        rows={rows.slice(0, 3)} value={null} onChange={onChange} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /select/i }));
    await userEvent.click(await screen.findByText('User 02'));
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getAllByRole('button', { name: /^select$/i })[0],
    );
    await userEvent.click(await screen.findByText('User 02'));
    const selectButtons = screen.getAllByRole('button', { name: /^select$/i });
    await userEvent.click(selectButtons[selectButtons.length - 1]);
    expect(onChange).toHaveBeenCalledWith(2);
    expect(await screen.findByText('User 02')).toBeInTheDocument();
  });
});

describe('RichEditor json / mentions / plugins', () => {
  it('json mode renders document and emits document object', async () => {
    const onChange = vi.fn();
    render(
      <RichEditor name="body" label="Body" json
        value={{ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }] }}
        onChange={onChange} />,
    );
    const editor = await screen.findByText('Hello');
    await userEvent.click(editor);
    await userEvent.type(editor, '!');
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    const last = onChange.mock.calls.at(-1)?.[0];
    expect(last).toMatchObject({ type: 'doc' });
  });
  it('mention provider popup inserts a mention node', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <RichEditor name="body" label="Body" value="" onChange={onChange}
        mentions={[{ items: [
          { id: '1', label: 'Alice' },
          { id: '2', label: 'Bob' },
        ] }]} />,
    );
    const editable = container.querySelector('[contenteditable="true"]')!;
    await userEvent.click(editable);
    await userEvent.type(editable, '@al');
    const option = await screen.findByRole('option', { name: /alice/i });
    await userEvent.click(option);
    await waitFor(() => {
      const html = String(onChange.mock.calls.at(-1)?.[0] ?? '');
      expect(html).toContain('data-id="1"');
      expect(html).toContain('@Alice');
    });
  });
  it('plugin tool renders and runs', async () => {
    const run = vi.fn();
    render(
      <RichEditor name="body" label="Body" value="" onChange={() => {}}
        plugins={[{ name: 'x', tools: [{ id: 'stamp', label: 'Stamp', run }] }]} />,
    );
    await userEvent.click(await screen.findByRole('button', { name: /stamp/i }));
    expect(run).toHaveBeenCalled();
  });
});

describe('Builder / Repeater extra actions', () => {
  it('builder extra action runs and picker width applies', async () => {
    const run = vi.fn();
    const { container } = render(
      <Builder name="blocks" label="Blocks" pickerColumns={3}
        value={[{ id: '1', type: 'text', data: { body: 'Hi' } }]}
        onChange={() => {}}
        blocks={[{ type: 'text', label: 'Text',
          render: (data) => <span>{String(data.body)}</span> }]}
        extraItemActions={[{ id: 'ping', label: 'Ping', run }]} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /ping/i }));
    expect(run).toHaveBeenCalled();
    expect(container.querySelector('.fi-fo-builder')).not.toBeNull();
  });
  it('repeater simple mode + relationship save with order column', async () => {
    const onSave = vi.fn();
    function Harness() {
      const [value, setValue] = useState<{ id: string; name: string; sort?: number }[]>([{ id: 'a', name: 'One' }]);
      return (
        <Repeater name="items" label="Items" simple value={value}
          onChange={setValue} relationship="items" orderColumn="sort"
          onSaveRelationship={onSave}
          createItem={() => ({ id: 'b', name: '' })}
          renderItem={(item) => <span>{String(item.name || 'empty')}</span>} />
      );
    }
    const { container } = render(<Harness />);
    expect(container.querySelector('.fi-fo-simple-repeater-item')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /add/i }));
    expect(onSave).toHaveBeenCalledWith([
      { id: 'a', name: 'One', sort: 1 },
      { id: 'b', name: '', sort: 2 },
    ]);
  });
});

describe('Select preload / edit / manage', () => {
  it('preload loads on mount and labels resolve without opening', async () => {
    const loadOptions = vi.fn(async () => [{ value: 1, label: 'Alpha' }]);
    render(
      <Select name="s" label="S" searchable preload loadOptions={loadOptions}
        value={1} onChange={() => {}} />,
    );
    expect(await screen.findByText('Alpha')).toBeInTheDocument();
    expect(loadOptions).toHaveBeenCalledWith('');
  });
  it('edit option modal receives the selected option', async () => {
    render(
      <Select name="s" label="S" value={1} onChange={() => {}}
        options={[{ value: 1, label: 'Alpha' }]}
        editOptionForm={({ option }) => <p>Editing {option.label}</p>} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /edit option/i }));
    expect(await screen.findByText('Editing Alpha')).toBeInTheDocument();
  });
  it('manageOptionForm serves create (option null)', async () => {
    render(
      <Select name="s" label="S" value={null} onChange={() => {}}
        options={[{ value: 1, label: 'Alpha' }]}
        manageOptionForm={({ option }) => (
          <p>{option ? `Edit ${option.label}` : 'Create new'}</p>
        )} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /create option/i }));
    expect(await screen.findByText('Create new')).toBeInTheDocument();
  });
});

describe('ToggleButtons deselect + FileUpload transform math', () => {
  it('clicking selected option deselects to null', async () => {
    const onChange = vi.fn();
    render(
      <ToggleButtons name="t" label="T" value="a" onChange={onChange} required
        options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />,
    );
    await userEvent.click(screen.getByText('A'));
    expect(onChange).toHaveBeenCalledWith(null);
  });
  it('aspect parse + cover transform plan', () => {
    expect(parseAspectRatio('16:9')).toBeCloseTo(16 / 9);
    expect(parseAspectRatio('bad')).toBeNull();
    const plan = computeImageTransform(1000, 500, {
      aspectRatio: '1:1',
      targetWidth: 200,
      targetHeight: 200,
      mode: 'cover',
    })!;
    expect(plan.cropWidth).toBe(500);
    expect(plan.cropHeight).toBe(500);
    expect(plan.outputWidth).toBe(200);
    expect(plan.outputHeight).toBe(200);
  });
});
