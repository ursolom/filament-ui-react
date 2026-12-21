/**
 * Phase 3 — Actions Gallery (/gallery/actions)
 * ACTION-000 … ACTION-027 (28/28): trigger variants, groups, bulk actions,
 * all prebuilt presets with working confirmation/form modals against a
 * client-side record list. Both themes, light/dark, LTR/RTL.
 */

import { useEffect, useState } from 'react';
import {
  ActionGroup,
  ActionRenderer,
  associateAction,
  attachAction,
  BulkAction,
  BulkActionGroup,
  buttonAction,
  createAction,
  deleteAction,
  deleteBulkAction,
  detachAction,
  detachBulkAction,
  dissociateAction,
  dissociateBulkAction,
  editAction,
  exportAction,
  exportBulkAction,
  forceDeleteAction,
  forceDeleteBulkAction,
  iconButtonAction,
  importAction,
  linkAction,
  replicateAction,
  restoreAction,
  restoreBulkAction,
  SelectAction,
  viewAction,
  type ActionDef,
} from '../components/actions';
import { Checkbox, TextInput } from '../components/forms';
import { TextEntry } from '../components/infolists';
import { NotificationProvider } from '../components/notifications';
import { Badge, Button, ButtonGroup, Link, Section } from '../components/primitives';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

interface Post {
  id: string;
  title: string;
  author: string;
  trashed: boolean;
  tags: string[];
}

const SEED: Post[] = [
  { id: '1', title: 'Hello Filament', author: 'Ada', trashed: false, tags: ['News'] },
  { id: '2', title: 'React translation notes', author: 'Grace', trashed: false, tags: [] },
  { id: '3', title: 'Old announcement', author: 'Linus', trashed: true, tags: ['News'] },
];

const TAG_OPTIONS = [
  { value: 'news', label: 'News' },
  { value: 'guide', label: 'Guide' },
  { value: 'release', label: 'Release' },
];

function postForm(record?: Post): ActionDef<Post>['form'] {
  return ({ data, setData, errors }) => (
    <div className="flex flex-col gap-4">
      <TextInput
        name="title"
        label="Title"
        value={(data.title as string | undefined) ?? record?.title ?? ''}
        onChange={(value) => setData({ title: value })}
        error={errors.title}
        required
      />
      <TextInput
        name="author"
        label="Author"
        value={(data.author as string | undefined) ?? record?.author ?? ''}
        onChange={(value) => setData({ author: value })}
        error={errors.author}
        required
      />
    </div>
  );
}

const validatePost = (data: Record<string, unknown>) => {
  const errors: Record<string, string> = {};
  if (!String(data.title ?? '').trim()) errors.title = 'Title is required.';
  if (!String(data.author ?? '').trim()) errors.author = 'Author is required.';
  return Object.keys(errors).length ? errors : null;
};

