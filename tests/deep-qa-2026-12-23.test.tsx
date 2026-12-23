/**
 * Deep QA 2026-12-23 — package primitives used by demo forms/tables.
 * Each case pins a root-cause bug found comparing against Filament
 * production behaviour (loose key equality, blur-commit tags, …).
 */
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TextInput } from '../src/components/forms/TextInput';
import { TagsInput } from '../src/components/forms/TagsInput';
import { Select } from '../src/components/forms/Select';
import { Radio } from '../src/components/forms/Radio';
import { CheckboxList } from '../src/components/forms/CheckboxList';
import { ToggleButtons } from '../src/components/forms/ToggleButtons';
import { Repeater } from '../src/components/forms/Repeater';
import { Builder } from '../src/components/forms/Builder';
import { ItemStateProvider } from '../src/components/forms/types';
import { parseWithPhpFormat } from '../src/components/forms/date-time-format';
import {
  applyFileUploadMediaItemHeight,
  insertFileUploadMediaPreview,
} from '../src/components/forms/FileUpload';
import { useSchema } from '../src/components/schemas/schema';
import { DataTable } from '../src/components/tables/DataTable';
import { NotificationProvider } from '../src/components/notifications';

describe('TextInput number typing', () => {
  it('keeps the decimal point while typing a price', async () => {
    function Harness() {
      const [value, setValue] = useState<number | string | null>(null);
      return (
        <TextInput
          name="price"
          label="Price"
          type="number"
          value={value as never}
          onChange={(next) => setValue(next as never)}
        />
      );
    }
    render(<Harness />);
    const input = screen.getByLabelText(/price/i) as HTMLInputElement;
    await userEvent.type(input, '12.50');
    expect(input.value).toBe('12.50');
  });
});

describe('TagsInput', () => {
  it('commits the draft on blur (tags-input.js createTag on blur)', async () => {
    const onChange = vi.fn();
    render(
      <>
        <TagsInput name="tags" label="Tags" value={[]} onChange={onChange} />
        <button type="button">Save</button>
      </>,
    );
    await userEvent.type(screen.getByLabelText(/tags/i), 'urgent');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onChange).toHaveBeenCalledWith(['urgent']);
  });
});

describe('option key coercion (API string id vs numeric option)', () => {
  const options = [
    { value: 1, label: 'One' },
    { value: 2, label: 'Two' },
  ];

  it('Select resolves the label and checked state', async () => {
    render(
      <Select name="cat" label="Category" options={options} value="2" onChange={() => {}} />,
    );
    expect(screen.getByText('Two')).toBeInTheDocument();
  });

  it('Radio / CheckboxList / ToggleButtons show the selected option', () => {
    render(
      <>
        <Radio name="r" label="R" options={options} value="2" onChange={() => {}} />
        <CheckboxList name="c" label="C" options={options} value={['2']} onChange={() => {}} />
        <ToggleButtons name="t" label="T" options={options} value="2" onChange={() => {}} />
      </>,
    );
    const checked = document.querySelectorAll('input:checked');
    expect(checked.length).toBeGreaterThanOrEqual(3);
  });

  it('CheckboxList unchecking a string-keyed value removes it', async () => {
    const onChange = vi.fn();
    render(
      <CheckboxList name="c" label="C" options={options} value={['2']} onChange={onChange} />,
    );
    await userEvent.click(screen.getByLabelText(/two/i));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});

describe('Select async loader identity', () => {
  it('does not refetch when the parent re-renders with an inline loader', async () => {
    const loader = vi.fn(async (_q: string) => [{ value: 2, label: 'Two' }]);
    const { rerender } = render(
      <Select
        name="cat"
        label="Category"
        value={2}
        onChange={() => {}}
        loadOptions={(q) => loader(q)}
      />,
    );
    await screen.findByText('Two');
    rerender(
      <Select
        name="cat"
        label="Category"
        value={2}
        onChange={() => {}}
        loadOptions={(q) => loader(q)}
      />,
    );
    await new Promise((r) => setTimeout(r, 60));
    expect(loader).toHaveBeenCalledTimes(1);
  });
});

describe('date parsing rejects overflow instead of clamping', () => {
  it('Feb 30 / month 13 / 13pm are invalid', () => {
    expect(parseWithPhpFormat('2026-02-30', 'Y-m-d')).toBeNull();
    expect(parseWithPhpFormat('2026-13-01', 'Y-m-d')).toBeNull();
    expect(parseWithPhpFormat('13:00 PM', 'H:i A')).toBeNull();
    expect(parseWithPhpFormat('2026-02-28', 'Y-m-d')).not.toBeNull();
  });
});

describe('ItemStateProvider consecutive set()', () => {
  it('composes two sets in one tick instead of overwriting', async () => {
    const onRecordChange = vi.fn();
    function Child() {
      const schema = useSchema();
      return (
        <button
          type="button"
          onClick={() => {
            schema.set('title', 'Hello');
            schema.set('slug', 'hello');
          }}
        >
          Fill
        </button>
      );
    }
    render(
      <ItemStateProvider
        name="items"
        index={0}
        record={{ title: '', slug: '' }}
        onRecordChange={onRecordChange}
      >
        <Child />
      </ItemStateProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Fill' }));
    expect(onRecordChange).toHaveBeenLastCalledWith({ title: 'Hello', slug: 'hello' });
  });
});

describe('Repeater / Builder clone independence', () => {
  it('repeater clone deep-copies nested data', async () => {
    const onChange = vi.fn();
    const item = { id: 'a', meta: { tags: ['x'] } };
    render(
      <Repeater
        name="items"
        label="Items"
        value={[item]}
        onChange={onChange}
        cloneable
        createItem={() => ({ id: 'new', meta: { tags: [] as string[] } })}
        renderItem={() => <span>row</span>}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /clone/i }));
    const next = (onChange.mock.calls as unknown[][])[onChange.mock.calls.length - 1]?.[0] as typeof item[];
    expect(next).toHaveLength(2);
    expect(next[1].meta).not.toBe(item.meta);
    expect(next[1].meta.tags).not.toBe(item.meta.tags);
  });

  it('builder clone deep-copies nested block data', async () => {
    const onChange = vi.fn();
    const data = { gallery: { images: ['a.png'] } };
    render(
      <Builder
        name="blocks"
        label="Blocks"
        value={[{ id: 'b1', type: 'hero', data }]}
        onChange={onChange}
        cloneable
        blocks={[{ type: 'hero', label: 'Hero', render: () => <span>hero</span> }]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /clone/i }));
    const next = (onChange.mock.calls as unknown[][])[onChange.mock.calls.length - 1]?.[0] as { data: typeof data }[];
    expect(next).toHaveLength(2);
    expect(next[1].data.gallery).not.toBe(data.gallery);
    expect(next[1].data.gallery.images).not.toBe(data.gallery.images);
  });
});

