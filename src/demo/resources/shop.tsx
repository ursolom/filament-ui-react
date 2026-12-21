/**
 * Shop resource descriptors — DEMO-RESOURCE-001..005
 * (Products, Orders, Customers, Brands, Shop Categories).
 *
 * Specs: 04-demo-analysis/resources/shop-{products,orders,customers,
 * brands,categories}.md; import/export columns per DEMO_RESOURCE_INDEX §4.
 * Descriptors compose only the demo descriptor API (../types) over the
 * Phase 5 store; record fields are the camelCase names from
 * src/state/types.ts. No hard-coded hex; colours are FilamentColor names.
 */

import type { ColumnDef, FilterDef } from '../../components/tables/types';
import type { StatDef } from '../../components/widgets/types';
import {
  COUNTRY_CODE,
  CURRENCY_CODE,
  ORDER_STATUS,
  PAYMENT_METHOD,
  enumLabel,
  enumOption,
  type EnumOption,
} from '../../state/enums';
import type { CollectionName } from '../../state/types';
import {
  BLOCKED_DELETE_MESSAGE,
  type DemoActionDef,
  type DemoCtx,
  type DemoRecord,
  type FieldDef,
  type FieldOptionDef,
  type FormSchemaDef,
  type RelationManagerDef,
  type ResourceDef,
} from '../types';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const num = (value: unknown): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const str = (value: unknown): string =>
  value === null || value === undefined ? '' : String(value);

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Str::slug equivalent for the create-only slug derivation. */
function slugify(value: unknown): string {
  return str(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Enum icons in src/state/enums.ts are Heroicon component names
 * ('Sparkles', 'ArrowPath'); descriptor IconName is kebab-case and a bare
 * name resolves to the solid variant, matching the demo's solid enum
 * icons. 'ArrowPath' -> 'arrow-path', 'CheckBadge' -> 'check-badge'.
 */
function enumIcon(name: string | undefined): string | undefined {
  if (!name) return undefined;
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

/** Map a state enum onto descriptor field options (value/label/color/icon). */
function enumOptions(options: readonly EnumOption[]): FieldOptionDef[] {
  return options.map((option) => ({
    value: option.value,
    label: option.label,
    color: option.color,
    icon: enumIcon(option.icon),
  }));
}

/** USD money for stat values (ProductStats / OrderStats average). */
function moneyUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

/** Money in a record's own currency (payments amount column). */
function moneyIn(value: unknown, currency: unknown): string {
  const code = str(currency).toUpperCase() || 'USD';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
    }).format(num(value));
  } catch {
    return `${code} ${num(value).toFixed(2)}`;
  }
}

/**
 * Absolute date-time for the edit-page meta sidebars (official shows
 * e.g. "12/21/2026, 7:26 PM", not a relative "x ago").
 */
function absoluteDateTime(value: unknown): string {
  const time = Date.parse(str(value));
  if (Number.isNaN(time)) return '';
  const date = new Date(time);
  const day = date.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  });
  return `${day}, ${date.toLocaleTimeString('en-US', { timeStyle: 'short' })}`;
}

/**
 * 12-point monthly sparkline (OrderStats: Trend, last year -> now, per
 * month, computed from the filtered records).
 */
function monthlySparkline(
  records: DemoRecord[],
  aggregate: (bucket: DemoRecord[]) => number,
): number[] {
  const now = new Date();
  const buckets: DemoRecord[][] = Array.from({ length: 12 }, () => []);
  for (const record of records) {
    const date = new Date(str(record.createdAt));
    if (Number.isNaN(date.getTime())) continue;
    const monthsAgo =
      (now.getFullYear() - date.getFullYear()) * 12 +
      (now.getMonth() - date.getMonth());
    if (monthsAgo >= 0 && monthsAgo < 12) {
      buckets[11 - monthsAgo].push(record);
    }
  }
  return buckets.map(aggregate);
}

/** Store mutation helpers: descriptors carry DemoRecord-shaped data. */
function updateRecord(
  ctx: DemoCtx,
  collection: CollectionName,
  id: string,
  patch: Record<string, unknown>,
): void {
  ctx.store.update(collection, id, patch as never);
}

function createRecord(
  ctx: DemoCtx,
  collection: CollectionName,
  data: Record<string, unknown>,
): DemoRecord {
  return ctx.store.create(collection, data as never) as unknown as DemoRecord;
}

/** Medium-weight text cell (weight(FontWeight::Medium) in the specs). */
const medium = (value: unknown) => <span className="font-medium">{str(value)}</span>;

/** Edit row action (engine defaults only apply when recordActions is omitted). */
function editAction(
  slug: string,
  variant?: DemoActionDef['variant']
): DemoActionDef {
  return {
    name: 'edit',
    label: 'Edit',
    icon: 'pencil-square',
    color: 'primary',
    variant,
    href: (record) => `/admin/${slug}/${record?.id}/edit`,
  };
}

/**
 * Blocked delete (DEMO-RESOURCE-001 §4 / 002 §4 / 003 §4 / 004 §4 /
 * 005 §4): the action only sends the documented warning toast and
 * deletes nothing. `tableDeleteBlocked` on the resource mirrors this
 * for the engine's own row/bulk delete handling.
 */
function blockedDeleteAction(): DemoActionDef {
  return {
    name: 'delete',
    label: 'Delete',
    icon: 'trash',
    color: 'danger',
    requiresConfirmation: true,
    run: (ctx) => {
      ctx.toast({ title: BLOCKED_DELETE_MESSAGE, status: 'warning' });
    },
  };
}

/** Real delete row action (relation managers where deletes are real). */
function realDeleteAction(collection: CollectionName): DemoActionDef {
  return {
    name: 'delete',
    label: 'Delete',
    icon: 'trash',
    color: 'danger',
    requiresConfirmation: true,
    run: (ctx, record) => {
      if (record) ctx.store.remove(collection, record.id);
    },
  };
}

function realBulkDeleteAction(collection: CollectionName): DemoActionDef {
  return {
    name: 'delete',
    label: 'Delete',
    icon: 'trash',
    color: 'danger',
    requiresConfirmation: true,
    run: (ctx, _record, _data, selected) => {
      for (const record of selected ?? []) {
        ctx.store.remove(collection, record.id);
      }
    },
  };
}

/**
 * Restore / ForceDelete edit-header actions for soft-deletable resources
 * (DEMO-RESOURCE-002 §2, DEMO-RESOURCE-003 §2). Visibility is the
 * Filament default: only for trashed records (INFERRED — NOT EXPLICITLY
 * DEFINED IN SOURCE). The plain soft Delete header action is the
 * engine default beside these.
 */
function restoreForceDeleteActions(
  collection: CollectionName,
  slug: string,
): DemoActionDef[] {
  const onlyTrashed = (record: DemoRecord | undefined) => !record?.deletedAt;
  return [
    {
      name: 'restore',
      label: 'Restore',
      icon: 'o-arrow-uturn-left',
      hidden: onlyTrashed,
      requiresConfirmation: true,
      run: (ctx, record) => {
        if (record) ctx.store.restore(collection, record.id);
      },
    },
    {
      name: 'force-delete',
      label: 'Force delete',
      icon: 'trash',
      color: 'danger',
      hidden: onlyTrashed,
      requiresConfirmation: true,
      run: (ctx, record) => {
        if (!record) return;
        ctx.store.forceDelete(collection, record.id);
        ctx.navigate(`/admin/${slug}`);
      },
    },
  ];
}

/** Edit-only meta sidebar section (created/updated absolute entries). */
function metaSidebarSection(createdLabel: string): FormSchemaDef['sections'][number] {
  return {
    span: 1,
    visibleWhen: (_data, operation) => operation === 'edit',
    fields: [
      {
        name: 'createdAt',
        kind: 'placeholder',
        label: createdLabel,
        content: (data) => absoluteDateTime(data.createdAt),
      },
      {
        name: 'updatedAt',
        kind: 'placeholder',
        label: 'Last modified',
        content: (data) => absoluteDateTime(data.updatedAt),
      },
    ],
  };
}

