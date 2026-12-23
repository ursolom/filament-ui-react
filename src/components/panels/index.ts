/**
 * Panels barrel — PANEL-001..013 (13/13 specs)
 *
 * Specs: 03-components/panels/*.md
 * - PANEL-001 panel.md — Panel (provider config surface):
 *   PanelConfig/definePanel/panelUrl/isPanelPath, PanelProvider,
 *   usePanel, PanelShell (sidebar/topbar slots)
 * - PANEL-002 dashboard-page.md — Dashboard Page: DashboardPage
 * - PANEL-003 list-records-page.md — ListRecords Page: ListRecordsPage
 * - PANEL-004 create-record-page.md — CreateRecord Page:
 *   CreateRecordPage
 * - PANEL-005 edit-record-page.md — EditRecord Page: EditRecordPage
 * - PANEL-006 view-record-page.md — ViewRecord Page: ViewRecordPage
 * - PANEL-007 manage-records-page.md — ManageRecords Page:
 *   ManageRecordsPage (table + modal CRUD)
 * - PANEL-008 manage-related-records-page.md — ManageRelatedRecords
 *   Page: ManageRelatedRecordsPage
 * - PANEL-009 custom-page.md — Custom Page: CustomPage, SimplePage,
 *   SimpleLayout
 * - PANEL-010 cluster.md — Cluster: Cluster, ClusterConfig,
 *   firstClusterItem, isClusterActive
 * - PANEL-011 auth-pages.md — Auth Pages: LoginPage, RegisterPage,
 *   RequestPasswordResetPage, ResetPasswordPage,
 *   EmailVerificationPromptPage, EditProfilePage, MfaChallengePage,
 *   MfaSetupPage
 * - PANEL-012 relation-manager.md — RelationManager UI:
 *   RelationManager, RelationManagers, RelationGroup
 * - PANEL-013 import-export-ui.md — Import / Export UI Surfaces:
 *   ImportExportToolbar, ImportExportJobs, panelImportAction,
 *   panelExportAction, panelExportBulkAction
 *
 * Shared frame: PanelPage/PageHeader/WidgetGrid (Page.tsx),
 * RecordFormPage (PANEL-004/005 form frame).
 * Widget/navigation surfaces are slots — nothing here imports
 * src/components/widgets or src/components/navigation.
 * No Demo screens/resources (Phase 6).
 */

export {
  PANELS_RENDER_HOOKS,
  definePanel,
  isPanelPath,
  panelUrl,
  type PageHeaderProps,
  type PageNavigationConfig,
  type PanelAuthConfig,
  type PanelConfig,
  type PanelDarkMode,
  type PanelDiscoveryConfig,
  type PanelMfaProvider,
  type PanelMfaProviderKind,
  type PanelPageProps,
  type PanelPlugin,
  type PanelRegistryEntry,
  type SubNavigationPosition,
} from './types';

export {
  PageFormErrors,
  PageHeader,
  PanelPage,
  WidgetGrid,
  useOptionalPanelNotifications,
  suppressUnsavedChangesAlert,
  useUnsavedChangesAlert,
} from './Page';

export {
  PanelProvider,
  PanelShell,
  usePanel,
  type PanelShellProps,
} from './Panel';

export { DashboardPage, type DashboardPageProps } from './DashboardPage';

export {
  ListRecordsPage,
  type ListHeaderAction,
  type ListRecordsPageProps,
  type ListRecordsTab,
} from './ListRecordsPage';

export {
  CreateRecordPage,
  type CreateRecordPageProps,
} from './CreateRecordPage';

export { EditRecordPage, type EditRecordPageProps } from './EditRecordPage';

export { ViewRecordPage, type ViewRecordPageProps } from './ViewRecordPage';

export {
  ManageRecordsPage,
  type ManageRecordsPageProps,
} from './ManageRecordsPage';

export {
  ManageRelatedRecordsPage,
  type ManageRelatedRecordsPageProps,
} from './ManageRelatedRecordsPage';

export {
  RecordFormPage,
  type RecordFormPageProps,
} from './RecordFormPage';

export { ErrorPage, type ErrorPageProps } from './ErrorPage';
export {
  CustomPage,
  SimpleLayout,
  SimplePage,
  SimpleThemeSwitcher,
  type CustomPageProps,
  type SimpleLayoutProps,
} from './CustomPage';

export {
  Cluster,
  firstClusterItem,
  isClusterActive,
  type ClusterConfig,
  type ClusterItem,
  type ClusterProps,
} from './Cluster';

export {
  EditProfilePage,
  EmailVerificationPromptPage,
  LoginPage,
  MfaChallengePage,
  MfaSetupPage,
  RegisterPage,
  RequestPasswordResetPage,
  ResetPasswordPage,
  type AuthFieldErrors,
  type EditProfilePageProps,
  type EditProfileValues,
  type EmailVerificationPromptPageProps,
  type LoginMfaChallengeResult,
  type LoginPageProps,
  type LoginValues,
  type MfaChallengePageProps,
  type MfaChallengeValues,
  type MfaSetupPageProps,
  type RegisterPageProps,
  type RegisterValues,
  type RequestPasswordResetPageProps,
  type ResetPasswordPageProps,
  type ResetPasswordValues,
} from './AuthPages';

export {
  RelationManager,
  RelationManagers,
  type RelationGroup,
  type RelationManagerEntry,
  type RelationManagerProps,
  type RelationManagerTab,
  type RelationManagersProps,
} from './RelationManager';

export {
  ImportExportJobs,
  ImportExportToolbar,
  panelExportAction,
  panelExportBulkAction,
  panelImportAction,
  type ExporterDefinition,
  type ImportExportJob,
  type ImportExportJobsProps,
  type ImportExportJobStatus,
  type ImportExportToolbarProps,
  type ImporterDefinition,
} from './ImportExportUi';
