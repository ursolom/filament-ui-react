'use client';

/** Live examples for panel surfaces, adapted from the former gallery. */
import { useState } from 'react';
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
  PageFormErrors,
  PageHeader,
  PanelPage,
  PanelProvider,
  PanelShell,
  RecordFormPage,
  RegisterPage,
  RelationManager,
  RelationManagers,
  RequestPasswordResetPage,
  ResetPasswordPage,
  SimpleLayout,
  SimplePage,
  ViewRecordPage,
  WidgetGrid,
  definePanel,
} from '../../components/panels';
import { Badge, Button, Section } from '../../components/primitives';
import { TextInput } from '../../components/forms';
import { Infolist, TextEntry } from '../../components/infolists';
import { NotificationProvider } from '../../components/notifications';
import { StatsOverviewWidget } from '../../components/widgets';
import { ex, type ExampleRegistry } from './types';

interface RecordItem { id: string; title: string; status: string; owner: string }
const RECORDS: RecordItem[] = [
  { id: '1', title: 'Alpha record', status: 'active', owner: 'Alex' },
  { id: '2', title: 'Beta record', status: 'draft', owner: 'Sam' },
  { id: '3', title: 'Gamma record', status: 'active', owner: 'Alex' },
];
const COLUMNS = [
  { name: 'title', label: 'Title', sortable: true, searchable: true },
  {
    name: 'status', label: 'Status', badge: true, sortable: true,
    color: (v: unknown) => (v === 'active' ? 'success' : 'warning'),
  },
  { name: 'owner', label: 'Owner', sortable: true },
];
const panelConfig = definePanel({
  id: 'admin', path: 'admin', isDefault: true, brandName: 'Admin',
  colors: { primary: 'Blue' }, font: 'Albert Sans',
  auth: { login: true, profile: true }, topbar: false,
  databaseNotifications: true, globalSearch: true, spa: true,
});
const wrap = { width: '100%' } as const;
const authWrap = {
  width: '100%', maxWidth: '28rem', border: '1px solid var(--role-border)',
  borderRadius: '0.875rem', overflow: 'hidden',
} as const;

function RecordFields() {
  const [title, setTitle] = useState('Alpha record');
  const [owner, setOwner] = useState('Alex');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <TextInput name="title" label="Title" value={title}
        onChange={(v) => setTitle(String(v ?? ''))} required />
      <TextInput name="owner" label="Owner" value={owner}
        onChange={(v) => setOwner(String(v ?? ''))} />
    </div>
  );
}
function Status({ text }: { text: string }) {
  return text ? <p style={{ marginTop: '1rem' }}><Badge color="success">{text}</Badge></p> : null;
}