/** Name field with create-only slug derivation (Products/Brands/Categories). */
function nameWithSlugField(): FieldDef {
  return {
    name: 'name',
    kind: 'text',
    label: 'Name',
    required: true,
    maxLength: 255,
    onChangeDerive: (value, _data, operation) =>
      operation === 'create' ? { slug: slugify(value) } : null,
  };
}

/** Disabled-but-submitted unique slug field. */
function slugField(): FieldDef {
  return {
    name: 'slug',
    kind: 'text',
    label: 'Slug',
    required: true,
    disabled: true,
    maxLength: 255,
    unique: true,
  };
}

/* ------------------------------------------------------------------ */
/* Shared: payments (DEMO-RESOURCE-002 §5, DEMO-RESOURCE-003 §5.2)    */
/* ------------------------------------------------------------------ */

/** Payment amount validation shared by both payments managers. */
const PAYMENT_AMOUNT_FIELD: FieldDef = {
  name: 'amount',
  kind: 'number',
  label: 'Amount',
  required: true,
  minValue: 0,
  maxValue: 99999999.99,
  pattern: /^\d{1,6}(\.\d{0,2})?$/,
};

function paymentFields(): FieldDef[] {
  return [
    PAYMENT_AMOUNT_FIELD,
    {
      name: 'currency',
      kind: 'select',
      label: 'Currency',
      required: true,
      searchable: true,
      options: enumOptions(CURRENCY_CODE),
    },
    {
      name: 'provider',
      kind: 'toggle-buttons',
      label: 'Provider',
      required: true,
      inline: true,
      // TODO-VERIFY: full provider list UNVERIFIED (state/enums.ts);
      // stripe/paypal are the documented UI values.
      options: [
        { value: 'stripe', label: 'Stripe' },
        { value: 'paypal', label: 'PayPal' },
      ],
    },
    {
      name: 'method',
      kind: 'toggle-buttons',
      label: 'Method',
      required: true,
      inline: true,
      options: enumOptions(PAYMENT_METHOD),
    },
  ];
}