describe('FileUpload media preview heights', () => {
  it('mixed audio + video items keep their own heights', () => {
    const list = document.createElement('div');
    const videoItem = document.createElement('div');
    const audioItem = document.createElement('div');
    list.append(videoItem, audioItem);
    document.body.appendChild(list);
    insertFileUploadMediaPreview(videoItem, 'blob:v', 'video/mp4');
    insertFileUploadMediaPreview(audioItem, 'blob:a', 'audio/mpeg');
    applyFileUploadMediaItemHeight(audioItem);
    expect(videoItem.style.height).toBe('256px');
    expect(audioItem.style.height).toBe('112px');
    expect(list.style.height).toBe('368px');
    list.remove();
  });
});

interface Row {
  id: string;
  name: string;
  price: number | null;
  secret: string;
}

const rows: Row[] = [
  { id: '1', name: 'Café Alpha', price: 30, secret: 'needle' },
  { id: '2', name: 'Beta', price: null, secret: 'hay' },
  { id: '3', name: 'Gamma', price: 10, secret: 'hay' },
];

function bodyNames(): string[] {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[0]?.textContent ?? '');
}

describe('DataTable deep QA', () => {
  it('search is diacritic-insensitive and covers toggled-hidden searchable columns', async () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          columns={[
            { name: 'name', label: 'Name', searchable: true },
            {
              name: 'secret',
              label: 'Secret',
              searchable: true,
              toggleable: true,
              toggledHiddenByDefault: true,
            },
          ]}
          searchable
          searchDebounceMs={0}
          paginated={false}
        />
      </NotificationProvider>,
    );
    const search = screen.getByPlaceholderText(/search/i);
    await userEvent.type(search, 'cafe');
    await waitFor(() => expect(bodyNames()).toEqual(['Café Alpha']));
    await userEvent.clear(search);
    await userEvent.type(search, 'needle');
    await waitFor(() => expect(bodyNames()).toEqual(['Café Alpha']));
  });

  it('descending sort keeps nulls last; hidden sorted column still sorts', () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          columns={[
            { name: 'name', label: 'Name' },
            {
              name: 'price',
              label: 'Price',
              sortable: true,
              toggleable: true,
              toggledHiddenByDefault: true,
            },
          ]}
          defaultSort={{ column: 'price', direction: 'desc' }}
          paginated={false}
        />
      </NotificationProvider>,
    );
    expect(bodyNames()).toEqual(['Café Alpha', 'Gamma', 'Beta']);
  });

  it('invalid perPage from initialQuery falls back instead of emptying the table', () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          columns={[{ name: 'name', label: 'Name' }]}
          initialQuery={{ perPage: 0 }}
        />
      </NotificationProvider>,
    );
    expect(bodyNames()).toContain('Beta');
  });
});

import { UserMenu } from '../src/components/navigation/UserMenu';
import { ThemeControls } from '../src/layout/ThemeControls';

describe('sidebar user menu / theme controls', () => {
  it('labeled controls show Theme/Motion group labels and button text', async () => {
    render(
      <UserMenu
        user={{ name: 'Soliman Ramadan' }}
        variant="sidebar"
        themeSwitcher={<ThemeControls labeled />}
        onLogout={() => {}}
      />,
    );
    expect(document.querySelector('.fi-user-menu.fi-variant-sidebar')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /soliman ramadan/i }));
    expect(await screen.findByText('Theme')).toBeInTheDocument();
    expect(screen.getByText('Motion')).toBeInTheDocument();
    for (const label of ['Light', 'Dark', 'System', 'Classic', 'Smooth']) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });
});
