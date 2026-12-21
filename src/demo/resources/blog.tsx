/**
 * Blog resources — DEMO-RESOURCE-006 (Posts), DEMO-RESOURCE-007
 * (Blog Categories), DEMO-RESOURCE-008 (Authors), in navigation order.
 *
 * Specs: 04-demo-analysis/resources/blog-{posts,categories,authors}.md.
 * Descriptors only (src/demo/types.ts): the engine renders pages/tables/
 * modals and performs default CRUD; custom behaviour lives in the
 * documented actions below. Publication state is derived from
 * `publishedAt` via selectors.postStatus — there is no status column
 * (DEMO-RESOURCE-006 §1).
 */

import type { DemoCtx, DemoRecord, RelationManagerDef, ResourceDef } from '../types';
import { postStatus } from '../../state/selectors';
import type { Post } from '../../state/types';

/** Laravel Str::slug equivalent for the create-only slug auto-fill. */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Slug auto-fill runs on create only; edit never regenerates it. */
function deriveSlug(value: unknown, _data: Record<string, unknown>, operation: 'create' | 'edit') {
  return operation === 'create' ? { slug: slugify(String(value ?? '')) } : null;
}

function isPublished(record: DemoRecord | undefined): boolean {
  return record !== undefined && postStatus(record as unknown as Post) === 'published';
}

function blankToNull(value: unknown): unknown {
  return value === '' || value === undefined ? null : value;
}

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-006 — Blog / Posts                                    */
/* ------------------------------------------------------------------ */

/**
 * Comments manage-related page (DEMO-RESOURCE-006 §2/§3.3/§4.2): a
 * ManageRelatedRecords page, not a relation manager. Creating a comment
 * here sends NO database notification (unlike product comments).
 */
