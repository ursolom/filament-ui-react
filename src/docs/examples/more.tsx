'use client';

/**
 * Curated extra examples for major components — depth beyond the
 * basic example, the generated variants/states examples every page
 * gets, and the integration sections. Keyed by component slug;
 * merged into the page's example list by ./index and mirrored into
 * the manifest (id + title) by
 * scripts/generate-docs-examples-manifest.mjs.
 */

import { useState } from 'react';
import { Action } from '../../components/actions';
import {
  FileUpload,
  Repeater,
  Select,
  TextInput,
  type UploadedFileItem,
} from '../../components/forms';
import {
  IconEntry,
  Infolist,
  TextEntry,
} from '../../components/infolists';
import { GlobalSearch, Sidebar } from '../../components/navigation';
import { Notification } from '../../components/notifications';
import { ListRecordsPage } from '../../components/panels';
import {
  Badge,
  Button,
  Dropdown,
  DropdownList,
  DropdownListItem,
  Modal,
} from '../../components/primitives';
import { Schema, Wizard } from '../../components/schemas';
import { DataTable } from '../../components/tables';
import { ChartWidget, StatsOverviewWidget } from '../../components/widgets';
import type { ExtraExample } from './types';

const wrap = { width: '100%', maxWidth: '36rem' } as const;
const wide = { width: '100%', maxWidth: '48rem' } as const;
const row = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.75rem',
} as const;

const EXISTING_IMAGE: UploadedFileItem = {
  id: 'img-1',
  name: 'hero.png',
  size: 184_320,
  type: 'image/png',
  url:
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#2563eb"/><circle cx="80" cy="42" r="18" fill="white" opacity="0.9"/><path d="M20 100c12-22 32-32 60-32s48 10 60 32z" fill="white" opacity="0.75"/></svg>',
    ),
  path: 'uploads/hero.png',
};

