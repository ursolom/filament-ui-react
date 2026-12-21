/**
 * Phase 4 — Panels Gallery (/gallery/panels)
 * PANEL-001..013 (13/13): Panel shell/config, Dashboard, ListRecords,
 * CreateRecord, EditRecord, ViewRecord, ManageRecords,
 * ManageRelatedRecords, CustomPage/SimplePage, Cluster, Auth pages
 * (login/register/password reset/email verification/profile/MFA),
 * RelationManagers, Import/Export surfaces.
 * Interactive template switcher with sample generic data; CRUD state is
 * shared across templates. Both themes (demo Blue / production Amber),
 * light/dark, LTR/RTL. No Demo screens/resources (Phase 6).
 *
 * Route /gallery/panels is assumed; App.tsx wiring is the parent's
 * (this file is not yet routed). panels.css is imported here so the
 * gallery renders before index.css gains the panels import.
 */

import { useEffect, useMemo, useState } from 'react';
import {
  createAction,
  deleteAction,
  editAction,
  viewAction,
} from '../components/actions';
import type { ActionFormContext } from '../components/actions';
import { Select, TextInput, Textarea } from '../components/forms';
import { TextEntry } from '../components/infolists';
import {
  NotificationProvider,
  useNotifications,
} from '../components/notifications';
import {
  Badge,
  Button,
  ButtonGroup,
  Link,
  Section,
  Tabs,
  TabsItem,
} from '../components/primitives';
import {
  Cluster,
  CreateRecordPage,
  CustomPage,
  DashboardPage,
  EditProfilePage,
  EditRecordPage,
  EmailVerificationPromptPage,
  ImportExportJobs,
  ImportExportToolbar,
  ListRecordsPage,
  LoginPage,
  ManageRecordsPage,
  ManageRelatedRecordsPage,
  MfaChallengePage,
  MfaSetupPage,
  PanelShell,
  RegisterPage,
  RelationManager,
  RelationManagers,
  RequestPasswordResetPage,
  ResetPasswordPage,
  ViewRecordPage,
  definePanel,
  panelExportBulkAction,
  type ImportExportJob,
} from '../components/panels';
import type { ColumnDef } from '../components/tables/types';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

interface RecordItem {
  id: string;
  title: string;
  status: 'active' | 'draft' | 'archived';
  owner: string;
  notes: string;
  updated: string;
}

interface CommentItem {
  id: string;
  author: string;
  body: string;
  approved: boolean;
}

const initialRecords: RecordItem[] = [
  { id: '1', title: 'Alpha record', status: 'active', owner: 'Alex', notes: 'First sample record.', updated: '2026-12-20' },
  { id: '2', title: 'Beta record', status: 'draft', owner: 'Sam', notes: 'Still being drafted.', updated: '2026-12-19' },
  { id: '3', title: 'Gamma record', status: 'active', owner: 'Alex', notes: 'Ready for review.', updated: '2026-12-18' },
  { id: '4', title: 'Delta record', status: 'archived', owner: 'Jo', notes: 'Archived sample.', updated: '2026-12-10' },
  { id: '5', title: 'Epsilon record', status: 'draft', owner: 'Sam', notes: 'Another draft.', updated: '2026-12-09' },
];

const initialComments: CommentItem[] = [
  { id: 'c1', author: 'Alex', body: 'Looks good to me.', approved: true },
  { id: 'c2', author: 'Sam', body: 'Please double-check the totals.', approved: false },
  { id: 'c3', author: 'Jo', body: 'Ship it.', approved: true },
];

type TemplateId =
  | 'panel'
  | 'dashboard'
  | 'list'
  | 'create'
  | 'edit'
  | 'view'
  | 'manage'
  | 'manage-related'
  | 'custom'
  | 'cluster'
  | 'auth'
  | 'relations'
  | 'import-export';

