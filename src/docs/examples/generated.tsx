/**
 * Generated examples: the second and third live example on every
 * component page, derived from the component's real props metadata
 * so all 187 pages show multiple examples — not one — without
 * hand-writing 374 demos that would drift from the API.
 *
 * - "Variants & states" renders the actual component once per value
 *   of its most meaningful variant prop (color/size/alignment/…),
 *   or once per boolean feature toggle when it has no variant prop,
 *   or with varied content when it has neither.
 * - "States & composition" renders the default, disabled, read-only,
 *   error, loading and helper-text states the component supports
 *   (falling back to content composition for display components).
 *
 * Tiles render the real component with sensible base props (the
 * same stubs the generic preview uses, expanded so host-data
 * components render meaningfully). Each tile is error-boundaried by
 * the caller; tests/docs.test.tsx renders every tile of every
 * component and asserts none crash.
 */

import { createElement, type ComponentType, type ReactNode } from 'react';
import type { ComponentDoc } from '../components-data';
import type { DocProp } from '../component-meta';
import { variantValues } from '../features';

export type TileValue = string | boolean | number | null | string[];

export interface ExampleTile {
  label: string;
  overrides: Record<string, TileValue>;
}

export interface GeneratedExample {
  id: 'variants' | 'states';
  title: string;
  description: string;
  tiles: ExampleTile[];
  code: string;
}

/* ------------------------------------------------------------------ */
/* Base props: sensible values for the real prop names                 */
/* ------------------------------------------------------------------ */

const AVATAR_SRC =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#2563eb"/><circle cx="40" cy="30" r="14" fill="white" opacity="0.9"/><path d="M16 70c0-13 10-24 24-24s24 11 24 24" fill="white" opacity="0.9"/></svg>',
  );

const SAMPLE_RECORDS = [
  { id: '1', name: 'Example record', status: 'active', price: 42 },
  { id: '2', name: 'Second record', status: 'draft', price: 18 },
  { id: '3', name: 'Third record', status: 'active', price: 97 },
];
const SAMPLE_COLUMNS = [
  { name: 'name', label: 'Name', sortable: true, searchable: true },
  { name: 'status', label: 'Status', badge: true },
  { name: 'price', label: 'Price', money: 'USD', sortable: true },
];
const SAMPLE_OPTIONS = [
  { value: 'one', label: 'One' },
  { value: 'two', label: 'Two' },
  { value: 'three', label: 'Three' },
];
const SAMPLE_ITEMS = [
  { id: 'home', label: 'Home', title: 'Home', href: '#example', icon: 'o-home' },
  {
    id: 'records',
    label: 'Records',
    title: 'Records',
    href: '#example',
    icon: 'o-document-text',
  },
  {
    id: 'settings',
    label: 'Settings',
    title: 'Settings',
    href: '#example',
    icon: 'o-cog-6-tooth',
  },
];

/** Value stub by slug first, then by the prop's real type. */
function valueStub(doc: ComponentDoc, prop: DocProp): unknown {
  switch (doc.slug) {
    case 'file-upload':
      return [];
    case 'checkbox':
    case 'forms-toggle':
    case 'primitives-toggle':
      return true;
    case 'slider':
      return 50;
    case 'key-value':
    case 'key-value-entry':
      return { plan: 'pro', region: 'eu' };
    case 'color-picker':
    case 'color-entry':
      return '#2563eb';
    case 'date-picker':
      return '2026-12-23';
    case 'date-time-picker':
      return '2026-12-23T10:30';
    case 'time-picker':
      return '10:30';
    case 'select':
    case 'radio':
    case 'toggle-buttons':
    case 'morph-to-select':
    case 'table-select':
    case 'modal-table-select':
      return null;
    case 'icon-entry':
      return 'o-check-circle';
    case 'image-entry':
      return AVATAR_SRC;
    case 'code-entry':
      return 'const total = records.length;';
    case 'animated-stat-value':
      return '48,210';
    default:
      break;
  }
  if (/\[\]/.test(prop.type)) return [];
  if (/boolean/.test(prop.type)) return true;
  if (/number/.test(prop.type)) return 50;
  if (/Record</.test(prop.type)) return {};
  return 'Example';
}

/**
 * Base props for rendering a component bare: only props that exist
 * in its metadata (plus slug-specific inherited props the metadata
 * extractor cannot see), with host-data stubs shaped like the real
 * definitions.
 */
