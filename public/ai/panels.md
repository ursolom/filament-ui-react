# Panels components

30 components. Install the category with
`npx filament-ui-react add panels` or import from
`filament-ui-react/components/panels`.

- [Cluster](/ai/cluster.md) — First accessible cluster item (landing redirect target,).
- [CreateRecordPage](/ai/create-record-page.md) — Create Record Page panel surface from the Filament panel system (pages, shell and record screens).
- [CustomPage](/ai/custom-page.md) — SimpleLayout,): logo, heading, form card, footer links — centered narrow layout used by auth pages.
- [DashboardPage](/ai/dashboard-page.md) — Dashboard Page panel surface from the Filament panel system (pages, shell and record screens).
- [EditProfilePage](/ai/edit-profile-page.md) — EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).
- [EditRecordPage](/ai/edit-record-page.md) — Edit Record Page panel surface from the Filament panel system (pages, shell and record screens).
- [EmailVerificationPromptPage](/ai/email-verification-prompt-page.md) — EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).
- [ImportExportJobs](/ai/import-export-jobs.md) — Job status surface mirroring the database-notification completion flow : queued → processing → completed (download) / failed. Rendering it does not replace database notifications; it is the in-page integration point for hosts that list jobs.
- [ImportExportToolbar](/ai/import-export-toolbar.md) — Header integration point : import/export buttons for a page.
- [ListRecordsPage](/ai/list-records-page.md) — Header-action helper type re-export for list page authors.
- [LoginPage](/ai/login-page.md) — EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).
- [ManageRecordsPage](/ai/manage-records-page.md) — Manage Records Page panel surface from the Filament panel system (pages, shell and record screens).
- [ManageRelatedRecordsPage](/ai/manage-related-records-page.md) — (alternative to relation manager tab). The parent record is handed to header actions as `record`, the relationship names the page (heading fallback) and the table, and both are stamped as data attributes for host scoping/tests.
- [MfaChallengePage](/ai/mfa-challenge-page.md) — EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).
- [MfaSetupPage](/ai/mfa-setup-page.md) — EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).
- [PageFormErrors](/ai/page-form-errors.md) — Inline validation-error summary (: validation errors inline).
- [PageHeader](/ai/page-header.md) — Breadcrumbs + heading/subheading + header actions subheading) +.fi-header-actions-ctn.
- [PanelPage](/ai/panel-page.md) — .fi-page-header-main-ctn > [mobile sub-nav, header,.fi-page-main > (sub-nav start/top,.fi-page-content, sub-nav end)]. Header/footer widgets render inside.fi-page-content around the children, like the source render hooks.
- [PanelProvider](/ai/panel-provider.md) — Current panel config, or null outside a PanelProvider/PanelShell.
- [PanelShell](/ai/panel-shell.md) — Current panel config, or null outside a PanelProvider/PanelShell.
- [RecordFormPage](/ai/record-form-page.md) — Shared record-form frame for (CreateRecord) and footer widgets. The template owns the schema <Form> element; the `form` slot / children are field & schema fragments (Section, Grid, fields) — nesting a second <form> inside is invalid HTML.
- [RegisterPage](/ai/register-page.md) — EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).
- [RelationManager](/ai/relation-manager.md) — One relation manager: DataTable + modal CRUD / associate / detach actions composed from the actions presets. Extra actions in `table` are appended after the defaults; per-action authorization is expressed through can* flags and ActionDef.authorized.
- [RelationManagers](/ai/relation-managers.md) — Tabbed relation managers (: tabs when >1 manager; a single manager renders without a tab strip). Lazy managers show a placeholder until first activated .
- [RequestPasswordResetPage](/ai/request-password-reset-page.md) — EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).
- [ResetPasswordPage](/ai/reset-password-page.md) — EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).
- [SimpleLayout](/ai/simple-layout.md) — SimpleLayout,): logo, heading, form card, footer links — centered narrow layout used by auth pages.
- [SimplePage](/ai/simple-page.md) — SimplePage template = SimpleLayout with page heading props .
- [ViewRecordPage](/ai/view-record-page.md) — View Record Page panel surface from the Filament panel system (pages, shell and record screens).
- [WidgetGrid](/ai/panels-widget-grid.md) — Widget grid slot wrapper getColumns; columns config).
