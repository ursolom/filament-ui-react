'use client';

/** Live examples for the table engine, adapted from the former gallery. */
import { useState } from 'react';
import { DataTable, FilterForm } from '../../components/tables';
import type { ColumnDef, FilterDef, FilterState } from '../../components/tables/types';
import { NotificationProvider } from '../../components/notifications';
import { ex, type ExampleRegistry } from './types';

interface Product {
  id: string;
  name: string;
  brand: string;
  status: 'active' | 'draft' | 'archived';
  price: number;
  stock: number;
}

const PRODUCTS: Product[] = [
  { id: '1', name: 'Wireless Headphones', brand: 'Acme', status: 'active', price: 129, stock: 42 },
  { id: '2', name: 'Mechanical Keyboard', brand: 'Globex', status: 'active', price: 89, stock: 17 },
  { id: '3', name: 'USB-C Docking Station', brand: 'Initech', status: 'draft', price: 199, stock: 8 },
  { id: '4', name: 'Laptop Stand', brand: 'Acme', status: 'archived', price: 49, stock: 0 },
  { id: '5', name: 'Monitor Light Bar', brand: 'Umbrella', status: 'active', price: 79, stock: 63 },
  { id: '6', name: 'Ergonomic Chair', brand: 'Globex', status: 'draft', price: 349, stock: 5 },
];

const COLUMNS: ColumnDef<Product>[] = [
  { name: 'name', label: 'Name', sortable: true, searchable: true },
  { name: 'brand', label: 'Brand', sortable: true, searchable: true, toggleable: true },
  {
    name: 'status', label: 'Status', badge: true, sortable: true,
    color: (v) => (v === 'active' ? 'success' : v === 'draft' ? 'warning' : 'gray'),
    options: { active: 'Active', draft: 'Draft', archived: 'Archived' },
  },
  { name: 'price', label: 'Price', money: 'USD', sortable: true, alignment: 'end' },
  { name: 'stock', label: 'Stock', numeric: true, sortable: true, alignment: 'end' },
];

const FILTERS: FilterDef<Product>[] = [
  {
    name: 'status', kind: 'multi-select', label: 'Status',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'draft', label: 'Draft' },
      { value: 'archived', label: 'Archived' },
    ],
  },
  {
    name: 'brand', kind: 'select', label: 'Brand', searchable: true,
    options: ['Acme', 'Globex', 'Initech', 'Umbrella'].map((b) => ({ value: b, label: b })),
  },
];

const wrap = { width: '100%' } as const;

export const TABLES_EXAMPLES: ExampleRegistry = {
  'data-table': ex(
    () => (
      <NotificationProvider>
        <div style={wrap}>
          <DataTable<Product>
            heading="Products"
            description="Search, sort, filter and select — the full table engine."
            records={PRODUCTS}
            columns={COLUMNS}
            filters={FILTERS}
            searchable
            selectable
            defaultPerPage={5}
          />
        </div>
      </NotificationProvider>
    ),
    `import { DataTable } from 'filament-ui-react/components/tables';\nimport type { ColumnDef } from 'filament-ui-react/components/tables';\n\nconst columns: ColumnDef<Product>[] = [\n  { name: 'name', label: 'Name', sortable: true, searchable: true },\n  { name: 'status', label: 'Status', badge: true,\n    color: v => (v === 'active' ? 'success' : 'gray') },\n  { name: 'price', label: 'Price', money: 'USD', alignment: 'end' },\n];\n\n<DataTable heading="Products" records={products}\n  columns={columns} filters={filters} searchable selectable />`,
  ),
  'filter-form': ex(
    () => {
      const [state, setState] = useState<FilterState>({});
      return (
        <div style={{ width: '100%', maxWidth: '36rem' }}>
          <FilterForm<Product> filters={FILTERS} state={state} onChange={setState} />
          <p style={{ marginTop: '1rem' }}>
            Active filter state: <code>{JSON.stringify(state)}</code>
          </p>
        </div>
      );
    },
    `import { FilterForm } from 'filament-ui-react/components/tables';\nimport type { FilterDef, FilterState } from 'filament-ui-react/components/tables';\n\nconst [state, setState] = useState<FilterState>({});\n\n<FilterForm filters={filters} state={state} onChange={setState} />`,
  ),
};