export function basePropsFor(
  doc: ComponentDoc,
  props: DocProp[],
): Record<string, unknown> {
  const has = (name: string) => props.some((p) => p.name === name);
  const out: Record<string, unknown> = {};
  const set = (name: string, value: unknown) => {
    if (has(name)) out[name] = value;
  };

  set('label', doc.name);
  set('heading', doc.name);
  set('title', doc.name);
  set('description', 'Example description.');
  set('subheading', 'Example subheading.');
  set('content', 'Example content');
  set('placeholder', 'Example');
  set('name', doc.slug.includes('icon') ? 'o-home' : 'example');
  set('id', 'example');
  set('href', '#example');
  set('src', AVATAR_SRC);
  set('alt', 'Example image');
  set('icon', 'o-home');
  set('checked', true);
  set('open', false);
  set('items', SAMPLE_ITEMS);
  set('records', SAMPLE_RECORDS);
  set('columns', SAMPLE_COLUMNS);
  set('options', SAMPLE_OPTIONS);
  set('stats', [
    { label: 'Revenue', value: '$48,210', description: '+12% this month' },
    { label: 'Orders', value: '1,284', description: '+4% this month' },
  ]);
  set('data', {
    labels: ['Jan', 'Feb', 'Mar', 'Apr'],
    datasets: [{ label: 'Series', data: [3, 7, 5, 9] }],
  });
  set('filters', [
    {
      name: 'status',
      kind: 'select',
      label: 'Status',
      options: [
        { value: 'active', label: 'Active' },
        { value: 'draft', label: 'Draft' },
      ],
    },
  ]);
  set('state', {});
  set('errors', []);
  if (doc.category === 'navigation' || doc.slug === 'global-search') set('groups', [
    {
      label: 'Main',
      items: SAMPLE_ITEMS,
      results: [
        { id: 'r1', title: 'Example record', href: '#example' },
        { id: 'r2', title: 'Second record', href: '#example' },
      ],
    },
  ]);
  set('steps', [
    { id: 'details', label: 'Details', content: 'Details step content.' },
    { id: 'review', label: 'Review', content: 'Review step content.' },
  ]);
  set('types', [
    {
      value: 'post',
      label: 'Post',
      icon: 'o-document-text',
      options: [{ value: 'p1', label: 'First post' }],
    },
    {
      value: 'video',
      label: 'Video',
      icon: 'o-video-camera',
      options: [{ value: 'v1', label: 'First video' }],
    },
  ]);
  set('blocks', [
    {
      type: 'hero',
      label: 'Hero section',
      icon: 'o-sparkles',
      defaultData: { heading: 'Build faster' },
      render: () => createElement('p', null, 'Hero block'),
      itemLabel: () => 'Hero section',
    },
  ]);
  set('managers', [
    {
      id: 'comments',
      title: 'Comments',
      icon: 'o-chat-bubble-left-right',
      badge: 2,
      content: createElement('p', null, '2 comments on this record.'),
    },
    {
      id: 'attachments',
      title: 'Attachments',
      icon: 'o-paper-clip',
      badge: 1,
      content: createElement('p', null, '1 file attached.'),
    },
  ]);
  set('jobs', [
    {
      id: 'job-1',
      kind: 'export',
      label: 'Export records',
      status: 'completed',
      downloadUrl: '#example',
      createdAt: '2026-12-21 10:00',
    },
    {
      id: 'job-2',
      kind: 'import',
      label: 'Import records',
      status: 'processing',
      processedRows: 40,
      totalRows: 100,
      createdAt: '2026-12-21 10:05',
    },
  ]);
  set('table', { records: SAMPLE_RECORDS, columns: SAMPLE_COLUMNS });
  set('relationship', 'comments');
  set('parent', { id: '1', name: 'Example record' });
  set('user', { name: 'Ada Lovelace', email: 'ada@example.com' });
  set('current', { id: 'acme', name: 'Acme' });
  set('tenants', [
    { id: 'acme', name: 'Acme' },
    { id: 'globex', name: 'Globex' },
  ]);
  set(
    'record',
    doc.slug === 'database-notification-item'
      ? {
          id: '1',
          data: {
            title: 'Order shipped',
            body: 'Order #1042 is on its way.',
            status: 'success',
          },
          readAt: null,
          createdAt: '2026-12-23T10:00:00.000Z',
        }
      : { id: '1', name: 'Example record', status: 'active' },
  );
  set(
    'def',
    doc.slug === 'action-group' || doc.slug === 'bulk-action-group'
      ? {
          label: 'Actions',
          actions: [
            { name: 'edit', label: 'Edit', icon: 'o-pencil-square' },
            { name: 'delete', label: 'Delete', icon: 'o-trash', color: 'danger' },
          ],
        }
      : {
          name: 'edit',
          label: 'Edit',
          icon: 'o-pencil-square',
          color: 'primary',
        },
  );
  set(
    'config',
    doc.slug === 'panel-shell' || doc.slug === 'panel-provider'
      ? { id: 'admin', path: '/admin', brandName: 'Example panel' }
      : {},
  );
  set('cluster', {
    id: 'content',
    label: 'Content cluster',
    navigationIcon: 'o-folder',
    path: '/admin/content',
    items: [
      { id: 'records', label: 'Records', icon: 'o-document-text', badge: 3 },
      { id: 'settings', label: 'Settings', icon: 'o-cog-6-tooth' },
    ],
  });
  set('selectedIds', ['1']);
  set('hooks', {});
  set('schemas', {});
  set('views', {});
  set('tables', {});
  set('anchorRef', { current: null });
  set('importer', { label: 'Import records' });
  set('exporter', { label: 'Export records' });
  set('widgets', []);
  set('navigation', undefined);
  if (out.navigation === undefined) delete out.navigation;
  const triggerProp = props.find((p) => p.name === 'trigger');
  if (triggerProp) {
    out.trigger = /=>/.test(triggerProp.type)
      ? () =>
          createElement('button', { type: 'button' }, `Open ${doc.name}`)
      : createElement('button', { type: 'button' }, `Open ${doc.name}`);
  }
  set('children', 'Example content');
  set('header', undefined);
  if (out.header === undefined) delete out.header;
  set('renderer', () => createElement('div', null, 'Custom rendered content'));
  set('component', () => createElement('div', null, 'Custom component content'));
  set('createItem', () => ({ id: 'item-1', name: '' }));
  set('renderItem', () => createElement('div', null, 'Item'));

  const valueProp = props.find((p) => p.name === 'value');
  if (valueProp) out.value = valueStub(doc, valueProp);

  // Every callback prop gets a no-op so controlled components render.
  for (const prop of props) {
    if (
      /^on[A-Z]/.test(prop.name) &&
      /=>/.test(prop.type) &&
      !(prop.name in out)
    ) {
      out[prop.name] = () => {};
    }
  }

  // Inherited props the metadata extractor cannot see (type aliases
  // and props declared outside the extracted interface).
  if (doc.slug === 'schemas-tabs') {
    out.tabs = [
      { id: 'overview', label: 'Overview', icon: 'o-home', content: 'Overview panel.' },
      { id: 'details', label: 'Details', badge: 4, content: 'Details panel.' },
    ];
    delete out.children;
  }
  if (doc.slug === 'relationship-repeater' || doc.slug === 'repeater') {
    out.value = [{ id: 'item-1', name: 'First item' }];
    out.onChange = () => {};
    out.createItem = () => ({ id: 'item-2', name: '' });
    out.renderItem = (item: { name?: string }) =>
      createElement('div', null, String(item?.name ?? 'Item'));
    out.label = doc.name;
    out.name = 'items';
  }
  if (doc.slug === 'builder') {
    out.value = [{ id: 'blk-1', type: 'hero', data: { heading: 'Build faster' } }];
  }
  if (doc.slug === 'floating-portal') {
    out.children = createElement('div', null, 'Floating content');
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Tile selection                                                      */
/* ------------------------------------------------------------------ */

/** Variant props worth showcasing first, in priority order. */
const VARIANT_PRIORITY = [
  'color', 'size', 'variant', 'status', 'panelLayout', 'alignment',
  'layout', 'position', 'placement', 'type', 'filtersLayout',
  'paginationMode', 'iconPosition', 'slideOverPosition',
  'subNavigationPosition', 'iconSize', 'iconColor', 'badgeColor',
  'hintColor', 'onColor', 'offColor',
];

/** Props never showcased as tiles (visibility, overlays, focus). */
const EXCLUDED_TILE_PROPS = new Set([
  'hidden', 'visible', 'hiddenOn', 'visibleOn', 'disabledOn', 'open',
  'modalOpen', 'mobileOpen', 'autofocus', 'persistInQueryString',
  'columnSpan', 'columnStart', 'maxWidth', 'operation', 'hiddenLabel',
  'disableLabel', 'lazy', 'canView', 'authenticated', 'tenantRequired',
]);

/** Boolean feature toggles worth showcasing, in priority order. */
const TOGGLE_PRIORITY = [
  'outlined', 'multiple', 'searchable', 'clearable', 'avatar', 'image',
  'reorderable', 'previewable', 'collapsible', 'striped', 'selectable',
  'contained', 'skippable', 'compact', 'inline', 'deletable',
  'cloneable', 'addable', 'native', 'boolean', 'wrapOptionLabels',
  'closeButton', 'stickyHeader', 'stickyFooter', 'slideOver',
  'stackedOnMobile', 'columnManager', 'grouped', 'collapsed',
  'vertical', 'dense', 'inlineLabel', 'required', 'loading',
  'isLoading', 'disabled', 'readOnly',
];

function variantTiles(doc: ComponentDoc, props: DocProp[]): ExampleTile[] {
  const candidates = props
    .filter((p) => !EXCLUDED_TILE_PROPS.has(p.name))
    .map((p) => ({ prop: p, values: variantValues(p) }))
    .filter((c) => c.values.length >= 2 && c.values.length <= 8)
    .sort((a, b) => {
      const rank = (name: string) => {
        const index = VARIANT_PRIORITY.indexOf(name);
        return index === -1 ? VARIANT_PRIORITY.length : index;
      };
      return rank(a.prop.name) - rank(b.prop.name);
    });

  const best = candidates[0];
  if (best) {
    return best.values
      .filter((value) => value !== 'hidden')
      .slice(0, 6)
      .map((value) => ({
        label: `${best.prop.name}="${value}"`,
        overrides: { [best.prop.name]: value },
      }));
  }

  const toggles = TOGGLE_PRIORITY.filter((name) =>
    props.some((p) => p.name === name && p.type.trim() === 'boolean'),
  ).slice(0, 4);
  if (toggles.length) {
    return [
      { label: 'Default', overrides: {} },
      ...toggles.map((name) => ({
        label: name,
        overrides: { [name]: true },
      })),
    ];
  }

  return contentTiles(doc, props);
}

/** Content-composition tiles for display components. */
function contentTiles(doc: ComponentDoc, props: DocProp[]): ExampleTile[] {
  const has = (name: string) => props.some((p) => p.name === name);
  const tiles: ExampleTile[] = [{ label: 'Default', overrides: {} }];
  if (has('children')) {
    tiles.push({
      label: 'With composed content',
      overrides: { children: `${doc.name} with composed child content.` },
    });
  }
  if (has('description')) {
    tiles.push({
      label: 'With description',
      overrides: { description: 'A longer description under the heading.' },
    });
  } else if (has('heading') || has('title') || has('label')) {
    const prop = has('heading') ? 'heading' : has('title') ? 'title' : 'label';
    tiles.push({
      label: `Custom ${prop}`,
      overrides: { [prop]: `Custom ${doc.name}` },
    });
  }
  if (tiles.length < 2) {
    tiles.push({
      label: 'In context',
      overrides: has('className') ? { className: 'docs-example-in-context' } : {},
    });
  }
  return tiles;
}

function stateTiles(doc: ComponentDoc, props: DocProp[]): ExampleTile[] {
  const has = (name: string) => props.some((p) => p.name === name);
  const tiles: ExampleTile[] = [{ label: 'Default', overrides: {} }];
  const candidates: ExampleTile[] = [
    ...(has('disabled')
      ? [{ label: 'Disabled', overrides: { disabled: true } }]
      : []),
    ...(has('readOnly')
      ? [{ label: 'Read only', overrides: { readOnly: true } }]
      : []),
    ...(has('error')
      ? [
          {
            label: 'With error',
            overrides: { error: 'This field needs attention.' },
          },
        ]
      : []),
    ...(has('loading')
      ? [{ label: 'Loading', overrides: { loading: true } }]
      : has('isLoading')
        ? [{ label: 'Loading', overrides: { isLoading: true } }]
        : []),
    ...(has('helperText')
      ? [
          {
            label: 'With helper text',
            overrides: { helperText: 'Helper text explains the field.' },
          },
        ]
      : []),
    ...(has('required')
      ? [{ label: 'Required', overrides: { required: true } }]
      : []),
  ];
  tiles.push(...candidates.slice(0, 4));
  if (tiles.length < 3) {
    for (const tile of contentTiles(doc, props).slice(1)) {
      if (tiles.length >= 3) break;
      tiles.push(tile);
    }
  }
  return tiles;
}

/* ------------------------------------------------------------------ */
/* Code generation (matches the tiles)                                 */
/* ------------------------------------------------------------------ */

const REQUIRED_ATTRS: Record<string, string> = {
  name: 'name="example"',
  label: 'label="Example"',
  heading: 'heading="Example"',
  title: 'title="Example"',
  value: 'value={value}',
  checked: 'checked={checked}',
  onChange: 'onChange={setValue}',
  onClose: 'onClose={() => setOpen(false)}',
  open: 'open={open}',
  options: 'options={options}',
  items: 'items={items}',
  records: 'records={records}',
  columns: 'columns={columns}',
  filters: 'filters={filters}',
  state: 'state={state}',
  def: 'def={definition}',
  record: 'record={record}',
  selectedIds: 'selectedIds={selectedIds}',
  data: 'data={data}',
  stats: 'stats={stats}',
  types: 'types={types}',
  blocks: 'blocks={blocks}',
  steps: 'steps={steps}',
  managers: 'managers={managers}',
  jobs: 'jobs={jobs}',
  table: 'table={{ records, columns }}',
  relationship: 'relationship="comments"',
  parent: 'parent={record}',
  config: 'config={panelConfig}',
  cluster: 'cluster={clusterConfig}',
  current: 'current={tenant}',
  tenants: 'tenants={tenants}',
  user: 'user={user}',
  src: 'src="/avatar.jpg"',
  alt: 'alt="Avatar"',
  icon: 'icon="o-home"',
  content: 'content="Example"',
  trigger: 'trigger={<Button>Open</Button>}',
  createItem: 'createItem={createItem}',
  renderItem: 'renderItem={renderItem}',
  renderer: 'renderer={Renderer}',
  component: 'component={MountedComponent}',
  hooks: 'hooks={hooks}',
  schemas: 'schemas={schemas}',
  views: 'views={views}',
  anchorRef: 'anchorRef={anchorRef}',
  id: 'id="example"',
  tabs: 'tabs={tabs}',
};

function attrCode(name: string, value: TileValue): string {
  if (value === true) return name;
  if (typeof value === 'string') return `${name}="${value}"`;
  return `${name}={${JSON.stringify(value)}}`;
}

function tilesCode(
  doc: ComponentDoc,
  props: DocProp[],
  tiles: ExampleTile[],
): string {
  const required = props
    .filter((p) => p.required && p.name !== 'children')
    .map((p) => REQUIRED_ATTRS[p.name] ?? `${p.name}={${p.name}}`);
  const hasChildren = props.some((p) => p.name === 'children');
  const lines = tiles.map((tile) => {
    const overrides = Object.entries(tile.overrides)
      .filter(([name]) => name !== 'children')
      .map(([name, value]) => attrCode(name, value));
    const attrs = [...required, ...overrides];
    const child =
      typeof tile.overrides.children === 'string'
        ? tile.overrides.children
        : 'Example content';
    const jsx = hasChildren
      ? `<${doc.name}${attrs.length ? ` ${attrs.join(' ')}` : ''}>${child}</${doc.name}>`
      : `<${doc.name}${attrs.length ? ` ${attrs.join(' ')}` : ''} />`;
    return `      {/* ${tile.label} */}\n      ${jsx}`;
  });
  return `import { ${doc.name} } from 'filament-ui-react/components/${doc.category}/${doc.slug}';

// The same component rendered once per tile above; required props
// (value/onChange, records/columns, …) are wired as in the basic
// example and the state/API sections below.
export function Example() {
  return (
    <div>
${lines.join('\n')}
    </div>
  );
}`;
}

/** The generated examples for a component page (always two). */
export function generatedExamples(
  doc: ComponentDoc,
  props: DocProp[],
): GeneratedExample[] {
  const variants = variantTiles(doc, props);
  const states = stateTiles(doc, props);
  return [
    {
      id: 'variants',
      title: 'Variants & feature toggles',
      description:
        'Generated from the real props: the actual component rendered once per variant value or feature toggle, so every option is visible live — the full list is in the feature matrix below.',
      tiles: variants,
      code: tilesCode(doc, props, variants),
    },
    {
      id: 'states',
      title: 'States & composition',
      description:
        'Default and the interaction states this component supports (disabled, read-only, error, loading, helper text), rendered live with the same base props as the basic example.',
      tiles: states,
      code: tilesCode(doc, props, states),
    },
  ];
}

/** Render one generated example's tiles with the real component. */
export function GeneratedTiles({
  component: Component,
  doc,
  props,
  tiles,
  wrapTile,
}: {
  component: ComponentType<Record<string, unknown>>;
  doc: ComponentDoc;
  props: DocProp[];
  tiles: ExampleTile[];
  wrapTile: (tile: ExampleTile, node: ReactNode) => ReactNode;
}) {
  const base = basePropsFor(doc, props);
  return (
    <div className="docs-example-tiles">
      {tiles.map((tile) =>
        wrapTile(
          tile,
          createElement(Component, { ...base, ...tile.overrides }),
        ),
      )}
    </div>
  );
}