function ActionsGalleryInner({ onNavigate }: { onNavigate: (p: string) => void }) {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => readStoredThemeMode());
  const [dir, setDir] = useState<TextDirection>('ltr');
  const [posts, setPosts] = useState<Post[]>(SEED);
  const [selected, setSelected] = useState<string[]>(['1', '2']);
  const [grouping, setGrouping] = useState<string | null>('author');
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => { applyThemeVariant(themeVariant); }, [themeVariant]);
  useEffect(() => { applyThemeMode(themeMode); }, [themeMode]);
  useEffect(() => { applyTextDirection(dir); }, [dir]);

  const note = (entry: string) => setLog((prev) => [entry, ...prev].slice(0, 8));
  const selectedPosts = posts.filter((p) => selected.includes(p.id));
  const first = posts[0];
  const trashed = posts.find((p) => p.trashed) ?? first;

  const preset = {
    modelLabel: 'Post',
    modelLabelPlural: 'posts',
    recordTitle: (record?: Post) => record?.title ?? 'post',
  };

  const create = createAction<Post>({
    ...preset,
    form: postForm(),
    validate: validatePost,
    onRun: ({ data }) => {
      setPosts((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          title: String(data.title),
          author: String(data.author),
          trashed: false,
          tags: [],
        },
      ]);
      note(`Created "${String(data.title)}"`);
    },
  });

  const rowActions = (post: Post): ActionDef<Post>[] => [
    viewAction<Post>({
      ...preset,
      form: () => (
        <div className="flex flex-col gap-4">
          <TextEntry name="title" label="Title" value={post.title} />
          <TextEntry name="author" label="Author" value={post.author} />
          <TextEntry name="tags" label="Tags" value={post.tags} badge />
        </div>
      ),
    }),
    editAction<Post>({
      ...preset,
      form: postForm(post),
      fillForm: { title: post.title, author: post.author },
      validate: validatePost,
      onRun: ({ data }) => {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === post.id
              ? { ...p, title: String(data.title), author: String(data.author) }
              : p
          )
        );
        note(`Saved "${String(data.title)}"`);
      },
    }),
    replicateAction<Post>({
      ...preset,
      onRun: () => {
        setPosts((prev) => [
          ...prev,
          { ...post, id: String(Date.now()), title: `${post.title} (copy)` },
        ]);
        note(`Replicated "${post.title}"`);
      },
    }),
    deleteAction<Post>({
      ...preset,
      isTrashed: (record) => Boolean(record?.trashed),
      onRun: () => {
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, trashed: true } : p))
        );
        note(`Soft-deleted "${post.title}"`);
      },
    }),
    restoreAction<Post>({
      ...preset,
      isTrashed: (record) => Boolean(record?.trashed),
      onRun: () => {
        setPosts((prev) =>
          prev.map((p) => (p.id === post.id ? { ...p, trashed: false } : p))
        );
        note(`Restored "${post.title}"`);
      },
    }),
    forceDeleteAction<Post>({
      ...preset,
      isTrashed: (record) => Boolean(record?.trashed),
      onRun: () => {
        setPosts((prev) => prev.filter((p) => p.id !== post.id));
        note(`Force-deleted "${post.title}"`);
      },
    }),
  ];

  const bulkDefs: ActionDef<Post>[] = [
    deleteBulkAction<Post>({
      ...preset,
      onRun: ({ selectedIds }) => {
        setPosts((prev) =>
          prev.map((p) =>
            selectedIds?.includes(p.id) ? { ...p, trashed: true } : p
          )
        );
        note(`Bulk deleted ${selectedIds?.length ?? 0} posts`);
      },
    }),
    restoreBulkAction<Post>({
      ...preset,
      onRun: ({ selectedIds }) => {
        setPosts((prev) =>
          prev.map((p) =>
            selectedIds?.includes(p.id) ? { ...p, trashed: false } : p
          )
        );
        note(`Bulk restored ${selectedIds?.length ?? 0} posts`);
      },
    }),
    forceDeleteBulkAction<Post>({
      ...preset,
      onRun: ({ selectedIds }) => {
        setPosts((prev) =>
          prev.filter((p) => !(selectedIds?.includes(p.id) && p.trashed))
        );
        note('Bulk force-deleted trashed selection');
      },
    }),
    exportBulkAction<Post>({
      ...preset,
      columns: [
        { value: 'title', label: 'Title' },
        { value: 'author', label: 'Author' },
      ],
      onRun: ({ data, selectedIds }) =>
        note(
          `Export ${String(data.format)} queued for ${selectedIds?.length ?? 0} posts`
        ),
    }),
    detachBulkAction<Post>({
      ...preset,
      modelLabelPlural: 'tags',
      onRun: ({ selectedIds }) => {
        setPosts((prev) =>
          prev.map((p) =>
            selectedIds?.includes(p.id) ? { ...p, tags: [] } : p
          )
        );
        note('Bulk detached tags');
      },
    }),
    dissociateBulkAction<Post>({
      ...preset,
      onRun: ({ selectedIds }) => {
        setPosts((prev) =>
          prev.map((p) =>
            selectedIds?.includes(p.id) ? { ...p, author: '—' } : p
          )
        );
        note('Bulk dissociated authors');
      },
    }),
  ];

  const navLink = (path: string, label: string) => (
    <Link
      key={path}
      href={path}
      color="gray"
      size="sm"
      onClick={(e) => {
        e.preventDefault();
        onNavigate(path);
      }}
    >
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen bg-fi-body text-fi-text">
      <header className="sticky top-0 z-20 border-b border-fi-border bg-fi-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" size="sm">
                Phase 3 · Actions (28/28)
              </Badge>
              {navLink('/gallery/notifications', '/gallery/notifications (7/7)')}
              {navLink('/gallery/infolists', '/gallery/infolists (9/9)')}
              {navLink('/gallery/forms', '/gallery/forms (33/33)')}
              {navLink('/gallery', '/gallery (Primitives 28/28)')}
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Component Gallery — Actions (28/28)
            </h1>
            <p className="text-sm text-fi-muted">
              Action, ActionGroup, BulkAction(+Group), SelectAction, deprecated
              variant factories, and every prebuilt preset with working
              confirmation and form modals.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ButtonGroup>
              <Button size="sm" color={themeVariant === 'demo' ? 'primary' : 'gray'} pressed={themeVariant === 'demo'} onClick={() => setThemeVariant('demo')}>
                Demo (Blue)
              </Button>
              <Button size="sm" color={themeVariant === 'production' ? 'primary' : 'gray'} pressed={themeVariant === 'production'} onClick={() => setThemeVariant('production')}>
                Prod (Amber)
              </Button>
            </ButtonGroup>
            <ButtonGroup>
              <Button size="sm" color={themeMode === 'light' ? 'primary' : 'gray'} pressed={themeMode === 'light'} onClick={() => setThemeMode('light')}>
                Light
              </Button>
              <Button size="sm" color={themeMode === 'dark' ? 'primary' : 'gray'} pressed={themeMode === 'dark'} onClick={() => setThemeMode('dark')}>
                Dark
              </Button>
            </ButtonGroup>
            <ButtonGroup>
              <Button size="sm" color={dir === 'ltr' ? 'primary' : 'gray'} pressed={dir === 'ltr'} onClick={() => setDir('ltr')}>
                LTR
              </Button>
              <Button size="sm" color={dir === 'rtl' ? 'primary' : 'gray'} pressed={dir === 'rtl'} onClick={() => setDir('rtl')}>
                RTL
              </Button>
            </ButtonGroup>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
        <Section heading="Trigger variants — ACTION-001/005/006/007" description="Button (default), icon-button, link, badge, outlined, disabled, key binding Cmd/Ctrl+Shift+P, URL action.">
          <div className="flex flex-wrap items-center gap-3">
            <ActionRenderer def={buttonAction<Post>({ name: 'ship', label: 'Ship', icon: 'o-truck', color: 'success', onRun: () => note('Shipped (button variant)') })} />
            <ActionRenderer def={iconButtonAction<Post>({ name: 'pin', label: 'Pin', icon: 'o-bookmark', onRun: () => note('Pinned (icon-button variant)') })} />
            <ActionRenderer def={linkAction<Post>({ name: 'approve', label: 'Approve', icon: 'o-check', color: 'success', onRun: () => note('Approved (link variant)') })} />
            <ActionRenderer def={{ name: 'publish', label: 'Publish', variant: 'badge', icon: 'o-bolt', keyBinding: 'mod+shift+p', onRun: () => note('Published (badge variant / key binding)') }} />
            <ActionRenderer def={{ name: 'outlined', label: 'Outlined', outlined: true, color: 'danger', onRun: () => note('Outlined action ran') }} />
            <ActionRenderer def={{ name: 'disabled', label: 'Disabled', disabled: true, tooltip: 'Not available', onRun: () => note('must not run') }} />
            <ActionRenderer def={{ name: 'hidden', label: 'Hidden (must not render)', hidden: true, onRun: () => note('must not run') }} />
            <ActionRenderer def={{ name: 'visit', label: 'Visit website', variant: 'link', icon: 'o-arrow-top-right-on-square', href: 'https://filamentphp.com', openInNewTab: true }} />
            <ActionRenderer
              def={{
                name: 'sendEmail',
                label: 'Send email',
                icon: 'o-envelope',
                modal: { heading: 'Send email', submitLabel: 'Send', slideOver: true },
                form: ({ data, setData, errors }) => (
                  <TextInput
                    name="subject"
                    label="Subject"
                    value={(data.subject as string | undefined) ?? ''}
                    onChange={(value) => setData({ subject: value })}
                    error={errors.subject}
                    required
                  />
                ),
                validate: (data) =>
                  String(data.subject ?? '').trim()
                    ? null
                    : { subject: 'Subject is required.' },
                onRun: ({ data }) => note(`Email sent: ${String(data.subject)}`),
                successNotificationTitle: 'Email sent',
              }}
            />
          </div>
        </Section>

        <Section heading="Header actions — Create / Import / Export (ACTION-008/024/025)" description="Create-another keeps the modal open; import/export are caller-handler contracts with format/column pickers.">
          <div className="flex flex-wrap items-center gap-3">
            <ActionRenderer def={create} />
            <ActionRenderer
              def={importAction<Post>({
                ...preset,
                columns: [
                  { value: 'title', label: 'Title' },
                  { value: 'author', label: 'Author' },
                ],
                onDownloadExample: () => note('Example CSV download requested'),
                onRun: () => note('Import queued (client-side demo)'),
              })}
            />
            <ActionRenderer
              def={exportAction<Post>({
                ...preset,
                columns: [
                  { value: 'title', label: 'Title' },
                  { value: 'author', label: 'Author' },
                ],
                onRun: ({ data }) => note(`Export ${String(data.format)} queued`),
              })}
            />
            <SelectAction
              name="grouping"
              label="Group by"
              value={grouping}
              placeholder="No grouping"
              options={[
                { value: 'author', label: 'Group by author' },
                { value: 'status', label: 'Group by status' },
              ]}
              onChange={(value) => {
                setGrouping(value);
                note(`Grouping: ${value ?? 'none'} (SelectAction ACTION-027)`);
              }}
            />
          </div>
        </Section>

        <Section heading="Records — row actions, ActionGroup, bulk selection" description="View/Edit/Replicate/Delete/Restore/ForceDelete per row; group menu; bulk toolbar appears with selection count.">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Badge color={selected.length ? 'primary' : 'gray'} size="sm">
                {selected.length} selected
              </Badge>
              {bulkDefs.slice(0, 3).map((def) => (
                <BulkAction
                  key={def.name}
                  def={def}
                  records={selectedPosts}
                  selectedIds={selected}
                  onDeselect={() => setSelected([])}
                />
              ))}
              <BulkActionGroup
                def={{ label: 'More bulk actions', triggerVariant: 'button', actions: bulkDefs.slice(3) }}
                records={selectedPosts}
                selectedIds={selected}
              />
            </div>
            <ul className="flex flex-col divide-y divide-fi-border">
              {posts.map((post) => (
                <li key={post.id} className="flex flex-wrap items-center gap-3 py-3">
                  <Checkbox
                    name={`select-${post.id}`}
                    label={`Select ${post.title}`}
                    hiddenLabel
                    checked={selected.includes(post.id)}
                    onChange={(checked) =>
                      setSelected((prev) =>
                        checked ? [...prev, post.id] : prev.filter((id) => id !== post.id)
                      )
                    }
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{post.title}</span>
                    <span className="block text-xs text-fi-muted">
                      {post.author}
                      {post.trashed ? ' · trashed' : ''}
                      {post.tags.length ? ` · ${post.tags.join(', ')}` : ''}
                    </span>
                  </span>
                  <span className="fi-ta-actions">
                    {rowActions(post).slice(0, 2).map((def) => (
                      <ActionRenderer key={def.name} def={{ ...def, variant: 'icon-button' }} record={post} />
                    ))}
                    <ActionGroup
                      def={{ label: `Actions for ${post.title}`, actions: rowActions(post).slice(2) }}
                      record={post}
                    />
                  </span>
                </li>
              ))}
            </ul>
            {posts.length === 0 && (
              <p className="text-sm text-fi-muted">No posts left — create one above.</p>
            )}
          </div>
        </Section>

        <Section heading="Relationship presets — Attach/Detach/Associate/Dissociate (ACTION-018…023)" description="Record-select modals (width Large) with attach/associate-another; destructive confirmations for detach/dissociate.">
          <div className="flex flex-wrap items-center gap-3">
            <ActionRenderer
              def={attachAction<Post>({
                modelLabel: 'Tag',
                options: TAG_OPTIONS,
                multiple: true,
                onRun: ({ data }) => note(`Attached tags: ${JSON.stringify(data.recordId)}`),
              })}
              record={first}
            />
            <ActionRenderer
              def={detachAction<Post>({
                modelLabel: 'Tag',
                recordTitle: 'News',
                onRun: () => note('Detached tag News'),
              })}
              record={first}
            />
            <ActionRenderer
              def={associateAction<Post>({
                modelLabel: 'Author',
                options: [
                  { value: 'ada', label: 'Ada' },
                  { value: 'grace', label: 'Grace' },
                ],
                onRun: ({ data }) => note(`Associated author: ${String(data.recordId)}`),
              })}
              record={first}
            />
            <ActionRenderer
              def={dissociateAction<Post>({
                ...preset,
                onRun: () => note(`Dissociated author from "${first?.title ?? ''}"`),
              })}
              record={first}
            />
            <ActionRenderer
              def={restoreAction<Post>({
                ...preset,
                onRun: () => note(`Restore confirmed for "${trashed?.title ?? ''}"`),
              })}
              record={trashed}
            />
          </div>
        </Section>

        <Section heading="Action log">
          {log.length === 0 ? (
            <p className="text-sm text-fi-muted">Run an action to see lifecycle results here.</p>
          ) : (
            <ul className="flex flex-col gap-1 text-sm">
              {log.map((entry, index) => (
                <li key={`${entry}-${index}`}>{entry}</li>
              ))}
            </ul>
          )}
        </Section>
      </main>
    </div>
  );
}

export function ActionsGalleryPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  return (
    <NotificationProvider>
      <ActionsGalleryInner onNavigate={onNavigate} />
    </NotificationProvider>
  );
}