export const PANELS_EXAMPLES: ExampleRegistry = {
  cluster: ex(
    () => {
      const [active, setActive] = useState('records');
      return (
        <div style={wrap}>
          <Cluster
            cluster={{
              id: 'content', label: 'Content cluster', navigationIcon: 'o-folder',
              path: '/admin/content',
              items: [
                { id: 'records', label: 'Records', icon: 'o-document-text', badge: RECORDS.length },
                { id: 'comments', label: 'Comments', icon: 'o-chat-bubble-left-right', badge: 3 },
                { id: 'settings', label: 'Settings', icon: 'o-cog-6-tooth' },
              ],
            }}
            activeItemId={active}
            onItemSelect={(item) => setActive(item.id)}
          >
            <Section heading={`Cluster item: ${active}`}>
              <p style={{ margin: 0 }}>Sub-navigation groups related resources under one sidebar item.</p>
            </Section>
          </Cluster>
        </div>
      );
    },
    `import { Cluster } from 'filament-ui-react/components/panels';\n\n<Cluster cluster={{ id: 'content', label: 'Content cluster',\n    path: '/admin/content', items: [\n      { id: 'records', label: 'Records', icon: 'o-document-text' },\n      { id: 'settings', label: 'Settings', icon: 'o-cog-6-tooth' },\n    ] }}\n  activeItemId={active} onItemSelect={item => setActive(item.id)}>\n  {content}\n</Cluster>`,
  ),
  'create-record-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <NotificationProvider>
          <div style={wrap}>
            <CreateRecordPage heading="Create record" form={<RecordFields />}
              onSubmit={({ createAnother }) =>
                setStatus(createAnother ? 'Created — form reset for another' : 'Record created')} />
            <Status text={status} />
          </div>
        </NotificationProvider>
      );
    },
    `import { CreateRecordPage } from 'filament-ui-react/components/panels';\n\n<CreateRecordPage heading="Create record" form={<RecordFields />}\n  onSubmit={({ createAnother }) => create(values, createAnother)} />`,
  ),
  'custom-page': ex(
    () => (
      <div style={wrap}>
        <CustomPage heading="Reports" subheading="Arbitrary panel page with a widgets slot."
          widgets={<Section heading="Widget slot"><span>Report widgets render here.</span></Section>}>
          <Section heading="Custom content">
            <p style={{ margin: 0 }}>Settings, reports, or any custom page content.</p>
          </Section>
        </CustomPage>
      </div>
    ),
    `import { CustomPage } from 'filament-ui-react/components/panels';\n\n<CustomPage heading="Reports" subheading="…" widgets={<ReportWidgets />}>\n  <Section heading="Custom content">…</Section>\n</CustomPage>`,
  ),
  'dashboard-page': ex(
    () => (
      <div style={wrap}>
        <DashboardPage heading="Dashboard"
          subheading="Widget slots in a columns-configured grid."
          columns={3}
          widgets={[
            <Section key="total" heading="Total records"><span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{RECORDS.length}</span></Section>,
            <Section key="active" heading="Active"><span style={{ fontSize: '1.5rem', fontWeight: 700 }}>2</span></Section>,
            <Section key="drafts" heading="Drafts"><span style={{ fontSize: '1.5rem', fontWeight: 700 }}>1</span></Section>,
          ]} />
      </div>
    ),
    `import { DashboardPage } from 'filament-ui-react/components/panels';\n\n<DashboardPage heading="Dashboard" columns={3} widgets={[\n  <StatsOverviewWidget key="stats" stats={stats} />,\n  <ChartWidget key="chart" type="line" data={data} />,\n]} />`,
  ),
  'edit-profile-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <div style={wrap}>
          <EditProfilePage heading="Edit profile"
            initialValues={{ name: 'Jane Cooper', email: 'jane@example.com' }}
            onSubmit={() => setStatus('Profile saved')} />
          <Status text={status} />
        </div>
      );
    },
    `import { EditProfilePage } from 'filament-ui-react/components/panels';\n\n<EditProfilePage heading="Edit profile"\n  initialValues={{ name: user.name, email: user.email }}\n  onSubmit={saveProfile} />`,
  ),
  'edit-record-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <NotificationProvider>
          <div style={wrap}>
            <EditRecordPage heading="Edit Alpha record" record={RECORDS[0]}
              form={<RecordFields />} onSubmit={() => setStatus('Changes saved')} />
            <Status text={status} />
          </div>
        </NotificationProvider>
      );
    },
    `import { EditRecordPage } from 'filament-ui-react/components/panels';\n\n<EditRecordPage heading={\`Edit \${record.title}\`} record={record}\n  form={<RecordFields />} onSubmit={save} />`,
  ),
  'email-verification-prompt-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <div style={authWrap}>
          <EmailVerificationPromptPage logo="App" email="jane@example.com"
            onResend={() => setStatus('Verification email resent')} />
          <Status text={status} />
        </div>
      );
    },
    `import { EmailVerificationPromptPage }\n  from 'filament-ui-react/components/panels';\n\n<EmailVerificationPromptPage logo="App" email={user.email}\n  onResend={resendVerification} />`,
  ),
  'import-export-jobs': ex(
    () => (
      <div style={wrap}>
        <ImportExportJobs jobs={[
          {
            id: 'job-1', kind: 'export', label: 'Export records', status: 'completed',
            downloadUrl: '#', createdAt: '2026-12-21 10:00',
          },
          {
            id: 'job-2', kind: 'import', label: 'Import records', status: 'processing',
            processedRows: 40, totalRows: 100, createdAt: '2026-12-21 10:05',
          },
        ]} />
      </div>
    ),
    `import { ImportExportJobs } from 'filament-ui-react/components/panels';\n\n<ImportExportJobs jobs={jobs} onRefresh={refreshJobs} />`,
  ),
  'import-export-toolbar': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <NotificationProvider>
          <div style={wrap}>
            <ImportExportToolbar
              importer={{
                id: 'record-importer',
                columns: COLUMNS.map((c) => ({ value: c.name, label: c.label })),
              }}
              exporter={{
                id: 'record-exporter',
                columns: COLUMNS.map((c) => ({ value: c.name, label: c.label })),
                formats: ['csv', 'xlsx'],
              }}
              modelLabel="record"
              modelLabelPlural="records"
              onImport={() => setStatus('Import started')}
              onExport={() => setStatus('Export started')}
            />
            <Status text={status} />
          </div>
        </NotificationProvider>
      );
    },
    `import { ImportExportToolbar } from 'filament-ui-react/components/panels';\n\n<ImportExportToolbar importer={importer} exporter={exporter}\n  modelLabel="record" modelLabelPlural="records"\n  onImport={startImport} onExport={startExport} />`,
  ),
  'list-records-page': ex(
    () => {
      const [tab, setTab] = useState('all');
      const filtered = tab === 'all' ? RECORDS : RECORDS.filter((r) => r.status === tab);
      return (
        <NotificationProvider>
          <div style={wrap}>
            <ListRecordsPage
              heading="Records"
              tabs={[
                { id: 'all', label: 'All', badge: RECORDS.length },
                { id: 'active', label: 'Active' },
                { id: 'draft', label: 'Draft' },
              ]}
              activeTabId={tab}
              onTabChange={setTab}
              table={{ records: filtered, columns: COLUMNS, searchable: true }}
            />
          </div>
        </NotificationProvider>
      );
    },
    `import { ListRecordsPage } from 'filament-ui-react/components/panels';\n\n<ListRecordsPage heading="Records" tabs={tabs}\n  activeTabId={tab} onTabChange={setTab}\n  table={{ records, columns, searchable: true }} />`,
  ),
  'login-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <div style={authWrap}>
          <LoginPage logo="App" registerUrl="#register" passwordResetUrl="#reset"
            onSubmit={() => setStatus('Signed in (demo)')} />
          <Status text={status} />
        </div>
      );
    },
    `import { LoginPage } from 'filament-ui-react/components/panels';\n\n<LoginPage logo="App" registerUrl="/app/register"\n  passwordResetUrl="/app/password-reset" onSubmit={signIn} />`,
  ),
  'manage-records-page': ex(
    () => (
      <NotificationProvider>
        <div style={wrap}>
          <ManageRecordsPage
            heading="Manage records"
            subheading="Single-page CRUD in modals."
            table={{ records: RECORDS, columns: COLUMNS, searchable: true }}
            modelLabel="record"
            modelLabelPlural="records"
          />
        </div>
      </NotificationProvider>
    ),
    `import { ManageRecordsPage } from 'filament-ui-react/components/panels';\n\n<ManageRecordsPage heading="Manage records"\n  table={{ records, columns, searchable: true }}\n  modelLabel="record" modelLabelPlural="records"\n  form={recordForm} onCreate={create} onEdit={edit} onDelete={destroy} />`,
  ),
  'manage-related-records-page': ex(
    () => (
      <NotificationProvider>
        <div style={wrap}>
          <ManageRelatedRecordsPage
            parent={RECORDS[0]}
            relationship="comments"
            table={{
              records: [
                { id: 'c1', title: 'Looks good to me', status: 'active', owner: 'Alex' },
                { id: 'c2', title: 'Please double-check totals', status: 'draft', owner: 'Sam' },
              ],
              columns: COLUMNS,
            }}
          />
        </div>
      </NotificationProvider>
    ),
    `import { ManageRelatedRecordsPage } from 'filament-ui-react/components/panels';\n\n<ManageRelatedRecordsPage parent={record} relationship="comments"\n  table={{ records: comments, columns }} />`,
  ),
  'mfa-challenge-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <div style={authWrap}>
          <MfaChallengePage logo="App" providers={[{ kind: 'app' }, { kind: 'email' }]}
            onSubmit={() => setStatus('MFA verified')} />
          <Status text={status} />
        </div>
      );
    },
    `import { MfaChallengePage } from 'filament-ui-react/components/panels';\n\n<MfaChallengePage logo="App"\n  providers={[{ kind: 'app' }, { kind: 'email' }]}\n  onSubmit={verifyCode} />`,
  ),
  'mfa-setup-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <div style={authWrap}>
          <MfaSetupPage logo="App" provider={{ kind: 'app' }}
            secret="JBSWY3DPEHPK3PXP"
            recoveryCodes={['a1b2-c3d4', 'e5f6-g7h8']}
            onSubmit={() => setStatus('MFA enabled')} />
          <Status text={status} />
        </div>
      );
    },
    `import { MfaSetupPage } from 'filament-ui-react/components/panels';\n\n<MfaSetupPage logo="App" provider={{ kind: 'app' }}\n  secret={secret} recoveryCodes={codes} onSubmit={enableMfa} />`,
  ),
  'page-form-errors': ex(
    () => (
      <div style={{ width: '100%', maxWidth: '36rem' }}>
        <PageFormErrors errors={[
          'The title field is required.',
          'The owner must be a valid user.',
        ]} />
      </div>
    ),
    `import { PageFormErrors } from 'filament-ui-react/components/panels';\n\n<PageFormErrors errors={errors} />`,
  ),
  'page-header': ex(
    () => (
      <div style={wrap}>
        <PageHeader heading="Orders" subheading="Manage customer orders and fulfilment."
          breadcrumbs={[
            { label: 'Shop', href: '#shop' },
            { label: 'Orders' },
          ]}
          actions={<Button icon="o-plus">New order</Button>} />
      </div>
    ),
    `import { PageHeader } from 'filament-ui-react/components/panels';\n\n<PageHeader heading="Orders" subheading="…"\n  breadcrumbs={[{ label: 'Shop', href: '/admin/shop' }, { label: 'Orders' }]}\n  actions={<Button icon="o-plus">New order</Button>} />`,
  ),
  'panel-page': ex(
    () => (
      <div style={wrap}>
        <PanelPage heading="Settings" subheading="Workspace-wide configuration."
          breadcrumbs={[{ label: 'Admin', href: '#admin' }, { label: 'Settings' }]}>
          <Section heading="General">
            <p style={{ margin: 0 }}>Panel page frame: header, breadcrumbs, widgets and content slots.</p>
          </Section>
        </PanelPage>
      </div>
    ),
    `import { PanelPage } from 'filament-ui-react/components/panels';\n\n<PanelPage heading="Settings" subheading="…" breadcrumbs={crumbs}>\n  <Section heading="General">…</Section>\n</PanelPage>`,
  ),
  'panel-provider': ex(
    () => (
      <PanelProvider config={panelConfig}>
        <div style={wrap}>
          <Section heading={`Panel: ${panelConfig.brandName}`}>
            <p style={{ margin: 0 }}>
              PanelProvider publishes the panel config (path{' '}
              <code>/{panelConfig.path}</code>, topbar{' '}
              {String(panelConfig.topbar)}, SPA {String(panelConfig.spa)}) to
              every page below it via context.
            </p>
          </Section>
        </div>
      </PanelProvider>
    ),
    `import { PanelProvider, definePanel } from 'filament-ui-react/components/panels';\n\nconst admin = definePanel({\n  id: 'admin', path: 'admin', isDefault: true, brandName: 'Admin',\n  auth: { login: true, profile: true }, topbar: false,\n  databaseNotifications: true, globalSearch: true, spa: true,\n});\n\n<PanelProvider config={admin}>{children}</PanelProvider>`,
  ),
  'panel-shell': ex(
    () => (
      <div style={{ ...wrap, border: '1px solid var(--role-border)', borderRadius: '0.875rem', overflow: 'hidden' }}>
        <PanelShell
          config={panelConfig}
          authenticated
          sidebar={
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <strong>Admin</strong>
              <span>Dashboard</span>
              <span>Orders</span>
              <span>Customers</span>
            </div>
          }
        >
          <Section heading="Dashboard">
            <p style={{ margin: 0 }}>Sidebar and topbar are slots; the shell owns layout, auth and tenant gates.</p>
          </Section>
        </PanelShell>
      </div>
    ),
    `import { PanelShell, definePanel } from 'filament-ui-react/components/panels';\n\n<PanelShell config={admin} authenticated\n  sidebar={<Sidebar items={items} … />}\n  topbar={<Topbar … />}>\n  {children}\n</PanelShell>`,
  ),
  'record-form-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <NotificationProvider>
          <div style={wrap}>
            <RecordFormPage heading="Record form" form={<RecordFields />}
              submitLabel="Save record"
              onSubmit={() => setStatus('Saved')} />
            <Status text={status} />
          </div>
        </NotificationProvider>
      );
    },
    `import { RecordFormPage } from 'filament-ui-react/components/panels';\n\n<RecordFormPage heading="Record form" form={<RecordFields />}\n  submitLabel="Save record" onSubmit={save} />`,
  ),
  'register-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <div style={authWrap}>
          <RegisterPage logo="App" loginUrl="#login"
            onSubmit={() => setStatus('Account created (demo)')} />
          <Status text={status} />
        </div>
      );
    },
    `import { RegisterPage } from 'filament-ui-react/components/panels';\n\n<RegisterPage logo="App" loginUrl="/app/login" onSubmit={register} />`,
  ),
  'relation-manager': ex(
    () => (
      <NotificationProvider>
        <div style={wrap}>
          <RelationManager
            relationship="comments"
            title="Comments"
            modelLabel="comment"
            modelLabelPlural="comments"
            table={{
              records: [
                { id: 'c1', title: 'Looks good to me', status: 'active', owner: 'Alex' },
                { id: 'c2', title: 'Please double-check totals', status: 'draft', owner: 'Sam' },
              ],
              columns: COLUMNS,
              searchable: true,
            }}
          />
        </div>
      </NotificationProvider>
    ),
    `import { RelationManager } from 'filament-ui-react/components/panels';\n\n<RelationManager relationship="comments" title="Comments"\n  modelLabel="comment" modelLabelPlural="comments"\n  table={{ records: comments, columns, searchable: true }}\n  form={commentForm} onCreate={create} onEdit={edit} onDelete={destroy} />`,
  ),
  'relation-managers': ex(
    () => (
      <NotificationProvider>
        <div style={wrap}>
          <RelationManagers managers={[
            {
              id: 'comments', title: 'Comments', icon: 'o-chat-bubble-left-right', badge: 2,
              content: (
                <Section heading="Comments">
                  <p style={{ margin: 0 }}>2 comments on this record.</p>
                </Section>
              ),
            },
            {
              id: 'attachments', title: 'Attachments', icon: 'o-paper-clip', badge: 1,
              content: (
                <Section heading="Attachments">
                  <p style={{ margin: 0 }}>1 file attached.</p>
                </Section>
              ),
            },
          ]} />
        </div>
      </NotificationProvider>
    ),
    `import { RelationManagers } from 'filament-ui-react/components/panels';\n\n<RelationManagers managers={[\n  { id: 'comments', title: 'Comments', badge: comments.length,\n    content: <CommentsManager /> },\n  { id: 'attachments', title: 'Attachments',\n    content: <AttachmentsManager /> },\n]} />`,
  ),
  'request-password-reset-page': ex(
    () => {
      const [sent, setSent] = useState(false);
      return (
        <div style={authWrap}>
          <RequestPasswordResetPage logo="App" loginUrl="#login" sent={sent}
            onSubmit={() => setSent(true)} />
        </div>
      );
    },
    `import { RequestPasswordResetPage } from 'filament-ui-react/components/panels';\n\n<RequestPasswordResetPage logo="App" loginUrl="/app/login"\n  sent={sent} onSubmit={requestReset} />`,
  ),
  'reset-password-page': ex(
    () => {
      const [status, setStatus] = useState('');
      return (
        <div style={authWrap}>
          <ResetPasswordPage logo="App" loginUrl="#login"
            initialEmail="jane@example.com"
            onSubmit={() => setStatus('Password reset (demo)')} />
          <Status text={status} />
        </div>
      );
    },
    `import { ResetPasswordPage } from 'filament-ui-react/components/panels';\n\n<ResetPasswordPage logo="App" loginUrl="/app/login"\n  initialEmail={email} onSubmit={resetPassword} />`,
  ),
  'simple-layout': ex(
    () => (
      <div style={authWrap}>
        <SimpleLayout logo="App" heading="Welcome back"
          subheading="Sign in to continue to your workspace."
          footer={<span>New here? Create an account.</span>}>
          <Button>Continue</Button>
        </SimpleLayout>
      </div>
    ),
    `import { SimpleLayout } from 'filament-ui-react/components/panels';\n\n<SimpleLayout logo="App" heading="Welcome back" subheading="…">\n  {form}\n</SimpleLayout>`,
  ),
  'simple-page': ex(
    () => (
      <div style={authWrap}>
        <SimplePage logo="App" heading="Check your inbox"
          subheading="We sent a sign-in link to jane@example.com.">
          <Button color="gray" outlined>Resend link</Button>
        </SimplePage>
      </div>
    ),
    `import { SimplePage } from 'filament-ui-react/components/panels';\n\n<SimplePage logo="App" heading="Check your inbox" subheading="…">\n  <Button color="gray" outlined>Resend link</Button>\n</SimplePage>`,
  ),
  'view-record-page': ex(
    () => (
      <div style={wrap}>
        <ViewRecordPage heading="Alpha record" record={RECORDS[0]}
          infolist={
            <Section heading="Record details">
              <Infolist columns={{ default: 1, md: 2 }}>
                <TextEntry name="title" label="Title" value="Alpha record" />
                <TextEntry name="status" label="Status" value="Active" badge color="success" />
                <TextEntry name="owner" label="Owner" value="Alex" />
              </Infolist>
            </Section>
          } />
      </div>
    ),
    `import { ViewRecordPage } from 'filament-ui-react/components/panels';\n\n<ViewRecordPage heading={record.title} record={record}\n  infolist={<RecordInfolist record={record} />} />`,
  ),
  'panels-widget-grid': ex(
    () => (
      <div style={wrap}>
        <WidgetGrid columns={2}>
          <StatsOverviewWidget stats={[
            { label: 'Revenue', value: '$48,210', color: 'success', chart: [12, 19, 15, 25, 22, 30, 28] },
            { label: 'Orders', value: '1,284', color: 'info' },
          ]} />
          <Section heading="Notes">
            <p style={{ margin: 0 }}>The panels WidgetGrid lays out dashboard widgets by column span.</p>
          </Section>
        </WidgetGrid>
      </div>
    ),
    `import { WidgetGrid } from 'filament-ui-react/components/panels';\n\n<WidgetGrid columns={2}>\n  <StatsOverviewWidget stats={stats} />\n  <ChartWidget type="line" data={data} />\n</WidgetGrid>`,
  ),
};
