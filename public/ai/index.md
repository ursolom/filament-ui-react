# filament-ui-react — component index

> Filament 5.x UI system recreated in React 19 + TypeScript: 187
> components (primitives, forms, schemas, infolists, actions,
> tables, widgets, navigation, notifications, panels), design
> tokens, backend adapters and hooks. Controlled components,
> RTL-safe, light/dark, Classic (pixel parity) and Smooth (motion)
> modes. Works with ANY backend through adapter props.

## Install (pick one)

Package (tree-shakeable subpaths — single component, category, or all):

```bash
npm install filament-ui-react   # or bun/pnpm/yarn add
```

```tsx
import { Button } from 'filament-ui-react/components/primitives/button';
import { TextInput, Select, FileUpload } from 'filament-ui-react/components/forms';
import { DataTable } from 'filament-ui-react/components/tables';
import { useForm, useTableQuery, useUpload, useResource } from 'filament-ui-react/hooks';
```

CLI (shadcn-style, copies only needed source into your project):

```bash
npx filament-ui-react init
npx filament-ui-react add button
npx filament-ui-react add text-input file-upload
npx filament-ui-react add forms
npx filament-ui-react add hooks
```

Styles (Tailwind CSS v4 first, then tokens + category sheets;
@source lets Tailwind see utilities used inside the package):

```css
@import "tailwindcss";
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives/primitives.css";
@import "filament-ui-react/components/forms/forms.css";
@source "../node_modules/filament-ui-react/dist";
```

## Backend adapters (any backend)

Every data-driven component accepts an endpoint object OR a
handler function. Headers may be an object or an async factory
(fresh auth tokens). Non-2xx throws AdapterHttpError; validation
bodies (Laravel/Rails/DRF/FastAPI shapes) map onto fields.

- FileUpload: upload={{ url, fieldName, headers, data, mapResponse,
  deleteUrl }} or upload={async ({file, onProgress, signal}) => ({path, url})};
  onDelete, onUploadError. Value items carry id/name/size/type/url/path.
  Resumable streaming: resumable + upload={{ url }} derives chunked
  init/chunk/status/complete/abort endpoints (chunkSize default
  5 MiB, pause/resume/cancel/retry controls, persisted upload key in
  localStorage, resume after reload by re-selecting the file);
  explicit initUrl/chunkUrl/statusUrl/completeUrl/abortUrl, tus 1.0
  ({ protocol: 'tus', endpoint }) and custom adapters also work.
  onResumableProgress / onResumableStatusChange report progress.
- DataTable: dataSource={createTableDataSource({ url })} or
  dataSource={async (query) => ({ records, total })}; query has
  search/columnSearch/filters/sortColumn/sortDirection/page/perPage/group/signal.
  Client mode: records + columns. serverSide + totalRecords for host pages.
- Form: endpoint={{ url, method, headers, mapData, mapErrors }} or
  submit={async ({data}) => …}; schema state is the payload.
- Select/MultiSelect: optionsEndpoint={{ url, queryParam, params,
  mapOption }} or loadOptions={async (query) => [{value, label}]};
  static options arrays also work.
- ActionDef: request={{ url: '/api/products/{id}', method, noBody,
  mapData }} or request={handler}; runs before onRun; bulk sends {ids}.

## Hooks (filament-ui-react/hooks)

- useResource<T>(url | endpoint | fetcher, {enabled, initialData})
  -> { data, loading, error, refetch, setData }
- useTableQuery<Row>(endpoint | dataSource) -> { records, total,
  loading, error, query, setQuery, refetch, tableProps } —
  spread tableProps into <DataTable />.
- useForm({ initialValues, endpoint|submit, mapData, validate,
  onSuccess }) -> { values, setValue, errors, submitting, dirty,
  handleSubmit, reset, schemaProps, formProps }
- useUpload({ upload, resumable, onDelete, multiple }) -> { files, paths,
  uploading, error, uploadProps, uploadFile, remove, clear }
- useAsyncOptions(url | endpoint | loader) -> { options, loading,
  error, search, setSearch, loadOptions, refetch }

## Icons

Heroicons by name: <Icon name="o-check" /> (outline), bare names
are solid. Components bundle only their own hard-coded glyphs;
names you pass in must be registered: registerIcons({ outline:
{ RocketLaunchIcon } }) from 'filament-ui-react/components/primitives',
or opt into every library glyph with import 'filament-ui-react/icons'.



## Components by category

### Primitives — /ai/primitives.md

