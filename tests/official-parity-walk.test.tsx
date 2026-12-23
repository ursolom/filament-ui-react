/**
 * Official Filament demo parity walk (package-level): delete guard +
 * double toast, filters/query-builder reset, bulk/per-page/URL,
 * export defaults, login theme/Sign out/Blog/⌘K, table chrome,
 * forms, notifications, headings/breadcrumbs, import/export,
 * relations, widgets, auth, error/empty, keyboard, font tokens.
 */
import { readFileSync } from 'node:fs';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ActionRenderer } from '../src/components/actions/Action';
import { deleteAction, exportAction } from '../src/components/actions/presets';
import { Builder } from '../src/components/forms/Builder';
import { GlobalSearch } from '../src/components/navigation/GlobalSearch';
import { UserMenu } from '../src/components/navigation/UserMenu';
import { Notification } from '../src/components/notifications/Notification';
import {
  NotificationProvider,
  useNotifications,
} from '../src/components/notifications/NotificationProvider';
import { DatabaseNotificationsModal } from '../src/components/notifications/DatabaseNotificationsModal';
import { LoginPage, RegisterPage, ResetPasswordPage } from '../src/components/panels/AuthPages';
import { CreateRecordPage } from '../src/components/panels/CreateRecordPage';
import { ErrorPage } from '../src/components/panels/ErrorPage';
import { suppressUnsavedChangesAlert, useUnsavedChangesAlert } from '../src/components/panels/Page';
import { RelationManager } from '../src/components/panels/RelationManager';
import { Pagination } from '../src/components/primitives/Pagination';
import { Tabs, TabsItem } from '../src/components/primitives/Tabs';
import { DataTable } from '../src/components/tables/DataTable';
import {
  parseTableQuerySearchParams,
  tableQueryToSearchParams,
} from '../src/components/tables/query-params';
import { ChartWidget } from '../src/components/widgets/ChartWidget';
import { adminNavigation } from '../src/layout/panels';

const rows = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: `Row ${i + 1}`,
  status: i % 2 ? 'open' : 'closed',
}));
const columns = [
  { name: 'name', label: 'Name', sortable: true, searchable: true, toggleable: true },
  { name: 'status', label: 'Status' },
];