export const MORE_EXAMPLES: Record<string, ExtraExample[]> = {
  'file-upload': [
    {
      id: 'avatar-image',
      title: 'Avatar image with cropper',
      description:
        'Single image upload in avatar mode: circular preview, image editor/cropper, accept + size validation, and an existing stored file rendered from its URL.',
      demo: () => {
        const [file, setFile] = useState<UploadedFileItem | null>(EXISTING_IMAGE);
        return (
          <div style={wrap}>
            <FileUpload
              name="avatar"
              label="Avatar"
              image
              avatar
              circleCropper
              imageEditor
              accept={['image/*']}
              maxSizeKb={2048}
              helperText="PNG or JPG, up to 2 MB. Click the image to crop."
              value={file}
              onChange={(next) => setFile(Array.isArray(next) ? next[0] : next)}
            />
          </div>
        );
      },
      code: `import { FileUpload, type UploadedFileItem }
  from 'filament-ui-react/components/forms/file-upload';

const [file, setFile] = useState<UploadedFileItem | null>(
  record.avatar, // { id, name, size, type, url, path } from your API
);

<FileUpload
  name="avatar"
  label="Avatar"
  image
  avatar
  circleCropper
  imageEditor
  accept={['image/*']}
  maxSizeKb={2048}
  value={file}
  onChange={(next) => setFile(Array.isArray(next) ? next[0] : next)}
  upload={{ url: '/api/uploads', fieldName: 'image',
    deleteUrl: '/api/uploads/{id}' }}
/>`,
    },
    {
      id: 'gallery-grid',
      title: 'Multiple files, grid panel, reorderable',
      description:
        'Gallery mode: multiple images in a grid panel with drag reorder, preview/open/download actions, append behaviour and a file-count limit.',
      demo: () => {
        const [files, setFiles] = useState<UploadedFileItem[]>([
          EXISTING_IMAGE,
          { ...EXISTING_IMAGE, id: 'img-2', name: 'detail.png', path: 'uploads/detail.png' },
        ]);
        return (
          <div style={wide}>
            <FileUpload
              name="gallery"
              label="Product gallery"
              image
              multiple
              appendFiles
              reorderable
              previewable
              openable
              downloadable
              deletable
              panelLayout="grid"
              maxFiles={8}
              maxParallelUploads={3}
              accept={['image/*']}
              value={files}
              onChange={(next) =>
                setFiles(Array.isArray(next) ? next : next ? [next] : [])
              }
            />
          </div>
        );
      },
      code: `<FileUpload
  name="gallery"
  label="Product gallery"
  image
  multiple
  appendFiles
  reorderable
  previewable
  openable
  downloadable
  panelLayout="grid"
  maxFiles={8}
  maxParallelUploads={3}
  accept={['image/*']}
  value={files}
  onChange={setFiles}
  upload={{ url: '/api/uploads', data: { folder: 'gallery' } }}
/>
// Persist files.map(f => f.path) in order — reorder is state order.`,
    },
    {
      id: 'stored-images-compact',
      title: 'Stored images (compact panel)',
      description:
        'Existing stored images in the default compact panel — the product-form shape: each preview renders at image-preview height with the file name overlaid, not as a cropped strip.',
      demo: () => {
        const [files, setFiles] = useState<UploadedFileItem[]>([
          EXISTING_IMAGE,
          { ...EXISTING_IMAGE, id: 'img-2', name: 'detail.png', path: 'uploads/detail.png' },
        ]);
        return (
          <div style={wide}>
            <FileUpload
              name="images"
              label="Images"
              image
              multiple
              accept={['image/*']}
              value={files}
              onChange={(next) =>
                setFiles(Array.isArray(next) ? next : next ? [next] : [])
              }
            />
          </div>
        );
      },
      code: `<FileUpload
  name="images"
  label="Images"
  image
  multiple
  accept={['image/*']}
  value={files} // stored items: { id, name, size, type, url, path }
  onChange={setFiles}
  upload={{ url: '/api/uploads' }}
/>`,
    },
    {
      id: 'documents-validation',
      title: 'Documents with validation states',
      description:
        'Non-image documents: extension accept list, min/max file counts, paste support, idle label and a server-style error under the field.',
      demo: () => {
        const [files, setFiles] = useState<UploadedFileItem[]>([]);
        const [showError, setShowError] = useState(true);
        return (
          <div style={wrap}>
            <FileUpload
              name="contracts"
              label="Signed contracts"
              multiple
              pasteable
              accept={['.pdf', '.docx']}
              maxSizeKb={10240}
              minFiles={1}
              maxFiles={5}
              idleLabel="Drop PDFs here or click to browse"
              helperText="PDF or DOCX, up to 10 MB each."
              error={showError && files.length === 0 ? 'Attach at least one contract.' : undefined}
              value={files}
              onChange={(next) => {
                setFiles(Array.isArray(next) ? next : next ? [next] : []);
                setShowError(false);
              }}
            />
          </div>
        );
      },
      code: `<FileUpload
  name="contracts"
  label="Signed contracts"
  multiple
  pasteable
  accept={['.pdf', '.docx']}
  maxSizeKb={10240}
  minFiles={1}
  maxFiles={5}
  idleLabel="Drop PDFs here or click to browse"
  error={errors.contracts}
  value={files}
  onChange={setFiles}
/>`,
    },
  ],

  select: [
    {
      id: 'async-search',
      title: 'Async searchable options',
      description:
        'Server-driven options: loadOptions is called (debounced, abortable) as the user types; clearable resets to null.',
      demo: () => {
        const [value, setValue] = useState<string | null>(null);
        const brands = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Stark'];
        return (
          <div style={wrap}>
            <Select
              name="brand_id"
              label="Brand"
              placeholder="Search brands…"
              searchable
              clearable
              value={value}
              onChange={(next) => setValue(next as string | null)}
              loadOptions={async (search) => {
                await new Promise((resolve) => setTimeout(resolve, 250));
                return brands
                  .filter((brand) =>
                    brand.toLowerCase().includes(search.toLowerCase()),
                  )
                  .map((brand) => ({ value: brand.toLowerCase(), label: brand }));
              }}
            />
          </div>
        );
      },
      code: `<Select
  name="brand_id"
  label="Brand"
  searchable
  clearable
  value={brandId}
  onChange={setBrandId}
  loadOptions={async (search, signal) => {
    const res = await fetch('/api/brands?search=' + search, { signal });
    const rows = await res.json();
    return rows.map((row) => ({ value: row.id, label: row.name }));
  }}
/>
// Zero-code version: optionsEndpoint="/api/brands"`,
    },
    {
      id: 'multiple-reorderable',
      title: 'Multiple, reorderable, with limit',
      description:
        'Multi-select with drag-reorderable chips and a maximum selection count.',
      demo: () => {
        const [value, setValue] = useState<string[]>(['ts', 'css']);
        return (
          <div style={wrap}>
            <Select
              name="skills"
              label="Skills (max 3)"
              multiple
              reorderable
              maxItems={3}
              value={value}
              onChange={(next) => setValue((next as string[]) ?? [])}
              options={[
                { value: 'ts', label: 'TypeScript' },
                { value: 'css', label: 'CSS' },
                { value: 'a11y', label: 'Accessibility' },
                { value: 'rtl', label: 'RTL layouts' },
                { value: 'go', label: 'Go' },
              ]}
            />
          </div>
        );
      },
      code: `<Select
  name="skills"
  label="Skills (max 3)"
  multiple
  reorderable
  maxItems={3}
  value={skills}
  onChange={setSkills}
  options={skillOptions}
/>`,
    },
  ],

  'text-input': [
    {
      id: 'affixes-copyable',
      title: 'Prefix, suffix and copyable',
      description:
        'Currency-style affixes with icons, plus a copyable API-key field.',
      demo: () => {
        const [price, setPrice] = useState('129.00');
        return (
          <div style={{ ...wrap, display: 'grid', gap: '1rem' }}>
            <TextInput
              name="price"
              label="Price"
              prefix="$"
              suffix="USD"
              prefixIcon="o-banknotes"
              value={price}
              onChange={(next) => setPrice(String(next ?? ''))}
            />
            <TextInput
              name="api_key"
              label="API key"
              copyable
              readOnly
              value="sk_live_example_key"
              onChange={() => {}}
            />
          </div>
        );
      },
      code: `<TextInput name="price" label="Price" prefix="$" suffix="USD"
  prefixIcon="o-banknotes" value={price} onChange={setPrice} />

<TextInput name="api_key" label="API key" copyable readOnly
  value={apiKey} onChange={() => {}} />`,
    },
    {
      id: 'password-validation',
      title: 'Revealable password with validation',
      description:
        'Password reveal toggle, helper text and a live validation error.',
      demo: () => {
        const [password, setPassword] = useState('short');
        return (
          <div style={wrap}>
            <TextInput
              name="password"
              label="Password"
              type="password"
              revealable
              required
              helperText="At least 12 characters."
              error={
                password.length < 12
                  ? 'Password must be at least 12 characters.'
                  : undefined
              }
              value={password}
              onChange={(next) => setPassword(String(next ?? ''))}
            />
          </div>
        );
      },
      code: `<TextInput
  name="password"
  label="Password"
  type="password"
  revealable
  required
  helperText="At least 12 characters."
  error={errors.password}
  value={password}
  onChange={setPassword}
/>`,
    },
  ],

  repeater: [
    {
      id: 'collapsible-cloneable',
      title: 'Collapsible, cloneable, numbered items',
      description:
        'Item chrome: collapse, clone, reorder, item numbers/labels and min/max counts.',
      demo: () => {
        const [items, setItems] = useState([
          { id: '1', name: 'First member' },
          { id: '2', name: 'Second member' },
        ]);
        return (
          <div style={wide}>
            <Repeater
              name="members"
              label="Team members"
              value={items}
              onChange={setItems}
              createItem={() => ({ id: crypto.randomUUID(), name: '' })}
              renderItem={(item, index, updateItem) => (
                <TextInput
                  name={`members.${index}.name`}
                  label="Name"
                  value={String(item.name ?? '')}
                  onChange={(name) => updateItem({ name: String(name ?? '') })}
                />
              )}
              collapsible
              cloneable
              reorderable="both"
              itemNumbers
              itemLabel={(item) => String(item.name || 'New member')}
              minItems={1}
              maxItems={5}
              addActionLabel="Add member"
            />
          </div>
        );
      },
      code: `<Repeater
  name="members"
  label="Team members"
  value={members}
  onChange={setMembers}
  createItem={() => ({ id: crypto.randomUUID(), name: '' })}
  renderItem={(item, index, updateItem) => (
    <TextInput name={\`members.\${index}.name\`} label="Name"
      value={item.name}
      onChange={(name) => updateItem({ name })} />
  )}
  collapsible
  cloneable
  reorderable="both"
  itemNumbers
  minItems={1}
  maxItems={5}
/>`,
    },
  ],

  'data-table': [
    {
      id: 'striped-column-manager',
      title: 'Striped, column manager, filters above content',
      description:
        'Table chrome options: striped rows, toggleable columns via the column manager, filters rendered above the table and a default sort.',
      demo: () => (
        <div style={wide}>
          <DataTable
            heading="Products"
            records={[
              { id: '1', name: 'Wireless Headphones', status: 'active', price: 129 },
              { id: '2', name: 'Mechanical Keyboard', status: 'active', price: 89 },
              { id: '3', name: 'USB-C Dock', status: 'draft', price: 199 },
              { id: '4', name: 'Laptop Stand', status: 'archived', price: 49 },
            ]}
            columns={[
              { name: 'name', label: 'Name', sortable: true, searchable: true },
              { name: 'status', label: 'Status', badge: true, toggleable: true },
              { name: 'price', label: 'Price', money: 'USD', sortable: true, alignment: 'end' },
            ]}
            filters={[
              {
                name: 'status',
                kind: 'select',
                label: 'Status',
                options: [
                  { value: 'active', label: 'Active' },
                  { value: 'draft', label: 'Draft' },
                  { value: 'archived', label: 'Archived' },
                ],
              },
            ]}
            filtersLayout="above-content"
            searchable
            striped
            columnManager
            selectable
            defaultSort={{ column: 'price', direction: 'desc' }}
          />
        </div>
      ),
      code: `<DataTable
  heading="Products"
  records={products}
  columns={columns}
  filters={filters}
  filtersLayout="above-content"
  searchable
  striped
  columnManager
  selectable
  defaultSort={{ column: 'price', direction: 'desc' }}
/>`,
    },
  ],

  action: [
    {
      id: 'form-modal',
      title: 'Form modal action with validation',
      description:
        'The full lifecycle: fillForm seeds the modal, validate keeps it open with field errors, onRun receives the submitted data.',
      demo: () => {
        const [log, setLog] = useState('Nothing run yet');
        return (
          <div style={row}>
            <Action
              def={{
                name: 'rename',
                label: 'Rename record',
                icon: 'o-pencil-square',
                fillForm: { name: 'Example record' },
                form: () => (
                  <TextInput name="name" label="Name" defaultValue="Example record" />
                ),
                validate: (data) =>
                  String(data.name ?? '').trim()
                    ? null
                    : { name: 'Name is required.' },
                onRun: () => setLog('Renamed (form submitted)'),
              }}
            />
            <Badge color="gray">{log}</Badge>
          </div>
        );
      },
      code: `<Action def={{
  name: 'rename',
  label: 'Rename record',
  icon: 'o-pencil-square',
  fillForm: { name: record.name },
  form: () => <TextInput name="name" label="Name" />,
  validate: (data) =>
    String(data.name ?? '').trim() ? null : { name: 'Name is required.' },
  request: { url: '/api/records/' + record.id, method: 'PATCH' },
}} />`,
    },
  ],

  wizard: [
    {
      id: 'contained-skippable',
      title: 'Contained, skippable wizard in schema state',
      description:
        'Steps share one schema state object; skippable lets users jump ahead, contained adds card chrome.',
      demo: () => {
        const [data, setData] = useState<Record<string, unknown>>({ name: '', city: '' });
        const [done, setDone] = useState(false);
        return (
          <div style={wide}>
            <Schema state={data} onStateChange={setData}>
              <Wizard
                contained
                skippable
                onSubmit={() => setDone(true)}
                steps={[
                  {
                    id: 'customer',
                    label: 'Customer',
                    icon: 'o-user',
                    content: <TextInput name="name" label="Name" required />,
                  },
                  {
                    id: 'shipping',
                    label: 'Shipping',
                    icon: 'o-truck',
                    content: <TextInput name="city" label="City" />,
                  },
                  {
                    id: 'review',
                    label: 'Review',
                    icon: 'o-check-circle',
                    content: (
                      <p style={{ margin: 0 }}>
                        {String(data.name || '—')} · {String(data.city || '—')}
                      </p>
                    ),
                  },
                ]}
              />
            </Schema>
            {done ? (
              <p style={{ marginTop: '1rem' }}>
                <Badge color="success">Submitted {JSON.stringify(data)}</Badge>
              </p>
            ) : null}
          </div>
        );
      },
      code: `<Schema state={data} onStateChange={setData}>
  <Wizard contained skippable onSubmit={() => save(data)} steps={[
    { id: 'customer', label: 'Customer', icon: 'o-user',
      content: <TextInput name="name" label="Name" required /> },
    { id: 'shipping', label: 'Shipping', icon: 'o-truck',
      content: <TextInput name="city" label="City" /> },
    { id: 'review', label: 'Review', icon: 'o-check-circle',
      content: <ReviewStep data={data} /> },
  ]} />
</Schema>`,
    },
  ],

  'global-search': [
    {
      id: 'async-results',
      title: 'Async backend search',
      description:
        'onSearch queries your API (debounced, abort signal provided) and returns grouped results; errors surface in the dropdown.',
      demo: () => {
        const [selected, setSelected] = useState('Type to search products and orders');
        const catalog = [
          { id: 'p1', title: 'Wireless Headphones', group: 'Products' },
          { id: 'p2', title: 'Mechanical Keyboard', group: 'Products' },
          { id: 'o1', title: 'Order #1042', group: 'Orders' },
          { id: 'o2', title: 'Order #1043', group: 'Orders' },
        ];
        return (
          <div style={wrap}>
            <GlobalSearch
              placeholder="Search products and orders…"
              onSearch={async (query) => {
                await new Promise((resolve) => setTimeout(resolve, 200));
                const hits = catalog.filter((item) =>
                  item.title.toLowerCase().includes(query.toLowerCase()),
                );
                return ['Products', 'Orders']
                  .map((label) => ({
                    label,
                    results: hits
                      .filter((hit) => hit.group === label)
                      .map((hit) => ({ id: hit.id, title: hit.title })),
                  }))
                  .filter((group) => group.results.length > 0);
              }}
              onSelect={(result, group) =>
                setSelected(`${group.label}: ${result.title}`)
              }
            />
            <p style={{ marginTop: '1rem' }}>
              <Badge color="gray">{selected}</Badge>
            </p>
          </div>
        );
      },
      code: `<GlobalSearch
  placeholder="Search products and orders…"
  onSearch={async (query, signal) => {
    const res = await fetch('/api/search?q=' + query, { signal });
    return res.json(); // [{ label: 'Products', results: [{ id, title }] }]
  }}
  onSelect={(result, group) => navigate(result)}
/>`,
    },
  ],

  sidebar: [
    {
      id: 'groups-badges-collapsed',
      title: 'Groups, badges and collapsed rail',
      description:
        'Navigation groups with badges, an active item, and the collapsed icon rail toggled live.',
      demo: () => {
        const [collapsed, setCollapsed] = useState(false);
        return (
          <div style={{ display: 'grid', gap: '1rem', width: '100%' }}>
            <div style={row}>
              <Button color="gray" outlined onClick={() => setCollapsed((c) => !c)}>
                {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              </Button>
            </div>
            <div style={{ maxWidth: collapsed ? '5rem' : '18rem' }}>
              <Sidebar
                collapsed={collapsed}
                onCollapsedChange={setCollapsed}
                currentUrl="/admin/products"
                groups={[
                  {
                    label: 'Shop',
                    items: [
                      { label: 'Products', href: '/admin/products', icon: 'o-shopping-bag', badge: 128 },
                      { label: 'Orders', href: '/admin/orders', icon: 'o-shopping-cart', badge: 12 },
                      { label: 'Customers', href: '/admin/customers', icon: 'o-users' },
                    ],
                  },
                  {
                    label: 'System',
                    items: [
                      { label: 'Settings', href: '/admin/settings', icon: 'o-cog-6-tooth' },
                    ],
                  },
                ]}
              />
            </div>
          </div>
        );
      },
      code: `<Sidebar
  collapsed={collapsed}
  onCollapsedChange={setCollapsed}
  currentUrl={pathname}
  groups={[
    { label: 'Shop', items: [
      { label: 'Products', href: '/admin/products',
        icon: 'o-shopping-bag', badge: 128 },
      { label: 'Orders', href: '/admin/orders', icon: 'o-shopping-cart' },
    ] },
    { label: 'System', items: [
      { label: 'Settings', href: '/admin/settings', icon: 'o-cog-6-tooth' },
    ] },
  ]}
/>`,
    },
  ],

  'stats-overview-widget': [
    {
      id: 'polling-stats',
      title: 'Polling stats with trends',
      description:
        'Live-refreshing KPI cards: onPoll refetches on an interval, sparklines and trend colors come from the stat definitions.',
      demo: () => {
        const [revenue, setRevenue] = useState(48210);
        return (
          <div style={wide}>
            <StatsOverviewWidget
              heading="Live KPIs"
              description="Polls every 5 seconds in this demo."
              pollingInterval={5000}
              onPoll={() => setRevenue((value) => value + 37)}
              stats={[
                {
                  label: 'Revenue',
                  value: `$${revenue.toLocaleString()}`,
                  icon: 'o-banknotes',
                  description: '+12.5% vs last month',
                  color: 'success',
                  chart: [12, 19, 15, 25, 22, 30, 28],
                },
                {
                  label: 'Orders',
                  value: '1,284',
                  icon: 'o-shopping-cart',
                  description: '-3.1% vs last month',
                  color: 'danger',
                  chart: [30, 26, 28, 21, 23, 18, 20],
                },
              ]}
            />
          </div>
        );
      },
      code: `<StatsOverviewWidget
  heading="Live KPIs"
  pollingInterval={5000}
  onPoll={refetchKpis}
  stats={[
    { label: 'Revenue', value: '$48,210', icon: 'o-banknotes',
      description: '+12.5% vs last month', color: 'success',
      chart: [12, 19, 15, 25, 22, 30, 28] },
    { label: 'Orders', value: '1,284', icon: 'o-shopping-cart' },
  ]}
/>`,
    },
  ],

  'chart-widget': [
    {
      id: 'type-switcher',
      title: 'Switchable chart type',
      description:
        'One dataset, every chart type: the type prop re-renders the same data as line, bar or doughnut.',
      demo: () => {
        const [type, setType] = useState<'line' | 'bar' | 'doughnut'>('line');
        return (
          <div style={{ display: 'grid', gap: '1rem', width: '100%' }}>
            <div style={row}>
              {(['line', 'bar', 'doughnut'] as const).map((option) => (
                <Button
                  key={option}
                  color={type === option ? 'primary' : 'gray'}
                  outlined={type !== option}
                  onClick={() => setType(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
            <div style={wide}>
              <ChartWidget
                type={type}
                heading="Signups"
                maxHeight="220px"
                data={{
                  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
                  datasets: [{ label: 'Signups', data: [5, 9, 7, 12, 15], fill: true }],
                }}
              />
            </div>
          </div>
        );
      },
      code: `const [type, setType] = useState<'line' | 'bar' | 'doughnut'>('line');

<ChartWidget
  type={type}
  heading="Signups"
  data={{
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [{ label: 'Signups', data: [5, 9, 7, 12, 15], fill: true }],
  }}
/>`,
    },
  ],

  modal: [
    {
      id: 'slide-over',
      title: 'Slide-over panel',
      description:
        'The same modal as a slide-over from the end edge, with sticky footer actions.',
      demo: () => {
        const [open, setOpen] = useState(false);
        return (
          <>
            <Button color="gray" outlined onClick={() => setOpen(true)}>
              Open slide-over
            </Button>
            <Modal
              open={open}
              onClose={() => setOpen(false)}
              slideOver
              heading="Edit product"
              description="Slide-overs keep the list visible behind the panel."
              stickyFooter
              footer={
                <div style={{ ...row, justifyContent: 'flex-end' }}>
                  <Button color="gray" outlined onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => setOpen(false)}>Save</Button>
                </div>
              }
            >
              <TextInput name="name" label="Name" defaultValue="Wireless Headphones" />
            </Modal>
          </>
        );
      },
      code: `<Modal
  open={open}
  onClose={() => setOpen(false)}
  slideOver
  heading="Edit product"
  stickyFooter
  footer={<SaveActions onCancel={close} onSave={save} />}
>
  <TextInput name="name" label="Name" />
</Modal>`,
    },
  ],

  dropdown: [
    {
      id: 'menu-items',
      title: 'Menu with icons, badges and danger item',
      description:
        'Dropdown items with icons, a badge, a divider and a destructive action.',
      demo: () => {
        const [log, setLog] = useState('No item chosen');
        return (
          <div style={row}>
            <Dropdown
              trigger={<Button color="gray" outlined>Record actions</Button>}
            >
              <DropdownList>
                <DropdownListItem icon="o-pencil-square" onClick={() => setLog('Edit')}>
                  Edit
                </DropdownListItem>
                <DropdownListItem
                  icon="o-document-duplicate"
                  badge="Pro"
                  badgeColor="info"
                  onClick={() => setLog('Duplicate')}
                >
                  Duplicate
                </DropdownListItem>
                <DropdownListItem icon="o-archive-box" onClick={() => setLog('Archive')}>
                  Archive
                </DropdownListItem>
                <DropdownListItem
                  icon="o-trash"
                  color="danger"
                  onClick={() => setLog('Delete')}
                >
                  Delete
                </DropdownListItem>
              </DropdownList>
            </Dropdown>
            <Badge color="gray">{log}</Badge>
          </div>
        );
      },
      code: `<Dropdown trigger={<Button color="gray" outlined>Record actions</Button>}>
  <DropdownList>
    <DropdownListItem icon="o-pencil-square" onClick={edit}>
      Edit
    </DropdownListItem>
    <DropdownListItem icon="o-document-duplicate" badge="Pro"
      badgeColor="info" onClick={duplicate}>
      Duplicate
    </DropdownListItem>
    <DropdownListItem icon="o-trash" color="danger" onClick={destroy}>
      Delete
    </DropdownListItem>
  </DropdownList>
</Dropdown>`,
    },
  ],

  notification: [
    {
      id: 'with-actions',
      title: 'Notification with actions',
      description:
        'Action buttons inside the toast.',
      demo: () => {
        const [log, setLog] = useState('Waiting…');
        return (
          <div style={{ display: 'grid', gap: '1rem', width: '100%', maxWidth: '28rem' }}>
            <Notification
              title="Import finished"
              body="128 products imported, 2 skipped."
              status="success"
              actions={[
                { id: 'view', label: 'View products', onClick: () => setLog('View products') },
                { id: 'report', label: 'Download report', onClick: () => setLog('Download report') },
              ]}
              onClose={() => setLog('Dismissed')}
            />
            <Badge color="gray">{log}</Badge>
          </div>
        );
      },
      code: `notify({
  title: 'Import finished',
  body: '128 products imported, 2 skipped.',
  status: 'success',
  actions: [
    { id: 'view', label: 'View products', onClick: () => navigate('/products') },
    { id: 'report', label: 'Download report', onClick: downloadReport },
  ],
});`,
    },
  ],

  infolist: [
    {
      id: 'record-summary',
      title: 'Record summary with mixed entries',
      description:
        'Text, badge-style and boolean icon entries composed in a two-column infolist.',
      demo: () => (
        <div style={wide}>
          <Infolist columns={{ default: 1, md: 2 }}>
            <TextEntry name="name" label="Name" value="Wireless Headphones" />
            <TextEntry name="sku" label="SKU" value="SKU-1001" copyable />
            <TextEntry name="status" label="Status" value="active" badge color="success" />
            <IconEntry name="in_stock" label="In stock" value boolean />
          </Infolist>
        </div>
      ),
      code: `<Infolist columns={{ default: 1, md: 2 }}>
  <TextEntry name="name" label="Name" value={product.name} />
  <TextEntry name="sku" label="SKU" value={product.sku} copyable />
  <TextEntry name="status" label="Status" value={product.status}
    badge color="success" />
  <IconEntry name="in_stock" label="In stock"
    value={product.stock > 0} boolean />
</Infolist>`,
    },
  ],

  'list-records-page': [
    {
      id: 'tabs-search-bulk',
      title: 'Tabs, search and selectable table',
      description:
        'Status tabs filter the table, search runs over the records, and row selection enables bulk actions.',
      demo: () => {
        const [tab, setTab] = useState('all');
        const records = [
          { id: '1', name: 'Wireless Headphones', status: 'active' },
          { id: '2', name: 'Mechanical Keyboard', status: 'active' },
          { id: '3', name: 'USB-C Dock', status: 'draft' },
        ];
        const filtered =
          tab === 'all' ? records : records.filter((r) => r.status === tab);
        return (
          <div style={wide}>
            <ListRecordsPage
              heading="Products"
              tabs={[
                { id: 'all', label: 'All', badge: records.length },
                { id: 'active', label: 'Active' },
                { id: 'draft', label: 'Draft' },
              ]}
              activeTabId={tab}
              onTabChange={setTab}
              table={{
                records: filtered,
                columns: [
                  { name: 'name', label: 'Name', sortable: true, searchable: true },
                  { name: 'status', label: 'Status', badge: true },
                ],
                searchable: true,
                selectable: true,
              }}
            />
          </div>
        );
      },
      code: `<ListRecordsPage
  heading="Products"
  tabs={[
    { id: 'all', label: 'All', badge: total },
    { id: 'active', label: 'Active' },
    { id: 'draft', label: 'Draft' },
  ]}
  activeTabId={tab}
  onTabChange={setTab}
  table={{ records, columns, searchable: true, selectable: true }}
/>`,
    },
  ],

  schema: [
    {
      id: 'api-errors',
      title: 'Schema state with API validation errors',
      description:
        'One state object for the whole form; server 422 errors map onto fields by name.',
      demo: () => {
        const [data, setData] = useState<Record<string, unknown>>({
          name: '',
          email: 'not-an-email',
        });
        return (
          <div style={wrap}>
            <Schema
              state={data}
              onStateChange={setData}
              errors={{ email: ['Enter a valid email address.'] }}
            >
              <div style={{ display: 'grid', gap: '1rem' }}>
                <TextInput name="name" label="Name" required />
                <TextInput name="email" label="Email" type="email" required />
              </div>
            </Schema>
            <p style={{ marginTop: '1rem' }}>
              <Badge color="gray">{JSON.stringify(data)}</Badge>
            </p>
          </div>
        );
      },
      code: `const [data, setData] = useState({ name: '', email: '' });
const [errors, setErrors] = useState({});

<Schema state={data} onStateChange={setData} errors={errors}>
  <TextInput name="name" label="Name" required />
  <TextInput name="email" label="Email" type="email" required />
</Schema>
// On submit: POST data; a 422 { errors: { email: [...] } }
// response goes straight into setErrors.`,
    },
  ],
};