- [Actions](/ai/primitives-actions.md)
- [Avatar](/ai/avatar.md)
- [Badge](/ai/badge.md)
- [Breadcrumbs](/ai/breadcrumbs.md)
- [Button](/ai/button.md)
- [ButtonGroup](/ai/button-group.md)
- [Callout](/ai/primitives-callout.md)
- [Card](/ai/card.md)
- [Dropdown](/ai/dropdown.md)
- [DropdownHeader](/ai/dropdown-header.md)
- [DropdownList](/ai/dropdown-list.md)
- [DropdownListItem](/ai/dropdown-list-item.md)
- [EmptyState](/ai/primitives-empty-state.md)
- [Fieldset](/ai/primitives-fieldset.md)
- [FloatingPortal](/ai/floating-portal.md)
- [Icon](/ai/primitives-icon.md)
- [IconButton](/ai/icon-button.md)
- [Input](/ai/input.md)
- [InputCheckbox](/ai/input-checkbox.md)
- [InputOneTimeCode](/ai/input-one-time-code.md)
- [InputRadio](/ai/input-radio.md)
- [InputSelect](/ai/input-select.md)
- [InputWrapper](/ai/input-wrapper.md)
- [Link](/ai/link.md)
- [LoadingIndicator](/ai/loading-indicator.md)
- [LoadingPlaceholder](/ai/loading-placeholder.md)
- [LoadingSection](/ai/loading-section.md)
- [Modal](/ai/modal.md)
- [ModalDescription](/ai/modal-description.md)
- [ModalHeading](/ai/modal-heading.md)
- [Pagination](/ai/pagination.md)
- [PaginationItem](/ai/pagination-item.md)
- [Section](/ai/primitives-section.md)
- [SectionDescription](/ai/section-description.md)
- [SectionHeading](/ai/section-heading.md)
- [Tabs](/ai/primitives-tabs.md)
- [TabsItem](/ai/tabs-item.md)
- [Toggle](/ai/primitives-toggle.md)

### Forms — /ai/forms.md

- [Builder](/ai/builder.md)
- [Checkbox](/ai/checkbox.md)
- [CheckboxList](/ai/checkbox-list.md)
- [CodeEditor](/ai/code-editor.md)
- [ColorPicker](/ai/color-picker.md)
- [DatePicker](/ai/date-picker.md)
- [DateTimePicker](/ai/date-time-picker.md)
- [FieldWrapper](/ai/field-wrapper.md)
- [FileUpload](/ai/file-upload.md)
- [Hidden](/ai/hidden.md)
- [JsField](/ai/js-field.md)
- [KeyValue](/ai/key-value.md)
- [MarkdownEditor](/ai/markdown-editor.md)
- [ModalTableSelect](/ai/modal-table-select.md)
- [MorphToSelect](/ai/morph-to-select.md)
- [MultiSelect](/ai/multi-select.md)
- [OneTimeCodeInput](/ai/one-time-code-input.md)
- [Placeholder](/ai/placeholder.md)
- [Radio](/ai/radio.md)
- [RelationshipRepeater](/ai/relationship-repeater.md)
- [Repeater](/ai/repeater.md)
- [RichEditor](/ai/rich-editor.md)
- [Select](/ai/select.md)
- [Slider](/ai/slider.md)
- [SmoothCaret](/ai/smooth-caret.md)
- [TableSelect](/ai/table-select.md)
- [TagsInput](/ai/tags-input.md)
- [TextInput](/ai/text-input.md)
- [Textarea](/ai/textarea.md)
- [TimePicker](/ai/time-picker.md)
- [Toggle](/ai/forms-toggle.md)
- [ToggleButtons](/ai/toggle-buttons.md)
- [ViewField](/ai/view-field.md)

### Schemas — /ai/schemas.md

- [Actions](/ai/schemas-actions.md)
- [Callout](/ai/schemas-callout.md)
- [EmbeddedSchema](/ai/embedded-schema.md)
- [EmbeddedTable](/ai/embedded-table.md)
- [EmptyState](/ai/schemas-empty-state.md)
- [Fieldset](/ai/schemas-fieldset.md)
- [Flex](/ai/flex.md)
- [FlexItem](/ai/flex-item.md)
- [Form](/ai/form.md)
- [FusedGroup](/ai/fused-group.md)
- [Grid](/ai/grid.md)
- [Group](/ai/group.md)
- [Html](/ai/html.md)
- [Icon](/ai/schemas-icon.md)
- [Image](/ai/image.md)
- [JsComponent](/ai/js-component.md)
- [MaybeSchemaCol](/ai/maybe-schema-col.md)
- [RenderHook](/ai/render-hook.md)
- [RenderHookRegistryProvider](/ai/render-hook-registry-provider.md)
- [Schema](/ai/schema.md)
- [SchemaCol](/ai/schema-col.md)
- [SchemaContext](/ai/schema-context.md)
- [SchemaRegistryProvider](/ai/schema-registry-provider.md)
- [Section](/ai/schemas-section.md)
- [TableRegistryProvider](/ai/table-registry-provider.md)
- [Tabs](/ai/schemas-tabs.md)
- [Text](/ai/text.md)
- [UnorderedList](/ai/unordered-list.md)
- [View](/ai/view.md)
- [ViewRegistryProvider](/ai/view-registry-provider.md)
- [Wizard](/ai/wizard.md)

### Infolists — /ai/infolists.md