/** Details/Context column groups shared by both payments managers. */
function paymentColumns(): ColumnDef<DemoRecord>[] {
  return [
    {
      name: 'details',
      kind: 'column-group',
      label: 'Details',
      columns: [
        {
          name: 'reference',
          label: 'Reference',
          searchable: true,
          copyable: true,
          formatState: medium,
        },
        {
          name: 'amount',
          label: 'Amount',
          sortable: true,
          alignment: 'end',
          // money() in the record's own currency.
          formatState: (value, record) => moneyIn(value, record.currency),
        },
      ],
    },
    {
      name: 'context',
      kind: 'column-group',
      label: 'Context',
      columns: [
        {
          name: 'provider',
          label: 'Provider',
          sortable: true,
          // headline-formatted in source.
          formatState: (value) =>
            str(value).replace(/^\w/, (c) => c.toUpperCase()),
        },
        {
          name: 'method',
          label: 'Method',
          sortable: true,
          formatState: (value) =>
            enumLabel(PAYMENT_METHOD, str(value) as never) || str(value),
        },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Shared: addresses manager (DEMO-RESOURCE-003 §5.1, 004 §5.2)       */
/* ------------------------------------------------------------------ */

/**
 * morphToMany addresses manager, identical for Customers and Brands:
 * Attach existing + Create in the header; Edit / Detach / Delete rows;
 * bulk Detach / Delete (all real). The owner side id array is
 * `addressIds` on both customers and brands (relationships.ts).
 */
function addressesManager(owner: 'customers' | 'brands'): RelationManagerDef {
  const attachedIds = (parent: DemoRecord): string[] =>
    Array.isArray(parent.addressIds) ? (parent.addressIds as string[]) : [];
  return {
    relationship: 'addresses',
    title: 'Addresses',
    collection: 'addresses',
    rows: (ctx, parent) =>
      attachedIds(parent)
        .map((id) => ctx.get('addresses', id))
        .filter((row): row is DemoRecord => row !== null),
    columns: () => [
      { name: 'street', label: 'Street', formatState: medium },
      { name: 'zip', label: 'Zip' },
      { name: 'city', label: 'City' },
      {
        name: 'country',
        label: 'Country',
        // Enum label (INFERRED — NOT EXPLICITLY DEFINED IN SOURCE).
        getState: (record) =>
          record.country
            ? enumLabel(COUNTRY_CODE, str(record.country) as never)
            : '',
      },
    ],
    defaultSort: { column: 'city', direction: 'asc' },
    form: {
      sections: [
        {
          fields: [
            { name: 'street', kind: 'text', label: 'Street' },
            { name: 'zip', kind: 'text', label: 'Zip' },
            { name: 'city', kind: 'text', label: 'City' },
            { name: 'state', kind: 'text', label: 'State' },
            {
              name: 'country',
              kind: 'select',
              label: 'Country',
              searchable: true,
              options: enumOptions(COUNTRY_CODE),
            },
          ],
        },
      ],
    },
    createDefaults: () => ({
      street: null,
      zip: null,
      city: null,
      state: null,
      country: null,
    }),
    // Create also attaches the new address to the owner (morphToMany).
    onCreate: (ctx, parent, data) => {
      const address = createRecord(ctx, 'addresses', {
        street: null,
        zip: null,
        city: null,
        state: null,
        country: null,
        ...data,
      });
      ctx.store.attach(owner, parent.id, 'addressIds', 'addresses', address.id);
    },
    associate: {
      label: 'Attach',
      options: (ctx, parent) => {
        const attached = new Set(attachedIds(parent));
        return ctx
          .all('addresses')
          .filter((address) => !attached.has(address.id))
          .map((address) => ({
            value: address.id,
            // full_address generated column: "street, zip city".
            label:
              [str(address.street), [str(address.zip), str(address.city)].filter(Boolean).join(' ')]
                .filter(Boolean)
                .join(', ') || `#${address.id}`,
          }));
      },
      run: (ctx, parent, targetId) => {
        ctx.store.attach(owner, parent.id, 'addressIds', 'addresses', targetId);
      },
    },
    detach: {
      label: 'Detach',
      run: (ctx, parent, record) => {
        ctx.store.detach(owner, parent.id, 'addressIds', record.id);
      },
    },
    canCreate: true,
    canEdit: true,
    canView: false,
    canDelete: true,
    bulkActions: [
      {
        name: 'detach',
        label: 'Detach',
        icon: 'o-x-mark',
        color: 'danger',
        requiresConfirmation: true,
        run: (ctx, _record, _data, selected) => {
          // Bulk actions receive no parent record; resolve the owner as
          // the one whose addressIds contain every selected address.
          const selectedIds = (selected ?? []).map((record) => record.id);
          if (selectedIds.length === 0) return;
          const candidates = ctx
            .all(owner)
            .filter((candidate) =>
              selectedIds.every((id) => attachedIds(candidate).includes(id)),
            );
          if (candidates.length !== 1) return;
          for (const id of selectedIds) {
            ctx.store.detach(owner, candidates[0].id, 'addressIds', id);
          }
        },
      },
      realBulkDeleteAction('addresses'),
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Shared: product form / table (DEMO-RESOURCE-001 §3–§4), reused by  */
/* the Brands and Categories products relation managers               */
/* (DEMO-RESOURCE-004 §5.1, DEMO-RESOURCE-005 §5)                     */
/* ------------------------------------------------------------------ */

/** Non-form product state fields, filled on create. */
function productCreateDefaults(): Record<string, unknown> {
  return {
    brandId: '',
    description: null,
    featured: false,
    type: null,
    seoTitle: null,
    seoDescription: null,
    weightValue: null,
    weightUnit: null,
    heightValue: null,
    heightUnit: null,
    widthValue: null,
    widthUnit: null,
    depthValue: null,
    depthUnit: null,
    volumeValue: null,
    volumeUnit: null,
    categoryIds: [],
    images: [],
    backorder: false,
    requiresShipping: false,
    isVisible: true,
  };
}

/** Pricing fields share numeric bounds + the documented regex. */
function priceField(name: string, label: string, helperText?: string): FieldDef {
  return {
    name,
    kind: 'number',
    label,
    required: true,
    minValue: 0,
    maxValue: 99999999.99,
    pattern: /^\d{1,6}(\.\d{0,2})?$/,
    helperText,
  };
}

function stockField(name: string, label: string, helperText?: string): FieldDef {
  return {
    name,
    kind: 'number',
    label,
    required: true,
    integer: true,
    minValue: 0,
    // maxValue(18446744073709551615) in source (unsigned bigint).
    maxValue: 18446744073709551615,
    helperText,
  };
}

/**
 * Product form, schema columns(3): left group span 2, right group span 1.
 * `hideBrand` mirrors hiddenOn(ProductsRelationManager::class) when the
 * form is embedded under Brands/Categories.
 */
function productForm(hideBrand: boolean): FormSchemaDef {
  const associationFields: FieldDef[] = [];
  if (!hideBrand) {
    associationFields.push({
      name: 'brandId',
      kind: 'select',
      label: 'Brand',
      searchable: true,
      relation: { collection: 'brands', labelField: 'name' },
    });
  }
  associationFields.push({
    name: 'categoryIds',
    kind: 'multiselect',
    label: 'Product categories',
    required: true,
    multiple: true,
    relation: { collection: 'productCategories', labelField: 'name' },
  });

  return {
    columns: 3,
    sections: [
      {
        span: 2,
        columns: 2,
        fields: [
          nameWithSlugField(),
          slugField(),
          {
            name: 'description',
            kind: 'rich',
            label: 'Description',
            span: 'full',
          },
        ],
      },
      {
        heading: 'Images',
        span: 2,
        collapsible: true,
        fields: [
          {
            // Spatie media collection `product-images`; state field `images`.
            // TODO-VERIFY: reorderable() has no descriptor equivalent.
            name: 'images',
            kind: 'file',
            hiddenLabel: true,
            multiple: true,
            maxFiles: 5,
            accept: ['image/jpeg'],
          },
        ],
      },
      {
        heading: 'Pricing',
        span: 2,
        columns: 2,
        fields: [
          priceField('price', 'Price'),
          priceField('oldPrice', 'Compare at price'),
          priceField('cost', 'Cost per item', "Customers won't see this price."),
        ],
      },
      {
        heading: 'Inventory',
        span: 2,
        columns: 2,
        fields: [
          {
            name: 'sku',
            kind: 'text',
            label: 'SKU (Stock Keeping Unit)',
            required: true,
            maxLength: 255,
            unique: true,
          },
          {
            name: 'barcode',
            kind: 'text',
            label: 'Barcode (ISBN, UPC, GTIN, etc.)',
            required: true,
            maxLength: 255,
            unique: true,
          },
          stockField('qty', 'Quantity'),
          stockField(
            'securityStock',
            'Security stock',
            'The minimum quantity to keep before a low-stock warning is shown.',
          ),
        ],
      },
      {
        heading: 'Shipping',
        span: 2,
        columns: 2,
        fields: [
          {
            name: 'backorder',
            kind: 'checkbox',
            label: 'Allow purchases when out of stock',
          },
          {
            name: 'requiresShipping',
            kind: 'checkbox',
            label: 'This product will be shipped',
          },
        ],
      },
      {
        heading: 'Status',
        span: 1,
        fields: [
          {
            name: 'isVisible',
            kind: 'toggle',
            label: 'Visibility',
            defaultValue: true,
            helperText:
              'Controls whether this product appears in sales channels.',
          },
          {
            name: 'publishedAt',
            kind: 'date',
            label: 'Publishing date',
            required: true,
            defaultValue: new Date().toISOString().slice(0, 10),
          },
        ],
      },
      {
        heading: 'Associations',
        span: 1,
        fields: associationFields,
      },
    ],
  };
}

function productColumns(ctx: DemoCtx): ColumnDef<DemoRecord>[] {
  return [
    {
      name: 'images',
      kind: 'image',
      label: 'Image',
      // Collection `product-images`, thumb conversion; alt "Edit {name}".
      // Seeded images are deterministic picsum URLs; legacy local
      // placeholder paths (pre-migration storage) and missing images
      // fall back to the same seeded URL. The image cell itself
      // renders a fallback tile if the URL fails to load.
      getState: (record) => {
        const first = Array.isArray(record.images)
          ? record.images[0]
          : undefined;
        return typeof first === 'string' &&
          first !== '' &&
          !first.startsWith('/images/')
          ? first
          : `https://picsum.photos/seed/${record.id}/80/80`;
      },
    },
    {
      name: 'name',
      label: 'Name',
      sortable: true,
      searchable: true,
      formatState: medium,
    },
    {
      name: 'brandId',
      label: 'Brand',
      sortable: true,
      searchable: true,
      toggleable: true,
      getState: (record) => ctx.rel('brands', record.brandId, 'name'),
    },
    {
      name: 'isVisible',
      kind: 'icon',
      label: 'Visibility',
      boolean: true,
      sortable: true,
      toggleable: true,
    },
    {
      name: 'price',
      label: 'Price',
      money: 'USD',
      alignment: 'end',
      sortable: true,
      searchable: true,
    },
    {
      name: 'sku',
      label: 'SKU',
      copyable: true,
      sortable: true,
      searchable: true,
      toggleable: true,
    },
    {
      name: 'qty',
      label: 'Quantity',
      numeric: true,
      alignment: 'end',
      sortable: true,
      searchable: true,
      toggleable: true,
    },
    {
      name: 'securityStock',
      label: 'Security stock',
      numeric: true,
      alignment: 'end',
      sortable: true,
      searchable: true,
      toggleable: true,
      toggledHiddenByDefault: true,
    },
    {
      name: 'publishedAt',
      label: 'Publishing date',
      date: true,
      sortable: true,
      toggleable: true,
      toggledHiddenByDefault: true,
    },
  ];
}

/** Single QueryBuilder filter, exactly the 14 documented constraints. */
function productFilters(): FilterDef<DemoRecord>[] {
  return [
    {
      name: 'queryBuilder',
      kind: 'query-builder',
      label: 'Query builder',
      constraints: [
        { name: 'name', label: 'Name', type: 'text' },
        { name: 'slug', label: 'Slug', type: 'text' },
        { name: 'sku', label: 'SKU (Stock Keeping Unit)', type: 'text' },
        { name: 'barcode', label: 'Barcode (ISBN, UPC, GTIN, etc.)', type: 'text' },
        { name: 'description', label: 'Description', type: 'text' },
        { name: 'oldPrice', label: 'Compare at price', type: 'number' },
        { name: 'price', label: 'Price', type: 'number' },
        { name: 'cost', label: 'Cost per item', type: 'number' },
        { name: 'qty', label: 'Quantity', type: 'number' },
        { name: 'securityStock', label: 'Security stock', type: 'number' },
        { name: 'isVisible', label: 'Visibility', type: 'boolean' },
        { name: 'featured', label: 'Featured', type: 'boolean' },
        { name: 'backorder', label: 'Backorder', type: 'boolean' },
        { name: 'requiresShipping', label: 'Requires shipping', type: 'boolean' },
        { name: 'publishedAt', label: 'Publishing date', type: 'date' },
      ],
    },
  ];
}

/**
 * Products relation manager shared by Brands (hasMany via brandId) and
 * Categories (belongsToMany via categoryIds): full product form (brand
 * select hidden) and table, but record/bulk deletes are REAL here,
 * unlike the blocked deletes on the Products list.
 */
function productsManager(
  rows: (ctx: DemoCtx, parent: DemoRecord) => DemoRecord[],
  createDefaults: (ctx: DemoCtx, parent: DemoRecord) => Record<string, unknown>,
  onCreate?: (ctx: DemoCtx, parent: DemoRecord, data: Record<string, unknown>) => void,
): RelationManagerDef {
  return {
    relationship: 'products',
    title: 'Products',
    collection: 'products',
    rows,
    columns: (ctx) => productColumns(ctx),
    filters: () => productFilters(),
    form: productForm(true),
    createDefaults,
    onCreate,
    canCreate: true,
    canEdit: true,
    canView: false,
    canDelete: true,
    defaultSort: { column: 'name', direction: 'asc' },
    recordActions: [realDeleteAction('products')],
    bulkActions: [realBulkDeleteAction('products')],
  };
}

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-001 — Shop / Products                                 */
/* ------------------------------------------------------------------ */

const productsResource: ResourceDef = {
  id: 'DEMO-RESOURCE-001',
  slug: 'shop/products',
  collection: 'products',
  label: 'Products',
  modelLabel: 'Product',
  recordTitleField: 'name',
  // Index/create/edit only; no view page. Edit-page Delete is the plain
  // (real) engine default, unlike the blocked table deletes.
  archetype: 'full',
  form: productForm(false),
  columns: productColumns,
  filters: productFilters,
  // Official layout is the toolbar filters dropdown (right, ~320px).
  filtersLayout: 'dropdown',
  deferFilters: true,
  defaultSort: { column: 'name', direction: 'asc' },
  createDefaults: productCreateDefaults,
  // ProductStats: bound to the filtered table query, no polling.
  headerStats: (records): StatDef[] => [
    { label: 'Total products', value: records.length },
    {
      label: 'Product inventory',
      value: records.reduce((sum, record) => sum + num(record.qty), 0),
    },
    {
      label: 'Average price',
      value: moneyUsd(
        records.length === 0
          ? 0
          : records.reduce((sum, record) => sum + num(record.price), 0) /
              records.length,
      ),
    },
  ],
  // Row actions wrapped in one overflow ActionGroup.
  recordActionsGrouped: true,
  recordActions: [
    editAction('shop/products'),
    {
      name: 'toggle_visibility',
      label: (record) => (record?.isVisible ? 'Hide' : 'Show'),
      icon: (record) => (record?.isVisible ? 'o-eye-slash' : 'o-eye'),
      color: 'gray',
      run: (ctx, record) => {
        if (!record) return;
        updateRecord(ctx, 'products', record.id, {
          isVisible: !record.isVisible,
        });
      },
    },
    {
      name: 'adjust_price',
      label: 'Adjust price',
      // No 'currency-coin' in Heroicons; solid currency-dollar is
      // the coin glyph. Orange = the warning (amber) ramp.
      icon: 'currency-dollar',
      color: 'warning',
      modalIcon: 'currency-dollar',
      modalDescription:
        'Adjust the price and compare at price for this product.',
      modalWidth: 'md',
      submitLabel: 'Save',
      form: [
        {
          name: 'price',
          kind: 'number',
          label: 'Price',
          required: true,
          prefix: '$',
          minValue: 0,
          maxValue: 99999999.99,
        },
        {
          name: 'oldPrice',
          kind: 'number',
          label: 'Compare at price',
          prefix: '$',
          minValue: 0,
          maxValue: 99999999.99,
        },
      ],
      fillForm: (record) => ({
        price: record?.price,
        oldPrice: record?.oldPrice,
      }),
      run: (ctx, record, data) => {
        if (!record) return;
        updateRecord(ctx, 'products', record.id, {
          price: num(data.price),
          oldPrice:
            data.oldPrice === null || data.oldPrice === undefined || data.oldPrice === ''
              ? null
              : num(data.oldPrice),
        });
      },
    },
    {
      name: 'adjust_stock',
      label: 'Adjust stock',
      icon: 'adjustments-horizontal',
      color: 'info',
      modalIcon: 'adjustments-horizontal',
      modalDescription: 'Adjust the available stock quantity for this product.',
      modalWidth: 'md',
      submitLabel: 'Save',
      form: [
        {
          name: 'qty',
          kind: 'number',
          label: 'Quantity',
          required: true,
          integer: true,
        },
      ],
      fillForm: (record) => ({ qty: record?.qty }),
      run: (ctx, record, data) => {
        if (!record) return;
        updateRecord(ctx, 'products', record.id, { qty: num(data.qty) });
      },
    },
    blockedDeleteAction(),
  ],
  bulkActions: [
    {
      name: 'toggle_visibility',
      label: 'Toggle visibility',
      icon: 'o-eye',
      color: 'gray',
      form: [
        {
          name: 'isVisible',
          kind: 'toggle-buttons',
          label: 'Visibility',
          required: true,
          inline: true,
          options: [
            { value: '1', label: 'Visible' },
            { value: '0', label: 'Hidden' },
          ],
        },
      ],
      run: (ctx, _record, data, selected) => {
        const isVisible = data.isVisible === '1' || data.isVisible === 1 || data.isVisible === true;
        for (const record of selected ?? []) {
          updateRecord(ctx, 'products', record.id, { isVisible });
        }
      },
    },
    blockedDeleteAction(),
  ],
  tableDeleteBlocked: true,
  relationManagers: [
    {
      // CommentsRelationManager: morphMany Comment, under the edit form.
      relationship: 'comments',
      title: 'Comments',
      collection: 'comments',
      rows: (ctx, parent) =>
        ctx
          .all('comments')
          .filter(
            (comment) =>
              comment.commentableType === 'Product' &&
              comment.commentableId === parent.id,
          ),
      columns: (ctx) => [
        {
          name: 'title',
          label: 'Title',
          searchable: true,
          sortable: true,
          formatState: medium,
        },
        {
          name: 'customerId',
          label: 'Customer name',
          searchable: true,
          sortable: true,
          getState: (record) => ctx.rel('customers', record.customerId, 'name'),
        },
        {
          name: 'isVisible',
          kind: 'icon',
          label: 'Public visibility',
          boolean: true,
          sortable: true,
        },
      ],
      defaultSort: { column: 'createdAt', direction: 'desc' },
      form: {
        columns: 1,
        sections: [
          {
            fields: [
              { name: 'title', kind: 'text', label: 'Title', required: true },
              {
                name: 'customerId',
                kind: 'select',
                label: 'Customer',
                required: true,
                searchable: true,
                relation: { collection: 'customers', labelField: 'name' },
              },
              {
                name: 'isVisible',
                kind: 'toggle',
                label: 'Public visibility',
                defaultValue: true,
              },
              { name: 'content', kind: 'rich', label: 'Content', required: true },
            ],
          },
        ],
      },
      infolist: {
        columns: 1,
        sections: [
          {
            entries: [
              { name: 'title', label: 'Title', placeholder: 'Untitled' },
              {
                name: 'customerId',
                label: 'Customer',
                placeholder: 'No customer',
                getState: (record, ctx) =>
                  ctx.rel('customers', record.customerId, 'name') || undefined,
              },
              {
                name: 'isVisible',
                kind: 'icon',
                label: 'Public visibility',
              },
              {
                name: 'content',
                label: 'Content',
                placeholder: 'No content',
                // markdown() in source; no markdown entry kind in the
                // descriptor API, rendered as text.
              },
            ],
          },
        ],
      },
      createDefaults: (_ctx, parent) => ({
        commentableType: 'Product',
        commentableId: parent.id,
        title: null,
        content: null,
        isVisible: true,
      }),
      // Database notification (bell), not a toast, after create.
      afterCreate: (ctx, parent, record) => {
        ctx.notifyDb({
          title: 'New comment',
          icon: 'o-chat-bubble-bottom-center-text',
          body: `**${ctx.rel('customers', record.customerId, 'name')} commented on product (${str(parent.name)}).**`,
        });
      },
      canCreate: true,
      canEdit: true,
      canView: true,
      // Comment deletes are blocked with the warning toast.
      canDelete: false,
    },
  ],
  globalSearch: {
    attributes: (record, ctx) => [
      str(record.name),
      str(record.sku),
      ctx.rel('brands', record.brandId, 'name'),
    ],
    detail: (record, ctx) => {
      const brand = ctx.rel('brands', record.brandId, 'name');
      return brand ? { label: 'Brand', value: brand } : undefined;
    },
  },
};

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-002 — Shop / Orders                                   */
/* ------------------------------------------------------------------ */

/**
 * Order details fields (wizard step 1 / edit details section).
 * The AddressForm composite is flattened to transient `address*` form
 * fields: the address lives in the orderAddresses morphOne collection,
 * so beforeSave strips them and afterSave upserts the address record.
 * TODO-VERIFY: edit-form hydration of the address fields needs engine
 * support (record has no address fields to fill from).
 * The customer select's inline create-option modal has no descriptor
 * equivalent (documented in DEMO-RESOURCE-002 §3.2).
 */
function orderDetailsFields(): FieldDef[] {
  return [
    {
      name: 'number',
      kind: 'text',
      label: 'Number',
      required: true,
      disabled: true,
      maxLength: 32,
      unique: true,
    },
    {
      name: 'customerId',
      kind: 'select',
      label: 'Customer',
      required: true,
      searchable: true,
      relation: { collection: 'customers', labelField: 'name' },
    },
    {
      name: 'status',
      kind: 'toggle-buttons',
      label: 'Status',
      required: true,
      inline: true,
      span: 'full',
      options: enumOptions(ORDER_STATUS),
    },
    {
      name: 'addressCountry',
      kind: 'select',
      label: 'Country',
      searchable: true,
      span: 'full',
      options: enumOptions(COUNTRY_CODE),
    },
    {
      name: 'addressStreet',
      kind: 'text',
      label: 'Street address',
      maxLength: 255,
      span: 'full',
    },
    { name: 'addressCity', kind: 'text', label: 'City', maxLength: 255 },
    {
      name: 'addressState',
      kind: 'text',
      label: 'State / Province',
      maxLength: 255,
    },
    {
      name: 'addressZip',
      kind: 'text',
      label: 'Zip / Postal code',
      maxLength: 255,
    },
    { name: 'notes', kind: 'rich', label: 'Notes', span: 'full' },
  ];
}

/**
 * Order items repeater (wizard step 2 / edit "Order items" section).
 * Relationship repeater over orderItems; beforeSave/afterSave persist
 * the rows and compute totalPrice. The per-item openProduct action and
 * the edit section's Reset action have no descriptor equivalent
 * (DEMO-RESOURCE-002 §3.1, §3.4).
 */
function orderItemsField(): FieldDef {
  return {
    name: 'items',
    kind: 'repeater',
    hiddenLabel: true,
    required: true,
    minItems: 1,
    defaultValue: [{ qty: 1 }],
    addLabel: 'Add item',
    itemFields: [
      {
        name: 'productId',
        kind: 'select',
        label: 'Product',
        required: true,
        searchable: true,
        relation: { collection: 'products', labelField: 'name' },
        // distinct(): a product may appear in only one item row.
        validate: (value, data) => {
          const items = Array.isArray(data.items) ? data.items : [];
          const duplicates = items.filter(
            (item) =>
              item !== null &&
              typeof item === 'object' &&
              (item as Record<string, unknown>).productId === value,
          );
          return duplicates.length > 1
            ? 'This product has already been selected.'
            : null;
        },
      },
      {
        name: 'qty',
        kind: 'number',
        label: 'Quantity',
        required: true,
        integer: true,
        minValue: 1,
        maxValue: 2147483647,
        defaultValue: 1,
      },
      {
        // Disabled + dehydrated in source, auto-filled from the product
        // price on product change; the descriptor derive hook has no
        // store access, so beforeSave fills it from the product.
        name: 'unitPrice',
        kind: 'number',
        label: 'Unit price',
        disabled: true,
        minValue: 0,
        maxValue: 99999999.99,
      },
    ],
  };
}

interface OrderItemInput {
  productId: string;
  qty: number;
  unitPrice: number;
}

/** Normalise repeater data, pricing each item from its product. */
function orderItemInputs(ctx: DemoCtx, data: Record<string, unknown>): OrderItemInput[] {
  if (!Array.isArray(data.items)) return [];
  return data.items
    .filter(
      (item): item is Record<string, unknown> =>
        item !== null && typeof item === 'object',
    )
    .filter((item) => str(item.productId) !== '')
    .map((item) => {
      const product = ctx.get('products', item.productId);
      return {
        productId: str(item.productId),
        qty: Math.max(1, Math.trunc(num(item.qty)) || 1),
        // Unit price is set from the product's current price (or 0).
        unitPrice: product ? num(product.price) : num(item.unitPrice),
      };
    });
}

const ordersResource: ResourceDef = {
  id: 'DEMO-RESOURCE-002',
  slug: 'shop/orders',
  collection: 'orders',
  label: 'Orders',
  modelLabel: 'Order',
  recordTitleField: 'number',
  // Index / wizard create / edit; no view page. Trashed orders still
  // open on edit (soft-delete scope removed from route binding).
  archetype: 'full',
  wizard: [
    {
      label: 'Order Details',
      schema: {
        sections: [{ columns: 2, fields: orderDetailsFields() }],
      },
    },
    {
      label: 'Order Items',
      schema: {
        sections: [{ fields: [orderItemsField()] }],
      },
    },
  ],
  form: {
    columns: 3,
    sections: [
      { span: 2, columns: 2, fields: orderDetailsFields() },
      {
        heading: 'Order items',
        span: 2,
        fields: [orderItemsField()],
      },
      // Edit-only sidebar: Order date / Last modified (absolute).
      metaSidebarSection('Order date'),
    ],
  },
  columns: (ctx) => [
    {
      name: 'number',
      label: 'Number',
      copyable: true,
      sortable: true,
      searchable: true,
      formatState: medium,
    },
    {
      name: 'customerId',
      label: 'Customer name',
      sortable: true,
      searchable: true,
      toggleable: true,
      getState: (record) => ctx.rel('customers', record.customerId, 'name'),
    },
    {
      name: 'status',
      label: 'Status',
      badge: true,
      options: Object.fromEntries(
        ORDER_STATUS.map((option) => [option.value, option.label]),
      ),
      color: (value) => enumOption(ORDER_STATUS, str(value) as never)?.color,
      icon: (value) =>
        enumIcon(enumOption(ORDER_STATUS, str(value) as never)?.icon),
    },
    {
      name: 'totalPrice',
      label: 'Total price',
      money: 'USD',
      alignment: 'end',
      sortable: true,
      searchable: true,
      summaries: [{ kind: 'sum', money: 'USD', scope: 'all' }],
    },
    {
      name: 'shippingPrice',
      label: 'Shipping cost',
      money: 'USD',
      alignment: 'end',
      sortable: true,
      searchable: true,
      toggleable: true,
      summaries: [{ kind: 'sum', money: 'USD', scope: 'all' }],
    },
    {
      name: 'createdAt',
      label: 'Order date',
      date: true,
      sortable: true,
      toggleable: true,
    },
  ],
  // Optional collapsible grouping by created_at ("Order date") has no
  // ResourceDef field; grouping is user-selectable, not default.
  filters: () => [
    { name: 'trashed', kind: 'trashed', label: 'Trashed' },
    {
      name: 'createdAt',
      kind: 'filter',
      label: 'Order date',
      // Custom date-range filter: whereDate(created_at >= from / <= until),
      // each bound only when set; indicators "Order from/until {date}".
      // TODO-VERIFY: the from/until DatePicker form (dynamic placeholders
      // "Dec 18, {last year}" / today) needs the engine's custom-filter
      // form renderer; the predicate + indicators are defined here.
      apply: (record, value) => {
        const range = (value ?? {}) as { from?: string; until?: string };
        const day = str(record.createdAt).slice(0, 10);
        if (range.from && day < range.from.slice(0, 10)) return false;
        if (range.until && day > range.until.slice(0, 10)) return false;
        return true;
      },
      indicators: (value) => {
        const range = (value ?? {}) as { from?: string; until?: string };
        const labels: string[] = [];
        if (range.from) labels.push(`Order from ${range.from.slice(0, 10)}`);
        if (range.until) labels.push(`Order until ${range.until.slice(0, 10)}`);
        return labels;
      },
    },
  ],
  defaultSort: { column: 'createdAt', direction: 'desc' },
  // Status tabs: All + one per status, badge = count, badge colour from
  // the enum. (Tab badge colour has no descriptor field; counts only.)
  tabs: [
    {
      id: 'all',
      label: 'All',
      badge: (ctx) => ctx.all('orders').length,
    },
    ...ORDER_STATUS.map((option) => ({
      id: option.value,
      label: option.label,
      badge: (ctx: DemoCtx) =>
        ctx.all('orders').filter((order) => order.status === option.value)
          .length,
      filter: (record: DemoRecord) => record.status === option.value,
    })),
  ],
  // OrderStats: 3 stats with 12-point monthly sparklines, from the
  // filtered table query.
  headerStats: (records): StatDef[] => [
    {
      label: 'Orders',
      value: records.length,
      chart: monthlySparkline(records, (bucket) => bucket.length),
    },
    {
      label: 'Open orders',
      value: records.filter(
        (record) => record.status === 'new' || record.status === 'processing',
      ).length,
      chart: monthlySparkline(
        records,
        (bucket) =>
          bucket.filter(
            (record) =>
              record.status === 'new' || record.status === 'processing',
          ).length,
      ),
    },
    {
      label: 'Average order value',
      value: moneyUsd(
        records.length === 0
          ? 0
          : records.reduce((sum, record) => sum + num(record.totalPrice), 0) /
              records.length,
      ),
      chart: monthlySparkline(records, (bucket) =>
        bucket.length === 0
          ? 0
          : round2(
              bucket.reduce((sum, record) => sum + num(record.totalPrice), 0) /
                bucket.length,
            ),
      ),
    },
  ],
  createDefaults: () => ({
    // 'OR-' . random_int(100000, 999999)
    number: `OR-${Math.floor(100000 + Math.random() * 900000)}`,
    customerId: null,
    status: 'new',
    totalPrice: 0,
    shippingPrice: 0,
    shippingMethod: '',
    notes: null,
    deletedAt: null,
  }),
  beforeSave: (ctx, data, _operation, record) => {
    const items = orderItemInputs(ctx, data);
    const {
      items: _items,
      addressCountry: _country,
      addressStreet: _street,
      addressCity: _city,
      addressState: _state,
      addressZip: _zip,
      ...rest
    } = data;
    // TODO-VERIFY: how total_price is computed in the demo is UNVERIFIED
    // (no observer/mutator in the model); items sum + shipping matches
    // state/selectors.ts orderComputedTotal.
    const shippingPrice =
      record !== undefined
        ? num(record.shippingPrice)
        : num(data.shippingPrice);
    return {
      ...rest,
      totalPrice: round2(
        items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0) +
          shippingPrice,
      ),
    };
  },
  afterSave: (ctx, record, data, operation) => {
    // Sync orderItems from the repeater (skipped when the edit form did
    // not carry items, so existing rows are not wiped).
    if (Array.isArray(data.items)) {
      for (const existing of ctx
        .all('orderItems')
        .filter((item) => item.orderId === record.id)) {
        ctx.store.remove('orderItems', existing.id);
      }
      orderItemInputs(ctx, data).forEach((item, index) => {
        createRecord(ctx, 'orderItems', {
          orderId: record.id,
          productId: item.productId,
          qty: item.qty,
          unitPrice: item.unitPrice,
          sort: index,
        });
      });
    }
    // AddressForm: update-or-create on the morphOne address relation.
    const address = {
      country: str(data.addressCountry),
      street: str(data.addressStreet),
      city: str(data.addressCity),
      state: str(data.addressState),
      zip: str(data.addressZip),
    };
    if (Object.values(address).some((value) => value !== '')) {
      const existing = ctx
        .all('orderAddresses')
        .find(
          (row) =>
            row.addressableType === 'Order' && row.addressableId === record.id,
        );
      if (existing) {
        updateRecord(ctx, 'orderAddresses', existing.id, address);
      } else {
        createRecord(ctx, 'orderAddresses', {
          addressableType: 'Order',
          addressableId: record.id,
          ...address,
        });
      }
    }
    if (operation === 'create') {
      const itemCount = orderItemInputs(ctx, data).length;
      // Database notification with a View action to the edit page; the
      // notifyDb descriptor has no action-link field.
      ctx.notifyDb({
        title: 'New order',
        icon: 'o-shopping-bag',
        body: `**${ctx.rel('customers', record.customerId, 'name')} ordered ${itemCount} products.**`,
      });
    }
  },
  // Row actions inside one ActionGroup, visibility by status.
  recordActionsGrouped: true,
  recordActions: [
    {
      name: 'process',
      label: 'Process',
      icon: 'arrow-path',
      color: 'warning',
      hidden: (record) => record?.status !== 'new',
      successTitle: 'Order is now processing',
      run: (ctx, record) => {
        if (record) updateRecord(ctx, 'orders', record.id, { status: 'processing' });
      },
    },
    {
      name: 'ship',
      label: 'Ship',
      icon: 'truck',
      color: 'success',
      hidden: (record) => record?.status !== 'processing',
      slideOver: true,
      submitLabel: 'Ship',
      form: [
        {
          name: 'notes',
          kind: 'textarea',
          label: 'Shipping notes',
          rows: 3,
        },
      ],
      successTitle: 'Order shipped',
      // Ship overwrites the order notes with the entered value (or null).
      // TODO-VERIFY: the extra footer action `ship_and_notify`
      // ("Ship & notify customer", toast "Order shipped & customer
      // notified") has no descriptor equivalent.
      run: (ctx, record, data) => {
        if (!record) return;
        updateRecord(ctx, 'orders', record.id, {
          status: 'shipped',
          notes: str(data.notes) === '' ? null : str(data.notes),
        });
      },
    },
    {
      name: 'deliver',
      label: 'Deliver',
      icon: 'check-badge',
      color: 'success',
      hidden: (record) => record?.status !== 'shipped',
      requiresConfirmation: true,
      successTitle: 'Order marked as delivered',
      run: (ctx, record) => {
        if (record) updateRecord(ctx, 'orders', record.id, { status: 'delivered' });
      },
    },
    editAction('shop/orders'),
    {
      name: 'cancel',
      label: 'Cancel',
      icon: 'x-circle',
      color: 'danger',
      hidden: (record) =>
        record?.status === 'delivered' || record?.status === 'cancelled',
      disabled: (record) => record?.status === 'shipped',
      requiresConfirmation: true,
      run: (ctx, record) => {
        if (!record) return;
        updateRecord(ctx, 'orders', record.id, { status: 'cancelled' });
        ctx.toast({ title: 'Order cancelled', status: 'danger' });
      },
    },
    blockedDeleteAction(),
  ],
  bulkActions: [blockedDeleteAction()],
  tableDeleteBlocked: true,
  editHeaderActions: [
    {
      name: 'replicate',
      label: 'Replicate',
      icon: 'o-document-duplicate',
      color: 'gray',
      requiresConfirmation: true,
      run: (ctx, record) => {
        if (!record) return;
        const now = new Date();
        const ymd = [
          now.getFullYear(),
          String(now.getMonth() + 1).padStart(2, '0'),
          String(now.getDate()).padStart(2, '0'),
        ].join('');
        const suffix = Array.from({ length: 5 }, () =>
          'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.charAt(
            Math.floor(Math.random() * 36),
          ),
        ).join('');
        // Excludes id, number, status, created_at, updated_at, deleted_at;
        // status resets to new. TODO-VERIFY: whether items/address/
        // payments are copied is UNVERIFIED; relations are not copied.
        const copy = createRecord(ctx, 'orders', {
          customerId: record.customerId ?? null,
          number: `OR-${ymd}-${suffix}`,
          totalPrice: num(record.totalPrice),
          status: 'new',
          shippingPrice: num(record.shippingPrice),
          shippingMethod: str(record.shippingMethod),
          notes: record.notes ?? null,
          deletedAt: null,
        });
        ctx.navigate(`/admin/shop/orders/${copy.id}/edit`);
      },
    },
    ...restoreForceDeleteActions('orders', 'shop/orders'),
  ],
  relationManagers: [
    {
      // PaymentsRelationManager (hasMany), below the edit form.
      relationship: 'payments',
      title: 'Payments',
      collection: 'payments',
      rows: (ctx, parent) =>
        ctx.all('payments').filter((payment) => payment.orderId === parent.id),
      columns: () => paymentColumns(),
      defaultSort: { column: 'createdAt', direction: 'desc' },
      form: {
        columns: 2,
        sections: [
          {
            fields: [
              {
                name: 'reference',
                kind: 'text',
                label: 'Reference',
                required: true,
                span: 'full',
              },
              ...paymentFields(),
            ],
          },
        ],
      },
      createDefaults: (_ctx, parent) => ({ orderId: parent.id }),
      canCreate: true,
      canEdit: true,
      canView: false,
      // Payment deletes are real (no override).
      canDelete: true,
    },
  ],
  globalSearch: {
    attributes: (record, ctx) => [
      str(record.number),
      ctx.rel('customers', record.customerId, 'name'),
    ],
    detail: (record, ctx) => {
      const customer = ctx.rel('customers', record.customerId, 'name');
      return customer ? { label: 'Customer', value: customer } : undefined;
    },
  },
};

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-003 — Shop / Customers                                */
/* ------------------------------------------------------------------ */

/**
 * send_email: identical row action and edit-header action. Demo stub —
 * collects subject/body, sends no real email, success toast only.
 */
function sendEmailAction(): DemoActionDef {
  return {
    name: 'send_email',
    label: 'Send email',
    icon: 'envelope',
    color: 'info',
    modalWidth: 'lg',
    submitLabel: 'Send',
    form: [
      {
        name: 'to',
        kind: 'email',
        label: 'To',
        email: true,
        disabled: true,
      },
      { name: 'subject', kind: 'text', label: 'Subject', required: true },
      {
        name: 'body',
        kind: 'rich',
        label: 'Body',
        required: true,
        span: 'full',
      },
    ],
    fillForm: (record) => ({ to: record?.email }),
    run: (ctx, record) => {
      ctx.toast({
        title: `Email sent to ${str(record?.name)}`,
        status: 'success',
      });
    },
  };
}

const customersResource: ResourceDef = {
  id: 'DEMO-RESOURCE-003',
  slug: 'shop/customers',
  collection: 'customers',
  label: 'Customers',
  modelLabel: 'Customer',
  recordTitleField: 'name',
  // Index/create/edit; no view page, no tabs, no widgets. Trashed
  // customers still open on edit.
  archetype: 'full',
  form: {
    columns: 3,
    sections: [
      {
        // Main section spans lg:3 on create / lg:2 on edit in source;
        // the descriptor span is static, sidebar is edit-only.
        span: 2,
        columns: 2,
        fields: [
          { name: 'name', kind: 'text', label: 'Name', required: true, maxLength: 255 },
          {
            name: 'email',
            kind: 'email',
            label: 'Email address',
            required: true,
            email: true,
            maxLength: 255,
            unique: true,
          },
          { name: 'phone', kind: 'text', label: 'Phone', maxLength: 255 },
          {
            name: 'birthday',
            kind: 'date',
            label: 'Birthday',
            // maxDate('today'): future dates rejected.
            validate: (value) => {
              if (value === null || value === undefined || value === '') return null;
              return str(value).slice(0, 10) >
                new Date().toISOString().slice(0, 10)
                ? 'The birthday must be a date before or equal to today.'
                : null;
            },
          },
        ],
      },
      metaSidebarSection('Created'),
    ],
  },
  columns: (ctx) => [
    {
      name: 'name',
      label: 'Name',
      sortable: true,
      searchable: true,
      individuallySearchable: true,
      formatState: medium,
    },
    {
      name: 'email',
      label: 'Email address',
      copyable: true,
      sortable: true,
      // Individual search only; excluded from the global table search.
      searchable: false,
      individuallySearchable: true,
    },
    {
      name: 'country',
      label: 'Country',
      toggleable: true,
      // Label of the first address's country, empty when none.
      getState: (record) => {
        const addressIds = Array.isArray(record.addressIds)
          ? (record.addressIds as string[])
          : [];
        const first = addressIds
          .map((id) => ctx.get('addresses', id))
          .find((address) => address !== null);
        return first?.country
          ? enumLabel(COUNTRY_CODE, str(first.country) as never)
          : '';
      },
    },
    {
      name: 'phone',
      label: 'Phone',
      sortable: true,
      searchable: true,
      toggleable: true,
    },
  ],
  filters: () => [{ name: 'trashed', kind: 'trashed', label: 'Trashed' }],
  // stackedOnMobile() in source; no ResourceDef field for it.
  defaultSort: { column: 'name', direction: 'asc' },
  createDefaults: () => ({
    phone: '',
    birthday: null,
    photo: null,
    addressIds: [],
    deletedAt: null,
  }),
  // Inline row actions (not grouped): send_email, then Edit. No row Delete.
  recordActions: [sendEmailAction(), editAction('shop/customers')],
  // Bulk delete is blocked with the warning toast.
  bulkActions: [blockedDeleteAction()],
  tableDeleteBlocked: true,
  editHeaderActions: [
    sendEmailAction(),
    ...restoreForceDeleteActions('customers', 'shop/customers'),
  ],
  relationManagers: [
    addressesManager('customers'),
    {
      // Payments hasManyThrough via orders (customer-scoped variant).
      relationship: 'payments',
      title: 'Payments',
      collection: 'payments',
      rows: (ctx, parent) => {
        const orderIds = new Set(
          ctx
            .all('orders', true)
            .filter((order) => order.customerId === parent.id)
            .map((order) => order.id),
        );
        return ctx
          .all('payments')
          .filter((payment) => orderIds.has(str(payment.orderId)));
      },
      columns: (ctx) => [
        {
          name: 'orderId',
          label: 'Order number',
          searchable: true,
          sortable: true,
          getState: (record) => ctx.rel('orders', record.orderId, 'number'),
          formatState: medium,
          url: (record) => `/admin/shop/orders/${str(record.orderId)}/edit`,
        },
        ...paymentColumns(),
      ],
      defaultSort: { column: 'createdAt', direction: 'desc' },
      form: {
        columns: 2,
        sections: [
          {
            fields: [
              {
                // Restricted to this customer's orders and hidden on
                // edit in source. TODO-VERIFY: the static form schema
                // has no parent record, so options list every order;
                // the engine must scope them to the customer.
                name: 'orderId',
                kind: 'select',
                label: 'Order',
                required: true,
                searchable: true,
                visibleWhen: (_data, operation) => operation === 'create',
                options: (ctx) =>
                  ctx
                    .all('orders', true)
                    .map((order) => ({
                      value: order.id,
                      label: str(order.number),
                    })),
              },
              {
                name: 'reference',
                kind: 'text',
                label: 'Reference',
                required: true,
              },
              ...paymentFields(),
            ],
          },
        ],
      },
      canCreate: true,
      canEdit: true,
      canView: false,
      canDelete: true,
    },
  ],
  globalSearch: {
    attributes: (record) => [str(record.name), str(record.email)],
  },
};

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-004 — Shop / Brands                                   */
/* ------------------------------------------------------------------ */

/** visit_website: row action and edit-header action, identical. */
function visitWebsiteAction(): DemoActionDef {
  return {
    name: 'visit_website',
    label: 'Visit website',
    icon: 'globe-alt',
    color: 'gray',
    tooltip: 'Open brand website',
    hidden: (record) => str(record?.website) === '',
    href: (record) => str(record?.website),
    openInNewTab: true,
  };
}

const brandsResource: ResourceDef = {
  id: 'DEMO-RESOURCE-004',
  slug: 'shop/brands',
  collection: 'brands',
  label: 'Brands',
  modelLabel: 'Brand',
  recordTitleField: 'name',
  // Index/create/edit; no view page, no tabs, no widgets, no filters,
  // not globally searchable.
  archetype: 'full',
  form: {
    columns: 3,
    sections: [
      {
        // Main section spans lg:3 on create / lg:2 on edit in source;
        // name+slug sit in a 2-column grid, the rest stack full width.
        span: 2,
        columns: 2,
        fields: [
          nameWithSlugField(),
          slugField(),
          {
            name: 'website',
            kind: 'url',
            label: 'Website',
            required: true,
            url: true,
            maxLength: 255,
            span: 'full',
          },
          {
            name: 'isVisible',
            kind: 'toggle',
            label: 'Visibility',
            defaultValue: true,
            span: 'full',
          },
          {
            name: 'description',
            kind: 'rich',
            label: 'Description',
            span: 'full',
          },
        ],
      },
      metaSidebarSection('Created'),
    ],
  },
  columns: () => [
    {
      name: 'name',
      label: 'Name',
      sortable: true,
      searchable: true,
      formatState: medium,
    },
    {
      // Plain text, not a link (the icon action opens it).
      name: 'website',
      label: 'Website',
      sortable: true,
      searchable: true,
      toggleable: true,
    },
    {
      name: 'isVisible',
      kind: 'icon',
      label: 'Visibility',
      boolean: true,
      sortable: true,
    },
    {
      name: 'updatedAt',
      label: 'Last modified at',
      date: true,
      sortable: true,
      toggleable: true,
      toggledHiddenByDefault: true,
    },
  ],
  // reorderable('sort'): drag-and-drop rows persisted to `sort`.
  reorderableField: 'sort',
  defaultSort: { column: 'sort', direction: 'asc' },
  createDefaults: (ctx) => ({
    website: null,
    description: null,
    position: 0,
    isVisible: true,
    seoTitle: null,
    seoDescription: null,
    sort: ctx.all('brands').length,
    addressIds: [],
  }),
  // Export header action columns (BrandExporter, DEMO_RESOURCE_INDEX §4):
  // id (label "ID"), name, slug, website, created_at,
  // updated_at (label "Last modified at").
  exportColumns: ['id', 'name', 'slug', 'website', 'createdAt', 'updatedAt'],
  // Row actions: globe-alt visit-website icon, trash (blocked
  // delete) icon, then Edit as a text link.
  recordActions: [
    { ...visitWebsiteAction(), variant: 'icon-button' as const },
    { ...blockedDeleteAction(), variant: 'icon-button' as const },
    editAction('shop/brands', 'link'),
  ],
  // Bulk delete is blocked with the warning toast.
  bulkActions: [blockedDeleteAction()],
  tableDeleteBlocked: true,
  editHeaderActions: [visitWebsiteAction()],
  relationManagers: [
    productsManager(
      (ctx, parent) =>
        ctx.all('products').filter((product) => product.brandId === parent.id),
      (_ctx, parent) => ({ ...productCreateDefaults(), brandId: parent.id }),
    ),
    addressesManager('brands'),
  ],
};

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-005 — Shop / Categories (Product Categories)          */
/* ------------------------------------------------------------------ */

const categoriesResource: ResourceDef = {
  id: 'DEMO-RESOURCE-005',
  slug: 'shop/categories',
  collection: 'productCategories',
  // TODO-VERIFY: navigation label exact text UNVERIFIED in source
  // ("Categories" vs "Product Categories"); slug/folder say Categories.
  label: 'Categories',
  modelLabel: 'Category',
  recordTitleField: 'name',
  // Index/create/edit; no view page, no tabs, no widgets, no filters,
  // not globally searchable. Flat list (no tree UI) with parent column.
  archetype: 'full',
  form: {
    columns: 3,
    sections: [
      {
        span: 2,
        columns: 2,
        fields: [
          nameWithSlugField(),
          slugField(),
          {
            // Parent options are top-level categories only, so the tree
            // is at most two levels deep through this form.
            name: 'parentId',
            kind: 'select',
            label: 'Parent',
            searchable: true,
            placeholder: 'Select parent category',
            span: 'full',
            options: (ctx) =>
              ctx
                .all('productCategories')
                .filter((category) => !category.parentId)
                .map((category) => ({
                  value: category.id,
                  label: str(category.name),
                })),
          },
          {
            name: 'isVisible',
            kind: 'toggle',
            label: 'Visibility',
            defaultValue: true,
            span: 'full',
          },
          {
            name: 'description',
            kind: 'rich',
            label: 'Description',
            span: 'full',
          },
        ],
      },
      metaSidebarSection('Created'),
    ],
  },
  columns: (ctx) => [
    {
      name: 'name',
      label: 'Name',
      sortable: true,
      searchable: true,
      formatState: medium,
    },
    {
      name: 'parentId',
      label: 'Parent name',
      sortable: true,
      searchable: true,
      toggleable: true,
      getState: (record) =>
        ctx.rel('productCategories', record.parentId, 'name'),
    },
    {
      name: 'isVisible',
      kind: 'icon',
      label: 'Visibility',
      boolean: true,
      sortable: true,
    },
    {
      name: 'updatedAt',
      label: 'Last modified at',
      date: true,
      sortable: true,
      toggleable: true,
      toggledHiddenByDefault: true,
    },
  ],
  defaultSort: { column: 'name', direction: 'asc' },
  createDefaults: () => ({
    parentId: null,
    description: null,
    position: 0,
    isVisible: true,
    seoTitle: null,
    seoDescription: null,
  }),
  // Import header action columns (CategoryImporter,
  // DEMO_RESOURCE_INDEX §4): name, slug, parent (resolved by name or
  // slug), description, position, is_visible ("Visibility"), seo_title
  // ("SEO title"), seo_description ("SEO description"). Records resolve
  // by slug (upsert); position/seo_* have no form fields.
  importColumns: [
    'name',
    'slug',
    'parent',
    'description',
    'position',
    'isVisible',
    'seoTitle',
    'seoDescription',
  ],
  // Inline row actions: link-style Hide/Show, then Edit. No row Delete.
  recordActions: [
    {
      name: 'toggle_visibility',
      label: (record) => (record?.isVisible ? 'Hide' : 'Show'),
      // Same eye icon in both states (link-style action).
      icon: 'o-eye',
      color: 'gray',
      variant: 'link',
      run: (ctx, record) => {
        if (!record) return;
        updateRecord(ctx, 'productCategories', record.id, {
          isVisible: !record.isVisible,
        });
      },
    },
    editAction('shop/categories'),
  ],
  // Bulk delete is blocked with the warning toast.
  bulkActions: [blockedDeleteAction()],
  tableDeleteBlocked: true,
  relationManagers: [
    productsManager(
      (ctx, parent) =>
        ctx
          .all('products')
          .filter(
            (product) =>
              Array.isArray(product.categoryIds) &&
              (product.categoryIds as string[]).includes(parent.id),
          ),
      () => productCreateDefaults(),
      // Creating a product here attaches it to this category
      // (INFERRED — standard belongsToMany relation-manager create;
      // the form's required categories multi-select still applies).
      (ctx, parent, data) => {
        const categoryIds = Array.isArray(data.categoryIds)
          ? (data.categoryIds as string[])
          : [];
        createRecord(ctx, 'products', {
          ...productCreateDefaults(),
          ...data,
          categoryIds: categoryIds.includes(parent.id)
            ? categoryIds
            : [...categoryIds, parent.id],
        });
      },
    ),
  ],
};

/** DEMO-RESOURCE-001..005, in navigation order (Shop group sort 0–4). */
export const shopResources: ResourceDef[] = [
  productsResource,
  ordersResource,
  customersResource,
  brandsResource,
  categoriesResource,
];