const TEMPLATES: { id: TemplateId; label: string; spec: string }[] = [
  { id: 'panel', label: 'Panel shell', spec: 'PANEL-001' },
  { id: 'dashboard', label: 'Dashboard', spec: 'PANEL-002' },
  { id: 'list', label: 'List records', spec: 'PANEL-003' },
  { id: 'create', label: 'Create record', spec: 'PANEL-004' },
  { id: 'edit', label: 'Edit record', spec: 'PANEL-005' },
  { id: 'view', label: 'View record', spec: 'PANEL-006' },
  { id: 'manage', label: 'Manage records', spec: 'PANEL-007' },
  { id: 'manage-related', label: 'Manage related', spec: 'PANEL-008' },
  { id: 'custom', label: 'Custom page', spec: 'PANEL-009' },
  { id: 'cluster', label: 'Cluster', spec: 'PANEL-010' },
  { id: 'auth', label: 'Auth pages', spec: 'PANEL-011' },
  { id: 'relations', label: 'Relation managers', spec: 'PANEL-012' },
  { id: 'import-export', label: 'Import / export', spec: 'PANEL-013' },
];

type AuthId =
  | 'login'
  | 'register'
  | 'request-reset'
  | 'reset'
  | 'verify-email'
  | 'profile'
  | 'mfa-challenge'
  | 'mfa-setup';

const AUTH_TEMPLATES: { id: AuthId; label: string }[] = [
  { id: 'login', label: 'Login' },
  { id: 'register', label: 'Register' },
  { id: 'request-reset', label: 'Request reset' },
  { id: 'reset', label: 'Reset password' },
  { id: 'verify-email', label: 'Email verification' },
  { id: 'profile', label: 'Edit profile' },
  { id: 'mfa-challenge', label: 'MFA challenge' },
  { id: 'mfa-setup', label: 'MFA setup' },
];

const adminPanel = definePanel({
  id: 'admin',
  path: 'admin',
  isDefault: true,
  brandName: 'Admin',
  colors: { primary: 'Blue' },
  font: 'Albert Sans',
  auth: { login: true, profile: true },
  discovery: { resources: ['app/Filament/Resources'] },
  topbar: false,
  databaseNotifications: true,
  globalSearch: true,
  spa: true,
});

const appPanel = definePanel({
  id: 'app',
  path: 'app',
  brandName: 'App',
  auth: {
    login: true,
    registration: true,
    passwordReset: true,
    emailVerification: true,
    profile: true,
    multiFactorAuthentication: [{ kind: 'app' }, { kind: 'email' }],
  },
  tenancy: { enabled: true, registration: true },
});

const recordColumns: ColumnDef<RecordItem>[] = [
  { name: 'title', label: 'Title', sortable: true, searchable: true },
  {
    name: 'status',
    label: 'Status',
    badge: true,
    sortable: true,
    color: (value) =>
      value === 'active' ? 'success' : value === 'draft' ? 'warning' : 'gray',
  },
  { name: 'owner', label: 'Owner', sortable: true },
  { name: 'updated', label: 'Updated', sortable: true },
];

const commentColumns: ColumnDef<CommentItem>[] = [
  { name: 'author', label: 'Author', searchable: true },
  { name: 'body', label: 'Comment' },
  { name: 'approved', kind: 'boolean', label: 'Approved' },
];

function RecordFields({
  values,
  onChange,
}: {
  values: { title: string; status: string; owner: string; notes: string };
  onChange: (patch: Partial<typeof values>) => void;
}) {
  return (
    <Section heading="Record details">
      <div className="flex flex-col gap-6">
        <TextInput
          name="title"
          label="Title"
          value={values.title}
          onChange={(value) => onChange({ title: String(value ?? '') })}
          required
        />
        <Select
          name="status"
          label="Status"
          value={values.status}
          onChange={(value) => onChange({ status: String(value ?? 'draft') })}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'draft', label: 'Draft' },
            { value: 'archived', label: 'Archived' },
          ]}
        />
        <TextInput
          name="owner"
          label="Owner"
          value={values.owner}
          onChange={(value) => onChange({ owner: String(value ?? '') })}
        />
        <Textarea
          name="notes"
          label="Notes"
          value={values.notes}
          onChange={(value) => onChange({ notes: String(value ?? '') })}
        />
      </div>
    </Section>
  );
}

function recordModalForm(ctx: ActionFormContext<RecordItem>) {
  const values = {
    title: String(ctx.data.title ?? ctx.record?.title ?? ''),
    status: String(ctx.data.status ?? ctx.record?.status ?? 'draft'),
    owner: String(ctx.data.owner ?? ctx.record?.owner ?? ''),
    notes: String(ctx.data.notes ?? ctx.record?.notes ?? ''),
  };
  return (
    <RecordFields
      values={values}
      onChange={(patch) => ctx.setData(patch)}
    />
  );
}