- [CodeEntry](/ai/code-entry.md)
- [ColorEntry](/ai/color-entry.md)
- [EntryPlaceholder](/ai/entry-placeholder.md)
- [EntryShell](/ai/entry-shell.md)
- [IconEntry](/ai/icon-entry.md)
- [ImageEntry](/ai/image-entry.md)
- [Infolist](/ai/infolist.md)
- [KeyValueEntry](/ai/key-value-entry.md)
- [RepeatableEntry](/ai/repeatable-entry.md)
- [TextEntry](/ai/text-entry.md)
- [ViewEntry](/ai/view-entry.md)

### Actions — /ai/actions.md

- [Action](/ai/action.md)
- [ActionGroup](/ai/action-group.md)
- [ActionRenderer](/ai/action-renderer.md)
- [BulkAction](/ai/bulk-action.md)
- [BulkActionGroup](/ai/bulk-action-group.md)
- [SelectAction](/ai/select-action.md)

### Tables — /ai/tables.md

- [DataTable](/ai/data-table.md)
- [FilterForm](/ai/filter-form.md)

### Widgets — /ai/widgets.md

- [AccountWidget](/ai/account-widget.md)
- [AnimatedStatValue](/ai/animated-stat-value.md)
- [BarChartWidget](/ai/bar-chart-widget.md)
- [BubbleChartWidget](/ai/bubble-chart-widget.md)
- [ChartSvg](/ai/chart-svg.md)
- [ChartWidget](/ai/chart-widget.md)
- [DoughnutChartWidget](/ai/doughnut-chart-widget.md)
- [FilamentInfoWidget](/ai/filament-info-widget.md)
- [LineChartWidget](/ai/line-chart-widget.md)
- [PieChartWidget](/ai/pie-chart-widget.md)
- [PolarAreaChartWidget](/ai/polar-area-chart-widget.md)
- [RadarChartWidget](/ai/radar-chart-widget.md)
- [ScatterChartWidget](/ai/scatter-chart-widget.md)
- [Stat](/ai/stat.md)
- [StatsOverviewWidget](/ai/stats-overview-widget.md)
- [TableWidget](/ai/table-widget.md)
- [Widget](/ai/widget.md)
- [WidgetGrid](/ai/widgets-widget-grid.md)

### Navigation — /ai/navigation.md

- [BreadcrumbsUsage](/ai/breadcrumbs-usage.md)
- [GlobalSearch](/ai/global-search.md)
- [MenuItemList](/ai/menu-item-list.md)
- [PanelBreadcrumbs](/ai/panel-breadcrumbs.md)
- [Sidebar](/ai/sidebar.md)
- [SidebarNavigationGroup](/ai/sidebar-navigation-group.md)
- [SidebarNavigationItem](/ai/sidebar-navigation-item.md)
- [SubNavigation](/ai/sub-navigation.md)
- [TenantMenu](/ai/tenant-menu.md)
- [Topbar](/ai/topbar.md)
- [TopbarItem](/ai/topbar-item.md)
- [UserMenu](/ai/user-menu.md)

### Notifications — /ai/notifications.md

- [DatabaseNotificationItem](/ai/database-notification-item.md)
- [DatabaseNotificationsBell](/ai/database-notifications-bell.md)
- [DatabaseNotificationsModal](/ai/database-notifications-modal.md)
- [Notification](/ai/notification.md)
- [NotificationProvider](/ai/notification-provider.md)
- [ToastViewport](/ai/toast-viewport.md)

### Panels — /ai/panels.md

- [Cluster](/ai/cluster.md)
- [CreateRecordPage](/ai/create-record-page.md)
- [CustomPage](/ai/custom-page.md)
- [DashboardPage](/ai/dashboard-page.md)
- [EditProfilePage](/ai/edit-profile-page.md)
- [EditRecordPage](/ai/edit-record-page.md)
- [EmailVerificationPromptPage](/ai/email-verification-prompt-page.md)
- [ImportExportJobs](/ai/import-export-jobs.md)
- [ImportExportToolbar](/ai/import-export-toolbar.md)
- [ListRecordsPage](/ai/list-records-page.md)
- [LoginPage](/ai/login-page.md)
- [ManageRecordsPage](/ai/manage-records-page.md)
- [ManageRelatedRecordsPage](/ai/manage-related-records-page.md)
- [MfaChallengePage](/ai/mfa-challenge-page.md)
- [MfaSetupPage](/ai/mfa-setup-page.md)
- [PageFormErrors](/ai/page-form-errors.md)
- [PageHeader](/ai/page-header.md)
- [PanelPage](/ai/panel-page.md)
- [PanelProvider](/ai/panel-provider.md)
- [PanelShell](/ai/panel-shell.md)
- [RecordFormPage](/ai/record-form-page.md)
- [RegisterPage](/ai/register-page.md)
- [RelationManager](/ai/relation-manager.md)
- [RelationManagers](/ai/relation-managers.md)
- [RequestPasswordResetPage](/ai/request-password-reset-page.md)
- [ResetPasswordPage](/ai/reset-password-page.md)
- [SimpleLayout](/ai/simple-layout.md)
- [SimplePage](/ai/simple-page.md)
- [ViewRecordPage](/ai/view-record-page.md)
- [WidgetGrid](/ai/panels-widget-grid.md)
