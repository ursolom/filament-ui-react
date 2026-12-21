/**
 * Phase 3 — Tables Gallery (/gallery/tables)
 * TABLE-001..004, TABLE-COLUMN-001..018, TABLE-FILTER-001..007:
 * search, sort, pagination, selection + bulk actions, filters incl.
 * QueryBuilder, grouping, summarizers, column manager, reorder,
 * layout columns, content grid, empty/loading, TableSelect wiring.
 * Both themes, light/dark, LTR/RTL.
 */

import { useEffect, useMemo, useState } from 'react';
import {
  createAction,
  deleteAction,
  deleteBulkAction,
  editAction,
  exportBulkAction,
  viewAction,
} from '../components/actions';
import { ModalTableSelect, TableSelect } from '../components/forms';
import { NotificationProvider } from '../components/notifications';
import { Badge, Button, ButtonGroup, Link, Section } from '../components/primitives';
import { DataTable } from '../components/tables/DataTable';
import type { ColumnDef, FilterDef } from '../components/tables/types';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

interface Product {
  id: string;
  name: string;
  sku: string;
  brand: string;
  status: 'active' | 'draft' | 'archived';
  price: number;
  stock: number;
  featured: boolean;
  color: string;
  tags: string[];
  image: string;
  created_at: string;
  deleted_at: string | null;
  sort: number;
}

const BRANDS = ['Acme', 'Globex', 'Initech', 'Umbrella'];
const STATUSES: Product['status'][] = ['active', 'draft', 'archived'];
const COLORS = ['#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed'];

const initialProducts: Product[] = Array.from({ length: 34 }, (_, i) => ({
  id: String(i + 1),
  name: `Product ${String(i + 1).padStart(2, '0')}`,
  sku: `SKU-${1000 + i}`,
  brand: BRANDS[i % BRANDS.length],
  status: STATUSES[i % STATUSES.length],
  price: 19 + ((i * 37) % 480),
  stock: (i * 13) % 120,
  featured: i % 4 === 0,
  color: COLORS[i % COLORS.length],
  tags: i % 3 === 0 ? ['new', 'sale'] : i % 3 === 1 ? ['popular'] : [],
  image: `https://i.pravatar.cc/80?img=${(i % 60) + 1}`,
  created_at: new Date(2026, 11, 21 - (i % 20)).toISOString(),
  deleted_at: i % 11 === 10 ? new Date(2026, 11, 20).toISOString() : null,
  sort: i + 1,
}));

function navLink(href: string, label: string) {
  return (
    <Link href={href} size="sm">
      {label}
    </Link>
  );
}