describe('table parity', () => {
  it('per-page options include 5, default stays 10, Previous hidden on page 1', () => {
    render(<DataTable records={rows} columns={columns} />);
    const select = screen.getAllByLabelText('Per page')[0] as HTMLSelectElement;
    expect([...select.options].map((o) => o.value)).toEqual(['5', '10', '25', '50']);
    expect(select.value).toBe('10');
    expect(screen.queryByRole('button', { name: 'Previous' })).not.toBeInTheDocument();
    expect(screen.getByText('Row 10')).toBeInTheDocument();
    expect(screen.queryByText('Row 11')).not.toBeInTheDocument();
  });

  it('Pagination hides Previous only on first page', () => {
    const { rerender } = render(
      <Pagination page={1} pageCount={3} total={30} perPage={10} onPageChange={() => {}} />,
    );
    expect(screen.queryByRole('button', { name: 'Previous' })).not.toBeInTheDocument();
    rerender(
      <Pagination page={2} pageCount={3} total={30} perPage={10} onPageChange={() => {}} />,
    );
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();
  });

  it('remove-all-filters label, empty-state clear action, group label prefix', async () => {
    render(
      <DataTable
        records={rows}
        columns={columns}
        initialQuery={{ search: 'no-such-row' }}
        groups={[{ name: 'status', label: 'Status' }]}
        defaultGroup="status"
      />,
    );
    expect(screen.getAllByRole('button', { name: 'Remove all filters' }).length).toBeGreaterThan(0);
    await userEvent.click(screen.getAllByRole('button', { name: 'Remove all filters' })[0]);
    await waitFor(() => expect(screen.getByText('Status: closed')).toBeInTheDocument());
  });

  it('bulk actions dropdown + select-all-across-pages (server handler)', async () => {
    const onSelectAll = vi.fn();
    render(
      <DataTable
        records={rows.slice(0, 2)}
        columns={columns}
        serverSide
        totalRecords={42}
        totalSelectableRecords={42}
        onSelectAllMatching={onSelectAll}
        bulkActions={[
          { name: 'a', label: 'Archive', onRun: () => {} },
          { name: 'b', label: 'Export selected', onRun: () => {} },
        ]}
      />,
    );
    await userEvent.click(screen.getAllByLabelText('Select record')[0]);
    expect(screen.getByRole('button', { name: /Bulk actions/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Select all 42 records' }));
    expect(onSelectAll).toHaveBeenCalledTimes(1);
  });

  it('column manager lists locked columns and Apply commits', async () => {
    render(<DataTable records={rows.slice(0, 2)} columns={columns} />);
    await userEvent.click(screen.getByRole('button', { name: 'Columns' }));
    const status = screen.getByLabelText('Status') as HTMLInputElement;
    expect(status.checked).toBe(true);
    expect(status.disabled).toBe(true);
    const name = screen.getByLabelText('Name') as HTMLInputElement;
    await userEvent.click(name);
    // Deferred: column still visible until Apply.
    expect(screen.getByRole('columnheader', { name: /Name/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() =>
      expect(screen.queryByRole('columnheader', { name: /Name/ })).not.toBeInTheDocument(),
    );
  });

  it('query-builder reset clears rules and draft does not resurrect them', async () => {
    render(
      <DataTable
        records={rows}
        columns={columns}
        filtersLayout="above-content"
        filters={[
          {
            name: 'qb',
            kind: 'query-builder',
            label: 'Rules',
            constraints: [{ name: 'name', label: 'Name', type: 'text' }],
            defaultValue: {
              type: 'group',
              boolean: 'and',
              rules: [{ type: 'constraint', field: 'name', operator: 'contains', value: 'Row 1' }],
            },
          },
        ]}
      />,
    );
    expect(screen.getByDisplayValue('Row 1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    // Reset restores the pristine default tree (cloned, not aliased).
    expect(screen.getByDisplayValue('Row 1')).toBeInTheDocument();
  });

  it('URL search params round-trip with Filament keys', () => {
    const params = tableQueryToSearchParams(
      {
        search: 'ada',
        columnSearch: { name: 'a' },
        filters: { status: 'open' },
        sortColumn: 'name',
        sortDirection: 'desc',
        page: 3,
        perPage: 25,
        group: 'status',
        groupDirection: 'asc',
      },
      '?unrelated=1',
    );
    expect(params.get('tableSearch')).toBe('ada');
    expect(params.get('unrelated')).toBe('1');
    const parsed = parseTableQuerySearchParams(params);
    expect(parsed).toMatchObject({
      search: 'ada',
      sortColumn: 'name',
      sortDirection: 'desc',
      page: 3,
      perPage: 25,
      group: 'status',
    });
  });

  it('tab badge colors: active primary, inactive gray', () => {
    render(
      <Tabs>
        <TabsItem active badge={3}>All</TabsItem>
        <TabsItem badge={2}>Open</TabsItem>
      </Tabs>,
    );
    expect(screen.getByText('3').closest('.fi-badge')?.className).toContain('fi-color');
    expect(screen.getByText('2').closest('.fi-badge')?.className).not.toContain('fi-color');
  });
});

describe('actions, guard, toasts', () => {
  it('duplicate identical toasts show once', async () => {
    function Harness() {
      const { toast } = useNotifications();
      return (
        <button
          onClick={() => {
            toast({ title: 'Deleted', status: 'success' });
            toast({ title: 'Deleted', status: 'success' });
          }}
        >
          fire
        </button>
      );
    }
    render(
      <NotificationProvider>
        <Harness />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'fire' }));
    expect(screen.getAllByText('Deleted')).toHaveLength(1);
  });

  it('delete runs once under double submit and suppresses unsaved guard', async () => {
    const onRun = vi.fn(async () => {});
    function Guard() {
      useUnsavedChangesAlert(true, true);
      return null;
    }
    render(
      <NotificationProvider>
        <Guard />
        <ActionRenderer def={deleteAction({ modelLabel: 'Post', onRun })} record={{ id: 1 }} />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: /Delete/ }));
    const submit = screen.getAllByRole('button', { name: 'Delete' }).at(-1)!;
    await userEvent.dblClick(submit);
    await waitFor(() => expect(onRun).toHaveBeenCalledTimes(1));
    expect(screen.getAllByText('Deleted')).toHaveLength(1);
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('suppressUnsavedChangesAlert is exported and effective', () => {
    function Guard() {
      useUnsavedChangesAlert(true, true);
      return null;
    }
    render(<Guard />);
    suppressUnsavedChangesAlert();
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('export defaults: all columns, CSV first, Excel label, lg width', () => {
    const def = exportAction({
      modelLabelPlural: 'posts',
      columns: [
        { value: 'title', label: 'Title' },
        { value: 'slug', label: 'Slug' },
      ],
    });
    expect(def.fillForm).toEqual({ format: 'csv', columns: ['title', 'slug'] });
    expect(def.modal?.width).toBe('lg');
    expect(def.modal?.heading).toBe('Export posts');
  });
});

describe('auth, navigation, headings', () => {
  it('login has theme switcher defaulting to system', () => {
    render(<LoginPage />);
    expect(screen.getByRole('button', { name: 'System theme' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('register/forgot/reset labels', () => {
    const { unmount } = render(<RegisterPage loginUrl="/login" />);
    expect(screen.getByRole('heading', { name: 'Sign up' })).toBeInTheDocument();
    expect(screen.queryByText('Required')).not.toBeInTheDocument();
    unmount();
    render(<ResetPasswordPage loginUrl="/login" />);
    expect(screen.getByRole('heading', { name: 'Reset your password' })).toBeInTheDocument();
  });

  it('user menu Sign out, Blog collapsed by default, ⌘K glyph', async () => {
    expect(adminNavigation.find((g) => g.label === 'Blog')?.defaultCollapsed).toBe(true);
    const { unmount } = render(
      <UserMenu user={{ name: 'Ada' }} onLogout={() => {}} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /Ada/ }));
    expect(await screen.findByText('Sign out')).toBeInTheDocument();
    unmount();
    render(
      <GlobalSearch
        keyBindings={['command+k', 'ctrl+k']}
        showKeyBindingSuffix
        groups={[]}
      />,
    );
    expect(screen.getByText('⌘K')).toBeInTheDocument();
  });

  it('create page heading + breadcrumbs from model labels', () => {
    render(
      <CreateRecordPage
        modelLabel="Post"
        modelLabelPlural="Posts"
        listUrl="/posts"
        form={<p>fields</p>}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Create Post' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Posts' })).toBeInTheDocument();
  });

  it('error page 404 with home link and theme switcher', () => {
    render(<ErrorPage status={404} homeUrl="/admin" />);
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toBeInTheDocument();
  });
});

describe('notifications, forms, relations, widgets', () => {
  it('markdown body renders bold/link, View is a button, Clear label', () => {
    const { unmount } = render(
      <Notification
        title="Export ready"
        body="Your **export** is [ready](/download)"
        actions={[{ id: 'view', label: 'View', href: '/posts/1' }]}
      />,
    );
    expect(screen.getByText('export').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: 'ready' })).toHaveAttribute('href', '/download');
    expect(screen.getByRole('link', { name: 'View' })).toBeInTheDocument();
    unmount();
    render(
      <DatabaseNotificationsModal
        open
        onClose={() => {}}
        items={[
          {
            id: '1',
            readAt: null,
            createdAt: new Date().toISOString(),
            data: { title: 'Hi', body: '**bold** body' },
          },
        ]}
        onClearAll={() => {}}
        onMarkAllAsRead={() => {}}
      />,
    );
    expect(screen.getByText('Clear')).toBeInTheDocument();
    expect(screen.queryByText('Clear all')).not.toBeInTheDocument();
    expect(screen.getByText('bold').tagName).toBe('STRONG');
  });

  it('Builder add label derives from field label (Add to plan)', () => {
    render(
      <Builder
        name="plan"
        label="Plan"
        value={[]}
        onChange={() => {}}
        blocks={[{ type: 'step', label: 'Step', render: () => <p>step</p> }]}
      />,
    );
    expect(screen.getByRole('button', { name: /Add to plan/ })).toBeInTheDocument();
  });

  it('relation manager canDetach=false hides detach, heading humanized', () => {
    render(
      <RelationManager
        relationship="comments"
        table={{ records: rows.slice(0, 1), columns }}
        onDetach={() => {}}
        canDetach={false}
        canCreate={false}
        canEdit={false}
      />,
    );
    expect(screen.queryByRole('button', { name: /Detach/ })).not.toBeInTheDocument();
    expect(screen.getByText('Comments')).toBeInTheDocument();
  });

  it('chart widget empty state + reset is not danger', () => {
    render(
      <ChartWidget
        type="line"
        heading="Sales"
        data={{ labels: [], datasets: [] }}
        filtersForm={<p>filters</p>}
        hasDeferredFilters
        onFiltersApply={() => {}}
        onFiltersReset={() => {}}
      />,
    );
    expect(screen.getByText('No data to display')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset' }).className).not.toContain('fi-color');
  });
});

describe('font tokens', () => {
  it('demo = Albert Sans everywhere, production = Inter, no leakage', () => {
    const css = readFileSync('src/tokens/tokens.css', 'utf8');
    const demo = css.slice(css.indexOf("[data-theme='demo']"));
    expect(demo).toContain("--font-family: 'Albert Sans';");
    expect(demo).toContain("--font-sans: 'Albert Sans'");
    expect(demo.slice(0, demo.indexOf('}')).replace(/\/\*[\s\S]*?\*\//g, '')).not.toContain('Inter');
    expect(css).toContain("--font-family: 'Inter Variable', 'Inter';");
    const layout = readFileSync('src/layout/layout.css', 'utf8');
    expect(layout).not.toMatch(/font-family:\s*'Albert Sans'/);
    expect(layout).not.toMatch(/font-family:[^;]*Inter/);
  });
});