function commentModalForm(ctx: ActionFormContext<CommentItem>) {
  return (
    <div className="flex flex-col gap-6">
      <TextInput
        name="author"
        label="Author"
        value={String(ctx.data.author ?? ctx.record?.author ?? '')}
        onChange={(value) => ctx.setData({ author: String(value ?? '') })}
        required
        error={ctx.errors.author}
      />
      <Textarea
        name="body"
        label="Comment"
        value={String(ctx.data.body ?? ctx.record?.body ?? '')}
        onChange={(value) => ctx.setData({ body: String(value ?? '') })}
        required
        error={ctx.errors.body}
      />
    </div>
  );
}

function PanelsGalleryInner() {
  const { toast } = useNotifications();
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    readStoredThemeMode(),
  );
  const [dir, setDir] = useState<TextDirection>('ltr');
  const [template, setTemplate] = useState<TemplateId>('dashboard');
  const [authTemplate, setAuthTemplate] = useState<AuthId>('login');
  const [records, setRecords] = useState<RecordItem[]>(initialRecords);
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [selectedId, setSelectedId] = useState('1');
  const [listTab, setListTab] = useState('all');
  const [clusterItem, setClusterItem] = useState('records');
  const [formValues, setFormValues] = useState({
    title: '',
    status: 'draft',
    owner: '',
    notes: '',
  });
  const [wizard, setWizard] = useState(false);
  const [panelChoice, setPanelChoice] = useState<'admin' | 'app'>('admin');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [authenticated, setAuthenticated] = useState(true);
  const [loginRequiresMfa, setLoginRequiresMfa] = useState(false);
  const [jobs, setJobs] = useState<ImportExportJob[]>([
    {
      id: 'job-1',
      kind: 'export',
      label: 'Export records',
      status: 'completed',
      downloadUrl: '#',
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

  useEffect(() => { applyThemeVariant(themeVariant); }, [themeVariant]);
  useEffect(() => { applyThemeMode(themeMode); }, [themeMode]);
  useEffect(() => { applyTextDirection(dir); }, [dir]);

  const selected =
    records.find((record) => record.id === selectedId) ?? records[0];

  const notify = (title: string): void => { toast({ title, status: 'success' }); };

  const addRecord = (values: typeof formValues) => {
    const record: RecordItem = {
      id: String(Date.now()),
      title: values.title || 'Untitled record',
      status: values.status as RecordItem['status'],
      owner: values.owner || 'Alex',
      notes: values.notes,
      updated: '2026-12-21',
    };
    setRecords((rows) => [record, ...rows]);
    setSelectedId(record.id);
    return record;
  };

  const updateRecord = (id: string, patch: Partial<RecordItem>) =>
    setRecords((rows) =>
      rows.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );

  const deleteRecord = (id?: string) => {
    if (!id) return;
    setRecords((rows) => rows.filter((row) => row.id !== id));
  };

  const relationManagers = (
    <RelationManagers
      managers={[
        {
          id: 'comments',
          title: 'Comments',
          icon: 'o-chat-bubble-left-right',
          badge: comments.length,
          content: (
            <RelationManager<CommentItem>
              relationship="comments"
              title="Comments"
              modelLabel="comment"
              modelLabelPlural="comments"
              table={{
                records: comments,
                columns: commentColumns,
                searchable: true,
              }}
              form={commentModalForm}
              validate={(data) =>
                data.author || data.body
                  ? null
                  : { author: 'Author is required.' }
              }
              onCreate={({ data }) =>
                setComments((rows) => [
                  {
                    id: String(Date.now()),
                    author: String(data.author ?? 'Alex'),
                    body: String(data.body ?? ''),
                    approved: false,
                  },
                  ...rows,
                ])
              }
              onEdit={({ record, data }) =>
                setComments((rows) =>
                  rows.map((row) =>
                    row.id === record?.id
                      ? {
                          ...row,
                          author: String(data.author ?? row.author),
                          body: String(data.body ?? row.body),
                        }
                      : row,
                  ),
                )
              }
              onDelete={({ record }) =>
                setComments((rows) =>
                  rows.filter((row) => row.id !== record?.id),
                )
              }
              associateOptions={[
                { value: 'c9', label: 'Archived comment' },
              ]}
              onAssociate={() => notify('Comment associated')}
              onDetach={({ record }) =>
                setComments((rows) =>
                  rows.filter((row) => row.id !== record?.id),
                )
              }
            />
          ),
        },
        {
          label: 'Media',
          managers: [
            {
              id: 'attachments',
              title: 'Attachments',
              icon: 'o-paper-clip',
              isLazy: true,
              content: () => (
                <Section heading="Attachments">
                  <p className="text-sm text-fi-muted">
                    Lazy relation manager placeholder content (isLazy).
                  </p>
                </Section>
              ),
            },
          ],
        },
      ]}
    />
  );

  const startJob = (kind: 'import' | 'export') => {
    const id = `job-${Date.now()}`;
    setJobs((rows) => [
      {
        id,
        kind,
        label: kind === 'import' ? 'Import records' : 'Export records',
        status: 'processing',
        processedRows: 0,
        totalRows: records.length,
        createdAt: 'Just now',
      },
      ...rows,
    ]);
    window.setTimeout(() => {
      setJobs((rows) =>
        rows.map((row) =>
          row.id === id
            ? {
                ...row,
                status: 'completed',
                processedRows: records.length,
                downloadUrl: kind === 'export' ? '#' : undefined,
              }
            : row,
        ),
      );
      notify(kind === 'import' ? 'Import completed' : 'Export completed');
    }, 1200);
  };

  const panelConfig = panelChoice === 'admin' ? adminPanel : appPanel;

  const templateContent = useMemo(() => {
    switch (template) {
      case 'panel':
        return (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <ButtonGroup>
                <Button size="sm" color={panelChoice === 'admin' ? 'primary' : 'gray'} pressed={panelChoice === 'admin'} onClick={() => setPanelChoice('admin')}>
                  Admin panel (topbar off)
                </Button>
                <Button size="sm" color={panelChoice === 'app' ? 'primary' : 'gray'} pressed={panelChoice === 'app'} onClick={() => setPanelChoice('app')}>
                  App panel (tenancy + MFA)
                </Button>
              </ButtonGroup>
              <Button size="sm" color="gray" onClick={() => setSidebarCollapsed((v) => !v)}>
                {sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              </Button>
              <Button size="sm" color="gray" onClick={() => setAuthenticated((v) => !v)}>
                {authenticated ? 'Sign out (redirect state)' : 'Sign in'}
              </Button>
            </div>
            <div className="overflow-hidden rounded-xl ring-1 ring-fi-border">
              <PanelShell
                config={panelConfig}
                sidebarCollapsed={sidebarCollapsed}
                authenticated={authenticated}
                sidebar={
                  <div className="flex flex-col gap-1 p-4">
                    <span className="pb-3 text-base font-bold">
                      {sidebarCollapsed ? 'A' : panelConfig.brandName}
                    </span>
                    {TEMPLATES.slice(1, 6).map((entry) => (
                      <Button
                        key={entry.id}
                        size="sm"
                        color="gray"
                        outlined
                        onClick={() => setTemplate(entry.id)}
                      >
                        {sidebarCollapsed ? entry.label[0] : entry.label}
                      </Button>
                    ))}
                  </div>
                }
                topbar={
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-sm font-medium">
                      Topbar slot (navigation section)
                    </span>
                    <Badge color="gray" size="sm">Cmd+K slot</Badge>
                  </div>
                }
              >
                <DashboardPage
                  heading="Dashboard"
                  columns={3}
                  widgets={[
                    <Section key="a" heading="Records">{records.length}</Section>,
                    <Section key="b" heading="Active">{records.filter((r) => r.status === 'active').length}</Section>,
                    <Section key="c" heading="Drafts">{records.filter((r) => r.status === 'draft').length}</Section>,
                  ]}
                />
              </PanelShell>
            </div>
            <p className="text-sm text-fi-muted">
              Config: id={panelConfig.id}, path={panelConfig.path},
              topbar={String(panelConfig.topbar)}, databaseNotifications=
              {String(Boolean(panelConfig.databaseNotifications))}, spa=
              {String(Boolean(panelConfig.spa))}. Sidebar/topbar are slots.
            </p>
          </div>
        );
      case 'dashboard':
        return (
          <DashboardPage
            heading="Dashboard"
            subheading="Widget slots in a columns-configured grid (PANEL-002)."
            columns={3}
            headerActions={[
              createAction<RecordItem>({
                modelLabel: 'record',
                overrides: { onRun: () => setTemplate('create') },
              }),
            ]}
            headerWidgets={
              <Section heading="Header widget slot">
                <span className="text-sm text-fi-muted">
                  getHeaderWidgets() content supplied by the widgets section.
                </span>
              </Section>
            }
            widgets={[
              <Section key="total" heading="Total records">
                <span className="text-2xl font-bold">{records.length}</span>
              </Section>,
              <Section key="active" heading="Active">
                <span className="text-2xl font-bold">
                  {records.filter((r) => r.status === 'active').length}
                </span>
              </Section>,
              <Section key="comments" heading="Comments">
                <span className="text-2xl font-bold">{comments.length}</span>
              </Section>,
            ]}
            footerWidgets={
              <Section heading="Footer widget slot">
                <span className="text-sm text-fi-muted">
                  getFooterWidgets() content.
                </span>
              </Section>
            }
          />
        );
      case 'list': {
        const filtered =
          listTab === 'all'
            ? records
            : records.filter((record) => record.status === listTab);
        return (
          <ListRecordsPage<RecordItem>
            heading="Records"
            breadcrumbs={[{ label: 'Home', href: '#' }, { label: 'Records' }]}
            headerActions={[
              createAction<RecordItem>({
                modelLabel: 'record',
                overrides: { onRun: () => setTemplate('create') },
              }),
            ]}
            tabs={[
              { id: 'all', label: 'All', badge: records.length },
              { id: 'active', label: 'Active' },
              { id: 'draft', label: 'Drafts' },
              { id: 'archived', label: 'Archived' },
            ]}
            activeTabId={listTab}
            onTabChange={setListTab}
            table={{
              records: filtered,
              columns: recordColumns,
              searchable: true,
              selectable: true,
              bulkActions: [
                panelExportBulkAction<RecordItem>(
                  {
                    id: 'record-exporter',
                    columns: recordColumns.map((c) => ({
                      value: c.name,
                      label: String(c.label ?? c.name),
                    })),
                  },
                  { modelLabelPlural: 'records', onRun: () => startJob('export') },
                ),
              ],
              recordActions: [
                viewAction<RecordItem>({
                  modelLabel: 'record',
                  overrides: {
                    form: undefined,
                    modal: undefined,
                    onRun: ({ record }) => {
                      if (record) setSelectedId(record.id);
                      setTemplate('view');
                    },
                  },
                }),
                editAction<RecordItem>({
                  modelLabel: 'record',
                  overrides: {
                    form: undefined,
                    modal: undefined,
                    onRun: ({ record }) => {
                      if (record) {
                        setSelectedId(record.id);
                        setFormValues({
                          title: record.title,
                          status: record.status,
                          owner: record.owner,
                          notes: record.notes,
                        });
                      }
                      setTemplate('edit');
                    },
                  },
                }),
                deleteAction<RecordItem>({
                  modelLabel: 'record',
                  onRun: ({ record }) => deleteRecord(record?.id),
                }),
              ],
            }}
          />
        );
      }
      case 'create':
        return (
          <div className="flex flex-col gap-4">
            <Button
              size="sm"
              color="gray"
              onClick={() => setWizard((value) => !value)}
            >
              {wizard ? 'Plain form' : 'Wizard form (HasWizard)'}
            </Button>
            <CreateRecordPage
              heading="Create record"
              breadcrumbs={[
                { label: 'Records', href: '#' },
                { label: 'Create' },
              ]}
              redirectTo="list"
              successNotificationTitle="Created"
              form={
                <RecordFields
                  values={formValues}
                  onChange={(patch) =>
                    setFormValues((prev) => ({ ...prev, ...patch }))
                  }
                />
              }
              wizardSteps={
                wizard
                  ? [
                      {
                        id: 'details',
                        label: 'Details',
                        content: (
                          <RecordFields
                            values={formValues}
                            onChange={(patch) =>
                              setFormValues((prev) => ({ ...prev, ...patch }))
                            }
                          />
                        ),
                      },
                      {
                        id: 'review',
                        label: 'Review',
                        content: (
                          <Section heading="Review">
                            <p className="text-sm text-fi-muted">
                              {formValues.title || 'Untitled'} ·{' '}
                              {formValues.status}
                            </p>
                          </Section>
                        ),
                      },
                    ]
                  : undefined
              }
              onSubmit={({ createAnother }) => {
                addRecord(formValues);
                if (createAnother) {
                  setFormValues({ title: '', status: 'draft', owner: '', notes: '' });
                } else {
                  setTemplate('list');
                }
              }}
              onCancel={() => setTemplate('list')}
            />
          </div>
        );
      case 'edit':
        if (!selected) return <p>No records left.</p>;
        return (
          <EditRecordPage<RecordItem>
            heading={`Edit ${selected.title}`}
            record={selected}
            breadcrumbs={[
              { label: 'Records', href: '#' },
              { label: selected.title },
              { label: 'Edit' },
            ]}
            headerActions={[
              viewAction<RecordItem>({
                modelLabel: 'record',
                overrides: {
                  form: undefined,
                  modal: undefined,
                  onRun: () => setTemplate('view'),
                },
              }),
              deleteAction<RecordItem>({
                modelLabel: 'record',
                onRun: ({ record }) => {
                  deleteRecord(record?.id);
                  setTemplate('list');
                },
              }),
            ]}
            form={
              <RecordFields
                values={formValues.title ? formValues : selected}
                onChange={(patch) =>
                  setFormValues((prev) => ({
                    ...(prev.title ? prev : selected),
                    ...patch,
                  }))
                }
              />
            }
            isDirty={Boolean(formValues.title)}
            unsavedChangesAlert
            successNotificationTitle="Saved"
            onSubmit={() => {
              updateRecord(selected.id, {
                ...formValues,
                status: formValues.status as RecordItem['status'],
              });
              setTemplate('list');
            }}
            onCancel={() => setTemplate('list')}
            relationManagers={relationManagers}
          />
        );
      case 'view':
        if (!selected) return <p>No records left.</p>;
        return (
          <ViewRecordPage<RecordItem>
            heading={selected.title}
            record={selected}
            breadcrumbs={[
              { label: 'Records', href: '#' },
              { label: selected.title },
            ]}
            headerActions={[
              editAction<RecordItem>({
                modelLabel: 'record',
                overrides: {
                  form: undefined,
                  modal: undefined,
                  onRun: () => {
                    setFormValues(selected);
                    setTemplate('edit');
                  },
                },
              }),
              deleteAction<RecordItem>({
                modelLabel: 'record',
                onRun: ({ record }) => {
                  deleteRecord(record?.id);
                  setTemplate('list');
                },
              }),
            ]}
            infolist={
              <Section heading="Record details">
                <div className="flex flex-col gap-4">
                  <TextEntry name="title" label="Title" value={selected.title} />
                  <TextEntry
                    name="status"
                    label="Status"
                    value={selected.status}
                    badge
                    color={selected.status === 'active' ? 'success' : 'warning'}
                  />
                  <TextEntry name="owner" label="Owner" value={selected.owner} />
                  <TextEntry name="notes" label="Notes" value={selected.notes} />
                  <TextEntry name="updated" label="Updated" value={selected.updated} />
                </div>
              </Section>
            }
            relationManagers={relationManagers}
          />
        );
      case 'manage':
        return (
          <ManageRecordsPage<RecordItem>
            heading="Manage records"
            subheading="Single-page CRUD in modals (PANEL-007)."
            modelLabel="record"
            modelLabelPlural="records"
            table={{
              records,
              columns: recordColumns,
              searchable: true,
            }}
            form={recordModalForm}
            onCreate={({ data }) => {
              addRecord({
                title: String(data.title ?? ''),
                status: String(data.status ?? 'draft'),
                owner: String(data.owner ?? ''),
                notes: String(data.notes ?? ''),
              });
            }}
            onEdit={({ record, data }) => {
              if (!record) return;
              updateRecord(record.id, {
                title: String(data.title ?? record.title),
                status: String(data.status ?? record.status) as RecordItem['status'],
                owner: String(data.owner ?? record.owner),
                notes: String(data.notes ?? record.notes),
              });
            }}
            onDelete={({ record }) => deleteRecord(record?.id)}
          />
        );
      case 'manage-related':
        if (!selected) return <p>No records left.</p>;
        return (
          <ManageRelatedRecordsPage<RecordItem, CommentItem>
            heading={`Comments on ${selected.title}`}
            parent={selected}
            relationship="comments"
            breadcrumbs={[
              { label: 'Records', href: '#' },
              { label: selected.title },
              { label: 'Comments' },
            ]}
            table={{
              records: comments,
              columns: commentColumns,
              searchable: true,
              headerActions: [
                createAction<CommentItem>({
                  modelLabel: 'comment',
                  form: commentModalForm,
                  onRun: ({ data }) =>
                    setComments((rows) => [
                      {
                        id: String(Date.now()),
                        author: String(data.author ?? 'Alex'),
                        body: String(data.body ?? ''),
                        approved: false,
                      },
                      ...rows,
                    ]),
                }),
              ],
              recordActions: [
                deleteAction<CommentItem>({
                  modelLabel: 'comment',
                  onRun: ({ record }) =>
                    setComments((rows) =>
                      rows.filter((row) => row.id !== record?.id),
                    ),
                }),
              ],
            }}
          />
        );
      case 'custom':
        return (
          <CustomPage
            heading="Reports"
            subheading="Arbitrary panel page with widgets slot (PANEL-009)."
            navigation={{
              navigationIcon: 'o-chart-bar',
              navigationLabel: 'Reports',
              navigationGroup: 'Insights',
              navigationSort: 10,
              routePath: 'reports',
              canAccess: true,
            }}
            widgets={
              <Section heading="Widget slot">
                <span className="text-sm text-fi-muted">
                  getWidgets() content supplied by the widgets section.
                </span>
              </Section>
            }
          >
            <Section heading="Custom content">
              <p className="text-sm text-fi-muted">
                Settings, reports, or any Blade-view equivalent content.
                Set navigation.canAccess=false to see the 403 state.
              </p>
            </Section>
          </CustomPage>
        );
      case 'cluster':
        return (
          <Cluster
            cluster={{
              id: 'content',
              label: 'Content cluster',
              navigationIcon: 'o-folder',
              path: '/admin/content',
              items: [
                { id: 'records', label: 'Records', icon: 'o-document-text', badge: records.length },
                { id: 'comments', label: 'Comments', icon: 'o-chat-bubble-left-right', badge: comments.length },
                { id: 'settings', label: 'Settings', icon: 'o-cog-6-tooth' },
              ],
            }}
            activeItemId={clusterItem}
            onItemSelect={(item) => setClusterItem(item.id)}
          >
            <Section heading={`Cluster item: ${clusterItem}`}>
              <p className="text-sm text-fi-muted">
                Sub-navigation groups related resources/pages under one
                sidebar item; the landing route redirects to the first
                item (PANEL-010).
              </p>
            </Section>
          </Cluster>
        );
      case 'auth':
        return (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Tabs label="Auth templates">
                {AUTH_TEMPLATES.map((entry) => (
                  <TabsItem
                    key={entry.id}
                    active={authTemplate === entry.id}
                    onClick={() => setAuthTemplate(entry.id)}
                  >
                    {entry.label}
                  </TabsItem>
                ))}
              </Tabs>
              {authTemplate === 'login' && (
                <Button
                  size="sm"
                  color="gray"
                  onClick={() => setLoginRequiresMfa((v) => !v)}
                >
                  {loginRequiresMfa
                    ? 'Login without MFA'
                    : 'Login requires MFA'}
                </Button>
              )}
            </div>
            <div className="overflow-hidden rounded-xl ring-1 ring-fi-border">
              {authTemplate === 'login' && (
                <LoginPage
                  logo="App"
                  registerUrl="#register"
                  passwordResetUrl="#reset"
                  mfaProviders={[{ kind: 'app' }, { kind: 'email' }]}
                  onSubmit={() =>
                    loginRequiresMfa
                      ? { requiresMfa: true as const }
                      : notify('Signed in')
                  }
                  onMfaSubmit={() => notify('MFA verified')}
                />
              )}
              {authTemplate === 'register' && (
                <RegisterPage
                  logo="App"
                  loginUrl="#login"
                  onSubmit={() => notify('Account created')}
                />
              )}
              {authTemplate === 'request-reset' && (
                <RequestPasswordResetPage
                  logo="App"
                  loginUrl="#login"
                  onSubmit={() => notify('Reset link sent')}
                />
              )}
              {authTemplate === 'reset' && (
                <ResetPasswordPage
                  logo="App"
                  initialEmail="alex@example.com"
                  loginUrl="#login"
                  onSubmit={() => notify('Password reset')}
                />
              )}
              {authTemplate === 'verify-email' && (
                <EmailVerificationPromptPage
                  logo="App"
                  email="alex@example.com"
                  resendCooldownSeconds={30}
                  onResend={() => notify('Verification email resent')}
                  onLogout={() => notify('Signed out')}
                />
              )}
              {authTemplate === 'profile' && (
                <div className="p-6">
                  <EditProfilePage
                    initialValues={{
                      name: 'Alex',
                      email: 'alex@example.com',
                    }}
                    onSubmit={() => notify('Profile saved')}
                    multiFactorSection={
                      <Section heading="Two-factor authentication">
                        <p className="text-sm text-fi-muted">
                          MFA management slot (app TOTP + email providers).
                        </p>
                      </Section>
                    }
                  />
                </div>
              )}
              {authTemplate === 'mfa-challenge' && (
                <MfaChallengePage
                  logo="App"
                  providers={[{ kind: 'app' }, { kind: 'email' }]}
                  onSubmit={() => notify('MFA verified')}
                  onResendCode={() => notify('Code resent')}
                />
              )}
              {authTemplate === 'mfa-setup' && (
                <MfaSetupPage
                  logo="App"
                  secret="JBSWY3DPEHPK3PXP"
                  recoveryCodes={[
                    'a1b2-c3d4',
                    'e5f6-g7h8',
                    'i9j0-k1l2',
                    'm3n4-o5p6',
                  ]}
                  onSubmit={() => notify('MFA enabled')}
                />
              )}
            </div>
          </div>
        );
      case 'relations':
        return (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-fi-muted">
              Tabbed when multiple, RelationGroup labelled groups, lazy
              managers mount on first activation (PANEL-012). Also embedded
              under the Edit/View templates above.
            </p>
            {relationManagers}
          </div>
        );
      case 'import-export':
        return (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-fi-muted">
                Header integration point (PANEL-013): import/export modals
                are the actions presets; completion lands via database
                notifications + download.
              </p>
              <ImportExportToolbar
                importer={{
                  id: 'record-importer',
                  columns: recordColumns.map((c) => ({
                    value: c.name,
                    label: String(c.label ?? c.name),
                  })),
                  onDownloadExample: () => notify('Example CSV downloaded'),
                }}
                exporter={{
                  id: 'record-exporter',
                  columns: recordColumns.map((c) => ({
                    value: c.name,
                    label: String(c.label ?? c.name),
                  })),
                  formats: ['csv', 'xlsx'],
                }}
                modelLabel="record"
                modelLabelPlural="records"
                onImport={() => startJob('import')}
                onExport={() => startJob('export')}
              />
            </div>
            <ImportExportJobs
              jobs={jobs}
              onRefresh={() => notify('Jobs refreshed')}
            />
          </div>
        );
      default:
        return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    template,
    records,
    comments,
    selected,
    listTab,
    clusterItem,
    formValues,
    wizard,
    panelChoice,
    sidebarCollapsed,
    authenticated,
    authTemplate,
    loginRequiresMfa,
    jobs,
    panelConfig,
  ]);

  return (
    <div className="min-h-screen bg-fi-body text-fi-text">
      <header className="border-b border-fi-border">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-start justify-between gap-4 px-4 py-6 md:px-6 lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" size="sm">
                Phase 4 · Panels (13/13)
              </Badge>
              <Link href="/gallery/tables" size="sm">
                /gallery/tables (29/29)
              </Link>
              <Link href="/gallery" size="sm">
                /gallery (Primitives 28/28)
              </Link>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Component Gallery — Panels (13/13)
            </h1>
            <p className="text-sm text-fi-muted">
              PANEL-001..013 composable page templates: panel shell/config,
              dashboard, record pages, manage pages, custom page, cluster,
              auth, relation managers, import/export. Widget/navigation
              surfaces are slots.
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
        <Tabs label="Panel templates">
          {TEMPLATES.map((entry) => (
            <TabsItem
              key={entry.id}
              active={template === entry.id}
              badge={entry.spec}
              onClick={() => setTemplate(entry.id)}
            >
              {entry.label}
            </TabsItem>
          ))}
        </Tabs>
        {templateContent}
      </main>
    </div>
  );
}

export function PanelsGalleryPage() {
  return (
    <NotificationProvider>
      <PanelsGalleryInner />
    </NotificationProvider>
  );
}