export function TablesGalleryPage() {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => readStoredThemeMode());
  const [dir, setDir] = useState<TextDirection>('ltr');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [brands, setBrands] = useState<Product[]>(initialProducts.slice(0, 8));
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [tableSelectValue, setTableSelectValue] = useState<string | string[] | null>(null);
  const [modalSelectValue, setModalSelectValue] = useState<string | string[] | null>(null);

  useEffect(() => { applyThemeVariant(themeVariant); }, [themeVariant]);
  useEffect(() => { applyThemeMode(themeMode); }, [themeMode]);
  useEffect(() => { applyTextDirection(dir); }, [dir]);

  const updateProduct = (record: Product, column: string, value: unknown) =>
    setProducts((rows) =>
      rows.map((row) => (row.id === record.id ? { ...row, [column]: value } : row)),
    );

  const mainColumns = useMemo<ColumnDef<Product>[]>(
    () => [
      { name: 'image', kind: 'image', label: 'Image', circular: true },
      {
        name: 'name',
        label: 'Name',
        sortable: true,
        searchable: true,
        individuallySearchable: true,
        copyable: true,
        descriptionBelow: (r) => r.sku,
      },
      { name: 'brand', label: 'Brand', sortable: true, searchable: true, toggleable: true },
      {
        name: 'status',
        label: 'Status',
        badge: true,
        sortable: true,
        color: (v) => (v === 'active' ? 'success' : v === 'draft' ? 'warning' : 'gray'),
        options: { active: 'Active', draft: 'Draft', archived: 'Archived' },
      },
      {
        name: 'price',
        label: 'Price',
        money: 'USD',
        sortable: true,
        alignment: 'end',
        summaries: [
          { kind: 'sum', label: 'Total (page)', money: 'USD' },
          { kind: 'average', label: 'Average (all)', money: 'USD', scope: 'all' },
        ],
      },
      { name: 'stock', label: 'Stock', numeric: true, sortable: true, alignment: 'end', toggleable: true },
      { name: 'featured', kind: 'toggle', label: 'Featured', toggleable: true },
      { name: 'created_at', label: 'Created', since: true, sortable: true, toggleable: true, toggledHiddenByDefault: true },
    ],
    [],
  );

  const filters = useMemo<FilterDef<Product>[]>(
    () => [
      {
        name: 'status',
        kind: 'multi-select',
        label: 'Status',
        options: STATUSES.map((s) => ({ value: s, label: s })),
      },
      {
        name: 'brand',
        kind: 'select',
        label: 'Brand',
        searchable: true,
        options: BRANDS.map((b) => ({ value: b, label: b })),
      },
      { name: 'featured', kind: 'ternary', label: 'Featured', trueLabel: 'Featured only', falseLabel: 'Not featured' },
      { name: 'trashed', kind: 'trashed', label: 'Trashed' },
      {
        name: 'query',
        kind: 'query-builder',
        label: 'Query builder',
        constraints: [
          { name: 'name', label: 'Name', type: 'text' },
          { name: 'price', label: 'Price', type: 'number' },
          { name: 'stock', label: 'Stock', type: 'number' },
          { name: 'featured', label: 'Featured', type: 'boolean' },
          { name: 'created_at', label: 'Created', type: 'date' },
          { name: 'status', label: 'Status', type: 'select', options: STATUSES.map((s) => ({ value: s, label: s })) },
        ],
      },
    ],
    [],
  );

  const showcaseColumns = useMemo<ColumnDef<Product>[]>(
    () => [
      { name: 'name', label: 'Text', searchable: true },
      { name: 'status', kind: 'badge', label: 'Badge (deprecated)', color: 'primary' },
      { name: 'featured', kind: 'boolean', label: 'Boolean (deprecated)' },
      { name: 'featured', kind: 'checkbox', label: 'Checkbox' },
      { name: 'color', kind: 'color', label: 'Color', copyable: true },
      { name: 'featured', kind: 'icon', label: 'Icon', boolean: true },
      { name: 'image', kind: 'image', label: 'Image', square: true, stacked: true },
      {
        name: 'status',
        kind: 'select',
        label: 'Select',
        selectOptions: STATUSES.map((s) => ({ value: s, label: s })),
      },
      { name: 'tags', kind: 'tags', label: 'Tags' },
      { name: 'stock', kind: 'text-input', label: 'Text input', inputType: 'number' },
      { name: 'featured', kind: 'toggle', label: 'Toggle' },
      {
        name: 'sku',
        kind: 'view',
        label: 'View',
        render: ({ value }) => <Badge color="gray" size="sm">{String(value)}</Badge>,
      },
    ],
    [],
  );

  const layoutColumns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        name: 'identity',
        kind: 'layout-split',
        label: 'Split',
        columns: [
          { name: 'image', kind: 'image', circular: true },
          {
            name: 'identity-stack',
            kind: 'layout-stack',
            columns: [
              { name: 'name', label: 'Name' },
              { name: 'sku', label: 'SKU' },
            ],
          },
        ],
      },
      {
        name: 'meta',
        kind: 'layout-grid',
        label: 'Grid',
        gridColumns: 2,
        columns: [
          { name: 'brand', label: 'Brand' },
          { name: 'status', label: 'Status', badge: true },
          { name: 'price', label: 'Price', money: 'USD' },
          { name: 'stock', label: 'Stock', numeric: true },
        ],
      },
      {
        name: 'details',
        kind: 'layout-panel',
        label: 'Panel (collapsible)',
        collapsible: true,
        columns: [
          { name: 'color', kind: 'color', label: 'Color' },
          { name: 'tags', kind: 'tags', label: 'Tags' },
          { name: 'created_at', label: 'Created', dateTime: true },
        ],
      },
      {
        name: 'custom',
        kind: 'layout-view',
        label: 'Layout view',
        render: ({ record }) => (
          <span className="text-sm text-fi-muted">
            {record.brand} · {record.status}
          </span>
        ),
      },
    ],
    [],
  );

  const groupColumns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        name: 'product-group',
        kind: 'column-group',
        label: 'Product',
        columns: [
          { name: 'name', label: 'Name', sortable: true, searchable: true },
          { name: 'sku', label: 'SKU' },
        ],
      },
      {
        name: 'metrics-group',
        kind: 'column-group',
        label: 'Metrics',
        columns: [
          { name: 'price', label: 'Price', money: 'USD', sortable: true, summaries: [{ kind: 'sum', money: 'USD' }] },
          { name: 'stock', label: 'Stock', numeric: true, summaries: [{ kind: 'range' }, { kind: 'count', label: 'Records' }] },
        ],
      },
    ],
    [],
  );

  return (
    <NotificationProvider>
      <div className="min-h-screen bg-fi-body text-fi-text">
        <header className="border-b border-fi-border">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-start justify-between gap-4 px-4 py-6 md:px-6 lg:px-8">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge color="primary" size="sm">Phase 3 · Tables (29/29)</Badge>
                {navLink('/gallery/actions', '/gallery/actions (28/28)')}
                {navLink('/gallery/notifications', '/gallery/notifications (7/7)')}
                {navLink('/gallery', '/gallery (Primitives 28/28)')}
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Component Gallery — Tables (29/29)
              </h1>
              <p className="text-sm text-fi-muted">
                Table engine, 18 column types, 7 filters incl. QueryBuilder,
                grouping, summarizers, column manager, reorder, bulk actions.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonGroup>
                <Button size="sm" color={themeVariant === 'demo' ? 'primary' : 'gray'} pressed={themeVariant === 'demo'} onClick={() => setThemeVariant('demo')}>Demo (Blue)</Button>
                <Button size="sm" color={themeVariant === 'production' ? 'primary' : 'gray'} pressed={themeVariant === 'production'} onClick={() => setThemeVariant('production')}>Prod (Amber)</Button>
              </ButtonGroup>
              <ButtonGroup>
                <Button size="sm" color={themeMode === 'light' ? 'primary' : 'gray'} pressed={themeMode === 'light'} onClick={() => setThemeMode('light')}>Light</Button>
                <Button size="sm" color={themeMode === 'dark' ? 'primary' : 'gray'} pressed={themeMode === 'dark'} onClick={() => setThemeMode('dark')}>Dark</Button>
              </ButtonGroup>
              <ButtonGroup>
                <Button size="sm" color={dir === 'ltr' ? 'primary' : 'gray'} pressed={dir === 'ltr'} onClick={() => setDir('ltr')}>LTR</Button>
                <Button size="sm" color={dir === 'rtl' ? 'primary' : 'gray'} pressed={dir === 'rtl'} onClick={() => setDir('rtl')}>RTL</Button>
              </ButtonGroup>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
          <Section heading="Products — TABLE-001 + filters + selection + grouping" description="Search (500ms debounce), individual column search, sort, dropdown filters incl. QueryBuilder, selection with bulk actions, column manager, grouping by brand/status, summaries, pagination.">
            <DataTable<Product>
              records={products}
              columns={mainColumns}
              heading="Products"
              description="Demo-style resource table"
              searchable
              filters={filters}
              filtersLayout="dropdown"
              selectable
              columnManager
              groups={[
                { name: 'brand', label: 'Brand', collapsible: true },
                { name: 'status', label: 'Status', collapsible: true },
              ]}
              defaultSort={{ column: 'name' }}
              pageSizeOptions={[5, 10, 25, 'all']}
              defaultPerPage={10}
              headerActions={[createAction<Product>({ modelLabel: 'product' })]}
              recordActions={[
                viewAction<Product>({ modelLabel: 'product' }),
                editAction<Product>({ modelLabel: 'product' }),
                deleteAction<Product>({
                  modelLabel: 'product',
                  onRun: ({ record }) =>
                    setProducts((rows) => rows.filter((r) => r.id !== record?.id)),
                }),
              ]}
              bulkActions={[
                exportBulkAction<Product>({ modelLabelPlural: 'products' }),
                deleteBulkAction<Product>({
                  modelLabelPlural: 'products',
                  onRun: ({ selectedIds }) =>
                    setProducts((rows) => rows.filter((r) => !selectedIds?.includes(r.id))),
                }),
              ]}
              onRecordUpdate={updateProduct}
            />
          </Section>

          <Section heading="All column types — TABLE-COLUMN-001..012" description="Text, badge, boolean, checkbox, color, icon, image, select, tags, text-input, toggle, view. Inline editors persist to state.">
            <DataTable<Product>
              records={products.slice(0, 6)}
              columns={showcaseColumns}
              paginated={false}
              onRecordUpdate={updateProduct}
            />
          </Section>

          <Section heading="Layout columns + content grid — TABLE-COLUMN-014..018" description="Split, stack, grid, collapsible panel, layout view in card grid.">
            <DataTable<Product>
              records={products.slice(0, 6)}
              columns={layoutColumns}
              contentGrid={3}
              paginated={false}
            />
          </Section>

          <Section heading="Column groups + summarizers — TABLE-COLUMN-013 / TABLE-003" description="Grouped header row, sum/range/count summaries.">
            <DataTable<Product>
              records={products.slice(0, 8)}
              columns={groupColumns}
              paginated={false}
              striped
            />
          </Section>

          <Section heading="Reorderable — TABLE-001" description="Drag rows by the handle (cursor-move); order persists to state.">
            <DataTable<Product>
              records={brands}
              columns={[
                { name: 'name', label: 'Name' },
                { name: 'brand', label: 'Brand' },
                { name: 'sort', label: 'Sort', numeric: true },
              ]}
              reorderable
              onReorder={(rows) => setBrands(rows.map((r, i) => ({ ...r, sort: i + 1 })))}
              paginated={false}
            />
          </Section>

          <Section heading="Empty + loading states" description="Empty state with action; loading skeleton toggle.">
            <div className="flex flex-col gap-4">
              <Button size="sm" color="gray" onClick={() => setLoadingDemo((v) => !v)}>
                Toggle loading
              </Button>
              <DataTable<Product>
                records={loadingDemo ? products.slice(0, 5) : []}
                columns={mainColumns}
                isLoading={loadingDemo}
                emptyState={{
                  heading: 'No products yet',
                  description: 'Create your first product to get started.',
                  icon: 'o-shopping-bag',
                  actions: [createAction<Product>({ modelLabel: 'product' })],
                }}
              />
            </div>
          </Section>

          <Section heading="TableSelect / ModalTableSelect — FORM-028 / FORM-027 wired to real table" description="Selection driven by the table engine instead of the placeholder contract.">
            <div className="flex flex-col gap-6">
              <TableSelect
                name="product"
                label="Product (inline table)"
                value={tableSelectValue}
                onChange={(v) => setTableSelectValue(Array.isArray(v) ? v.map(String) : v === null ? null : String(v))}
                multiple
                renderTable={({ value, onChange }) => (
                  <DataTable<Product>
                    records={products.slice(0, 12)}
                    columns={[
                      { name: 'name', label: 'Name', searchable: true, sortable: true },
                      { name: 'brand', label: 'Brand' },
                      { name: 'price', label: 'Price', money: 'USD' },
                    ]}
                    searchable
                    selectable
                    selectedIds={Array.isArray(value) ? value.map(String) : value ? [String(value)] : []}
                    onSelectionChange={(ids) => onChange(ids)}
                    defaultPerPage={5}
                    pageSizeOptions={[5, 10]}
                  />
                )}
              />
              <ModalTableSelect
                name="modal-product"
                label="Product (modal table)"
                value={modalSelectValue}
                onChange={(v) => setModalSelectValue(Array.isArray(v) ? v.map(String) : v === null ? null : String(v))}
                multiple
                renderTable={({ selectedKeys, onChangeSelection }) => (
                  <DataTable<Product>
                    records={products.slice(0, 12)}
                    columns={[
                      { name: 'name', label: 'Name', searchable: true, sortable: true },
                      { name: 'status', label: 'Status', badge: true },
                    ]}
                    searchable
                    selectable
                    selectedIds={selectedKeys.map(String)}
                    onSelectionChange={(ids) => onChangeSelection(ids)}
                    defaultPerPage={5}
                    pageSizeOptions={[5, 10]}
                  />
                )}
              />
            </div>
          </Section>
        </main>
      </div>
    </NotificationProvider>
  );
}