const postCommentsManager: RelationManagerDef = {
  relationship: 'comments',
  title: 'Comments',
  icon: 'o-chat-bubble-left-ellipsis',
  collection: 'comments',
  rows: (ctx, parent) =>
    ctx
      .all('comments')
      .filter((c) => c.commentableType === 'Post' && c.commentableId === parent.id),
  columns: (ctx) => [
    { name: 'title', label: 'Title', searchable: true, sortable: true },
    {
      name: 'customer.name',
      label: 'Customer name',
      searchable: true,
      sortable: true,
      getState: (record) => ctx.rel('customers', record.customerId, 'name'),
    },
    {
      name: 'isVisible',
      kind: 'icon',
      boolean: true,
      label: 'Public visibility',
      sortable: true,
    },
  ],
  form: {
    sections: [
      {
        columns: 1,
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
    sections: [
      {
        columns: 1,
        entries: [
          { name: 'title', label: 'Title', placeholder: 'Untitled' },
          {
            name: 'customerId',
            label: 'Customer',
            placeholder: 'No customer',
            getState: (record, ctx) => ctx.rel('customers', record.customerId, 'name') || null,
          },
          { name: 'isVisible', kind: 'icon', label: 'Public visibility' },
          { name: 'content', label: 'Content', placeholder: 'No content' },
        ],
      },
    ],
  },
  createDefaults: (_ctx, parent) => ({
    commentableType: 'Post',
    commentableId: parent.id,
    isVisible: true,
  }),
  // Row/bulk delete blocked with the documented warning toast (§4.2).
  canDelete: false,
  defaultSort: { column: 'createdAt', direction: 'desc' },
};

const posts: ResourceDef = {
  id: 'DEMO-RESOURCE-006',
  slug: 'blog/posts',
  collection: 'posts',
  label: 'Posts',
  modelLabel: 'Post',
  recordTitleField: 'title',
  archetype: 'full-view',
  recordSubNavigation: true,
  manageRelated: { slug: 'comments', label: 'Comments', manager: postCommentsManager },

  // §3.1: unnamed 2-column section + collapsible "Image" section.
  form: {
    sections: [
      {
        columns: 2,
        fields: [
          {
            name: 'title',
            kind: 'text',
            label: 'Title',
            required: true,
            maxLength: 255,
            onChangeDerive: deriveSlug,
          },
          {
            name: 'slug',
            kind: 'text',
            label: 'Slug',
            required: true,
            disabled: true,
            maxLength: 255,
            unique: true,
          },
          { name: 'content', kind: 'rich', label: 'Content', required: true, span: 'full' },
          {
            name: 'authorId',
            kind: 'select',
            label: 'Author',
            required: true,
            searchable: true,
            relation: { collection: 'authors', labelField: 'name' },
          },
          {
            name: 'postCategoryId',
            kind: 'select',
            label: 'Post category',
            required: true,
            searchable: true,
            relation: { collection: 'postCategories', labelField: 'name' },
          },
          // No default: empty/future date means Draft.
          { name: 'publishedAt', kind: 'date', label: 'Publishing date' },
          // SpatieTagsInput, free-form. TODO-VERIFY: tag suggestions are
          // UNVERIFIED in source (none configured per spec §9).
          { name: 'tags', kind: 'tags', label: 'Tags' },
        ],
      },
      {
        heading: 'Image',
        collapsible: true,
        fields: [
          {
            name: 'image',
            kind: 'file',
            hiddenLabel: true,
            // Media collection `post-images`: single file, JPEG only.
            accept: ['image/jpeg'],
            maxFiles: 1,
          },
        ],
      },
    ],
  },

  // §3.2: meta grid + image, then collapsible prose "Content" section.
  // TODO-VERIFY: the Flex/Grid arrangement and markdown/prose rendering
  // of `content` have no descriptor equivalent; sections/columns only.
  infolist: {
    sections: [
      {
        columns: 2,
        entries: [
          { name: 'title', label: 'Title' },
          { name: 'slug', label: 'Slug', copyable: true },
          {
            name: 'publishedAt',
            kind: 'badge',
            label: 'Publishing date',
            date: true,
            placeholder: 'Not published',
            color: (value) => (value ? 'success' : undefined),
          },
          {
            name: 'authorId',
            label: 'Author',
            placeholder: 'No author',
            getState: (record, ctx) => ctx.rel('authors', record.authorId, 'name') || null,
          },
          {
            name: 'postCategoryId',
            label: 'Category',
            placeholder: 'Uncategorized',
            getState: (record, ctx) =>
              ctx.rel('postCategories', record.postCategoryId, 'name') || null,
          },
          {
            name: 'tags',
            label: 'Tags',
            getState: (record) => (Array.isArray(record.tags) ? record.tags : []),
            format: (value) => (Array.isArray(value) ? value.join(', ') : ''),
          },
          // Hidden label in source; empty label is the closest descriptor.
          { name: 'image', kind: 'image', label: '' },
        ],
      },
      {
        heading: 'Content',
        collapsible: true,
        entries: [{ name: 'content', label: '' }],
      },
    ],
  },

  // §4.1 columns. TODO-VERIFY: title's medium weight has no ColumnDef
  // equivalent; image alt text `View {title}` likewise.
  columns: (ctx) => [
    // Media collection `post-images`, `thumb` conversion (40x40).
    // Seeded images are deterministic picsum URLs; legacy local
    // placeholder paths fall back to the same seeded URL, and the
    // image cell renders a fallback tile on load error.
    {
      name: 'image',
      kind: 'image',
      label: 'Image',
      imageSize: 40,
      getState: (record) =>
        typeof record.image === 'string' &&
        record.image !== '' &&
        !record.image.startsWith('/images/')
          ? record.image
          : `https://picsum.photos/seed/${record.id}/80/80`,
    },
    { name: 'title', label: 'Title', sortable: true, searchable: true },
    {
      name: 'slug',
      label: 'Slug',
      copyable: true,
      sortable: true,
      searchable: true,
      toggleable: true,
      toggledHiddenByDefault: true,
    },
    {
      name: 'author.name',
      label: 'Author name',
      sortable: true,
      searchable: true,
      toggleable: true,
      getState: (record) => ctx.rel('authors', record.authorId, 'name'),
    },
    {
      // Computed badge: Published (success) iff publishedAt is past,
      // otherwise Draft (default colour).
      name: 'status',
      label: 'Status',
      badge: true,
      getState: (record) => (isPublished(record) ? 'Published' : 'Draft'),
      color: (value) => (value === 'Published' ? 'success' : undefined),
    },
    {
      name: 'postCategory.name',
      label: 'Post category name',
      sortable: true,
      searchable: true,
      toggleable: true,
      toggledHiddenByDefault: true,
      getState: (record) => ctx.rel('postCategories', record.postCategoryId, 'name'),
    },
    { name: 'publishedAt', label: 'Publishing date', date: true, sortable: true },
  ],

  // §4.1: one custom published_at date-range filter.
  filters: () => [
    {
      name: 'publishedAt',
      kind: 'filter',
      label: 'Publishing date',
      renderForm: ({ value, onChange }) => {
        const range = (value ?? {}) as { publishedFrom?: string; publishedUntil?: string };
        const lastYear = new Date().getFullYear() - 1;
        const today = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        return (
          <div>
            <label>
              Published from
              <input
                type="date"
                title={`Dec 18, ${lastYear}`}
                value={range.publishedFrom ?? ''}
                onChange={(event) =>
                  onChange({ ...range, publishedFrom: event.target.value || undefined })
                }
              />
            </label>
            <label>
              Published until
              <input
                type="date"
                title={today}
                value={range.publishedUntil ?? ''}
                onChange={(event) =>
                  onChange({ ...range, publishedUntil: event.target.value || undefined })
                }
              />
            </label>
          </div>
        );
      },
      apply: (record, value) => {
        const range = (value ?? {}) as { publishedFrom?: string; publishedUntil?: string };
        if (!range.publishedFrom && !range.publishedUntil) return true;
        if (!record.publishedAt) return false;
        const day = String(record.publishedAt).slice(0, 10);
        if (range.publishedFrom && day < range.publishedFrom) return false;
        if (range.publishedUntil && day > range.publishedUntil) return false;
        return true;
      },
      // TODO-VERIFY: indicator date formatting in the original is the
      // Filament date format; the raw ISO value is shown here.
      indicators: (value) => {
        const range = (value ?? {}) as { publishedFrom?: string; publishedUntil?: string };
        const labels: string[] = [];
        if (range.publishedFrom) labels.push(`Published from ${range.publishedFrom}`);
        if (range.publishedUntil) labels.push(`Published until ${range.publishedUntil}`);
        return labels;
      },
    },
  ],
  defaultSort: { column: 'publishedAt', direction: 'desc' },

  // §4.1 record ActionGroup: toggle_publish, then engine View/Edit and
  // the blocked Delete. Bulk is Delete only, also blocked.
  recordActionsGrouped: true,
  recordActions: [
    {
      name: 'toggle_publish',
      label: (record) => (isPublished(record) ? 'Unpublish' : 'Publish'),
      icon: (record) => (isPublished(record) ? 'x-circle' : 'rocket-launch'),
      // TODO-VERIFY: DemoActionDef.color is static, but the original
      // flips success (Publish) / warning (Unpublish); left unset.
      run: (ctx: DemoCtx, record) => {
        if (!record) return;
        const published = isPublished(record);
        ctx.store.update('posts', record.id, {
          publishedAt: published ? null : new Date().toISOString(),
        });
        // Table toggle toast is always success-styled (§4.1), unlike
        // the view page where unpublish warns.
        ctx.toast({ title: published ? 'Post unpublished' : 'Post published', status: 'success' });
      },
    },
  ],
  bulkActions: 'default',
  tableDeleteBlocked: true,

  // §2 view header: quick_publish OR unpublish, then Edit.
  viewHeaderActions: [
    {
      name: 'quick_publish',
      label: 'Quick publish',
      icon: 'rocket-launch',
      color: 'success',
      keyBinding: 'mod+shift+p',
      hidden: (record) => isPublished(record),
      run: (ctx, record) => {
        if (!record) return;
        ctx.store.update('posts', record.id, { publishedAt: new Date().toISOString() });
        ctx.toast({ title: 'Post published', status: 'success' });
      },
    },
    {
      name: 'unpublish',
      label: 'Unpublish',
      icon: 'x-circle',
      color: 'warning',
      hidden: (record) => !isPublished(record),
      run: (ctx, record) => {
        if (!record) return;
        ctx.store.update('posts', record.id, { publishedAt: null });
        ctx.toast({ title: 'Post unpublished', status: 'warning' });
      },
    },
    {
      name: 'edit',
      label: 'Edit',
      icon: 'pencil-square',
      href: (record) => (record ? `/admin/blog/posts/${record.id}/edit` : '/admin/blog/posts'),
    },
  ],

  // §2 edit header: View, Delete (real hard delete — engine default;
  // only table/comment deletes are blocked).
  editHeaderActions: [
    {
      name: 'view',
      label: 'View',
      icon: 'eye',
      href: (record) => (record ? `/admin/blog/posts/${record.id}` : '/admin/blog/posts'),
    },
  ],

  createDefaults: () => ({
    publishedAt: null,
    tags: [],
    image: null,
    seoTitle: null,
    seoDescription: null,
  }),
  beforeSave: (_ctx, data, operation) => ({
    ...data,
    slug:
      operation === 'create' && !data.slug ? slugify(String(data.title ?? '')) : data.slug,
    publishedAt: blankToNull(data.publishedAt),
    image: blankToNull(data.image),
    tags: Array.isArray(data.tags) ? data.tags : [],
  }),

  // §1 global search: title, slug, author.name, postCategory.name;
  // links to the view page.
  globalSearch: {
    attributes: (record, ctx) =>
      [
        String(record.title ?? ''),
        String(record.slug ?? ''),
        ctx.rel('authors', record.authorId, 'name'),
        ctx.rel('postCategories', record.postCategoryId, 'name'),
      ].filter(Boolean),
    // TODO-VERIFY: the original shows Author AND Category details;
    // the descriptor supports a single detail, so Author wins.
    detail: (record, ctx) => {
      const author = ctx.rel('authors', record.authorId, 'name');
      return author ? { label: 'Author', value: author } : undefined;
    },
    target: 'view',
  },
};

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-007 — Blog / Categories                               */
/* ------------------------------------------------------------------ */

const blogCategories: ResourceDef = {
  id: 'DEMO-RESOURCE-007',
  slug: 'blog/categories',
  collection: 'postCategories',
  // TODO-VERIFY: generated navigation label ("Categories" vs
  // "Post Categories") is UNVERIFIED in the spec (§1).
  label: 'Categories',
  modelLabel: 'Category',
  recordTitleField: 'name',
  archetype: 'manage',

  // §3.1 flat modal form; modal schema columns 2 (INFERRED), with the
  // rich description spanning full width.
  form: {
    sections: [
      {
        columns: 2,
        fields: [
          {
            name: 'name',
            kind: 'text',
            label: 'Name',
            required: true,
            maxLength: 255,
            onChangeDerive: deriveSlug,
          },
          {
            name: 'slug',
            kind: 'text',
            label: 'Slug',
            required: true,
            disabled: true,
            maxLength: 255,
            unique: true,
          },
          { name: 'description', kind: 'rich', label: 'Description', span: 'full' },
          {
            name: 'isVisible',
            kind: 'toggle',
            label: 'Visibility',
            defaultValue: true,
          },
        ],
      },
    ],
  },

  // §3.2 view-modal infolist, one column. TODO-VERIFY: inlineLabel()
  // (label and value on one line) has no descriptor equivalent.
  infolist: {
    sections: [
      {
        columns: 1,
        entries: [
          { name: 'name', label: 'Name' },
          { name: 'slug', label: 'Slug', copyable: true },
          { name: 'description', label: 'Description', placeholder: 'No description' },
          { name: 'isVisible', kind: 'icon', label: 'Visibility' },
          { name: 'updatedAt', label: 'Last modified at', dateTime: true },
        ],
      },
    ],
  },

  // §4 columns. TODO-VERIFY: name's medium weight has no ColumnDef
  // equivalent.
  columns: () => [
    { name: 'name', label: 'Name', sortable: true, searchable: true },
    {
      name: 'slug',
      label: 'Slug',
      copyable: true,
      sortable: true,
      searchable: true,
      toggleable: true,
    },
    // Visibility is deliberately not sortable.
    { name: 'isVisible', kind: 'icon', boolean: true, label: 'Visibility' },
    {
      name: 'updatedAt',
      label: 'Last modified at',
      date: true,
      toggleable: true,
      toggledHiddenByDefault: true,
    },
  ],
  defaultSort: { column: 'name', direction: 'asc' },

  // §4 record ActionGroup: toggle_visibility, then engine View/Edit
  // modals and the blocked Delete. There is no real-delete path.
  recordActionsGrouped: true,
  recordActions: [
    {
      name: 'toggle_visibility',
      label: (record) => (record?.isVisible ? 'Hide category' : 'Show category'),
      icon: (record) => (record?.isVisible ? 'eye-slash' : 'eye'),
      color: 'gray',
      run: (ctx, record) => {
        if (!record) return;
        ctx.store.update('postCategories', record.id, { isVisible: !record.isVisible });
      },
    },
  ],
  bulkActions: 'default',
  tableDeleteBlocked: true,

  createDefaults: () => ({
    description: null,
    isVisible: true,
    seoTitle: null,
    seoDescription: null,
  }),
  beforeSave: (_ctx, data, operation) => ({
    ...data,
    slug: operation === 'create' && !data.slug ? slugify(String(data.name ?? '')) : data.slug,
    description: blankToNull(data.description),
  }),

  // §7 Blog CategoryImporter columns (upserts by slug; seo_title /
  // seo_description exist only here, never in form/infolist).
  // TODO-VERIFY: descriptor column names are camelCase state fields;
  // the importer's documented names are name/slug/description/
  // is_visible/seo_title/seo_description with required mappings on
  // name, slug and is_visible.
  importColumns: ['name', 'slug', 'description', 'isVisible', 'seoTitle', 'seoDescription'],
};

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-008 — Blog / Authors                                  */
/* ------------------------------------------------------------------ */

const authors: ResourceDef = {
  id: 'DEMO-RESOURCE-008',
  slug: 'blog/authors',
  collection: 'authors',
  label: 'Authors',
  modelLabel: 'Author',
  recordTitleField: 'name',
  archetype: 'manage',
  // No infolist and no View action anywhere (§1/§2).

  // §3 flat modal form; modal schema columns 2 (INFERRED), bio full.
  form: {
    sections: [
      {
        columns: 2,
        fields: [
          { name: 'name', kind: 'text', label: 'Name', required: true, maxLength: 255 },
          {
            name: 'email',
            kind: 'email',
            label: 'Email address',
            required: true,
            maxLength: 255,
            email: true,
            unique: true,
          },
          { name: 'bio', kind: 'rich', label: 'Bio', span: 'full' },
          { name: 'githubHandle', label: 'GitHub handle', kind: 'text', maxLength: 255 },
          { name: 'twitterHandle', label: 'Twitter handle', kind: 'text', maxLength: 255 },
        ],
      },
    ],
  },

  // §4 layout columns: one Split (from md) of two Stacks.
  // TODO-VERIFY: `icon-github` / `icon-twitter` are custom icon-font
  // names in the original; brand-icon registration is unverified.
  // Name's medium weight and alignLeft have no ColumnDef equivalent.
  columns: () => [
    {
      name: 'layout',
      kind: 'layout-split',
      columns: [
        {
          name: 'identity',
          kind: 'layout-stack',
          columns: [
            { name: 'name', label: 'Name', sortable: true, searchable: true },
            {
              name: 'email',
              label: 'Email address',
              color: 'gray',
              sortable: true,
              searchable: true,
            },
          ],
        },
        {
          name: 'socials',
          kind: 'layout-stack',
          columns: [
            { name: 'githubHandle', label: 'GitHub handle', icon: 'icon-github' },
            { name: 'twitterHandle', label: 'Twitter handle', icon: 'icon-twitter' },
          ],
        },
      ],
    },
  ],
  defaultSort: { column: 'name', direction: 'asc' },

  // §4 record ActionGroup: conditional external links, then engine
  // Edit modal and the blocked Delete. No real-delete path exists.
  recordActionsGrouped: true,
  recordActions: [
    {
      name: 'view_github',
      label: 'View GitHub',
      icon: 'icon-github',
      color: 'gray',
      hidden: (record) => !record?.githubHandle,
      href: (record) => `https://github.com/${String(record?.githubHandle ?? '')}`,
      openInNewTab: true,
    },
    {
      name: 'view_twitter',
      label: 'View Twitter',
      icon: 'icon-twitter',
      color: 'gray',
      hidden: (record) => !record?.twitterHandle,
      // Label says Twitter, URL is x.com (§7 quirk, preserved).
      href: (record) => `https://x.com/${String(record?.twitterHandle ?? '')}`,
      openInNewTab: true,
    },
  ],
  bulkActions: 'default',
  tableDeleteBlocked: true,

  createDefaults: () => ({
    photo: null,
    bio: null,
    githubHandle: null,
    twitterHandle: null,
  }),
  beforeSave: (_ctx, data) => ({
    ...data,
    bio: blankToNull(data.bio),
    githubHandle: blankToNull(data.githubHandle),
    twitterHandle: blankToNull(data.twitterHandle),
  }),

  // §7 AuthorExporter columns. TODO-VERIFY: descriptor column names
  // are camelCase state fields; the exporter's documented names are
  // id/name/email/github_handle/twitter_handle/created_at/updated_at.
  exportColumns: [
    'id',
    'name',
    'email',
    'githubHandle',
    'twitterHandle',
    'createdAt',
    'updatedAt',
  ],
};

export const blogResources: ResourceDef[] = [posts, blogCategories, authors];
