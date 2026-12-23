# Per-component visual matrix

Generated 2026-12-23T14:22:16.283Z · viewport 1440x900 · light (production tokens) · Playwright + axe-core (wcag2a/aa, wcag21a/aa).
Fixtures: curated docs examples (187) + minimal MaybeSchemaCol/SchemaContext fixtures = 189.
Pixel-diff is a regression diff vs the previous run (no per-component PHP reference exists in this repo);
page-level ours-vs-official diff: `pixel-diff-report.md`.
Remaining color-contrast nodes are upstream palette parity surfaces
(gray-400 placeholder, gray-500 notification body, primary-600 active
topbar label) — see docs/todo-verify-resolution.md.

- Components: 189
- Fixture errors: 0
- Axe violation nodes: 5 {"color-contrast":5}
- Computed-style/geometry assertion failures: 0

| Component | Category | BBox | Font | Axe nodes (rules) | Screenshot |
|---|---|---|---|---|---|
| action | actions | 1100x124 | 16px | 0 | components/action.png |
| action-group | actions | 1100x112 | 16px | 0 | components/action-group.png |
| action-renderer | actions | 1100x124 | 16px | 0 | components/action-renderer.png |
| bulk-action | actions | 1100x124 | 16px | 0 | components/bulk-action.png |
| bulk-action-group | actions | 1100x112 | 16px | 0 | components/bulk-action-group.png |
| select-action | actions | 1100x148 | 16px | 0 | components/select-action.png |
| builder | forms | 1100x562 | 16px | 0 | components/builder.png |
| checkbox | forms | 1100x148 | 16px | 0 | components/checkbox.png |
| checkbox-list | forms | 1100x184 | 16px | 0 | components/checkbox-list.png |
| code-editor | forms | 1100x112 | 14px | 0 | components/code-editor.png |
| color-picker | forms | 1100x156 | 16px | 0 | components/color-picker.png |
| date-picker | forms | 1100x156 | 16px | 0 | components/date-picker.png |
| date-time-picker | forms | 1100x156 | 16px | 0 | components/date-time-picker.png |
| field-wrapper | forms | 1100x184 | 16px | 0 | components/field-wrapper.png |
| file-upload | forms | 1100x112 | 14px | 0 | components/file-upload.png |
| hidden | forms | 1100x138 | 16px | 0 | components/hidden.png |
| js-field | forms | 1100x180 | 16px | 0 | components/js-field.png |
| key-value | forms | 1100x316 | 16px | 0 | components/key-value.png |
| livewire-field | forms | 1100x216 | 16px | 0 | components/livewire-field.png |
| markdown-editor | forms | 1100x112 | 14px | 0 | components/markdown-editor.png |
| modal-table-select | forms | 1100x152 | 16px | 0 | components/modal-table-select.png |
| morph-to-select | forms | 1100x272 | 16px | 0 | components/morph-to-select.png |
| multi-select | forms | 1100x156 | 16px | 0 | components/multi-select.png |
| one-time-code-input | forms | 1100x192 | 16px | 0 | components/one-time-code-input.png |
| placeholder | forms | 1100x144 | 16px | 0 | components/placeholder.png |
| radio | forms | 1100x224 | 16px | 0 | components/radio.png |
| relationship-repeater | forms | 1100x317 | 16px | 0 | components/relationship-repeater.png |
| repeater | forms | 1100x482 | 16px | 0 | components/repeater.png |
| rich-editor | forms | 1100x112 | 14px | 0 | components/rich-editor.png |
| select | forms | 1100x156 | 16px | 0 | components/select.png |
| slider | forms | 1100x112 | 14px | 0 | components/slider.png |
| smooth-caret | forms | 1100x184 | 16px | 0 | components/smooth-caret.png |
| table-select | forms | 1100x242 | 16px | 0 | components/table-select.png |
| tags-input | forms | 1100x193 | 16px | 0 | components/tags-input.png |
| text-input | forms | 1100x156 | 16px | 0 | components/text-input.png |
| textarea | forms | 1100x228 | 16px | 0 | components/textarea.png |
| time-picker | forms | 1100x156 | 16px | 0 | components/time-picker.png |
| forms-toggle | forms | 1100x148 | 16px | 0 | components/forms-toggle.png |
| toggle-buttons | forms | 1100x156 | 16px | 0 | components/toggle-buttons.png |
| view-field | forms | 1100x172 | 16px | 0 | components/view-field.png |
| code-entry | infolists | 1100x288 | 16px | 0 | components/code-entry.png |
| color-entry | infolists | 1100x144 | 16px | 0 | components/color-entry.png |
| entry-placeholder | infolists | 1100x140 | 16px | 1 (color-contrast) | components/entry-placeholder.png |
| entry-shell | infolists | 1100x168 | 16px | 0 | components/entry-shell.png |
| icon-entry | infolists | 1100x304 | 16px | 0 | components/icon-entry.png |
| image-entry | infolists | 1100x184 | 16px | 0 | components/image-entry.png |
| infolist | infolists | 1100x216 | 16px | 1 (color-contrast) | components/infolist.png |
| key-value-entry | infolists | 1100x267 | 16px | 0 | components/key-value-entry.png |
| repeatable-entry | infolists | 1100x344 | 16px | 0 | components/repeatable-entry.png |
| text-entry | infolists | 1100x288 | 16px | 0 | components/text-entry.png |
| view-entry | infolists | 1100x156 | 16px | 0 | components/view-entry.png |
| breadcrumbs-usage | navigation | 1100x108 | 16px | 0 | components/breadcrumbs-usage.png |
| global-search | navigation | 1100x174 | 16px | 0 | components/global-search.png |
| menu-item-list | navigation | 1100x220 | 16px | 0 | components/menu-item-list.png |
| panel-breadcrumbs | navigation | 1100x108 | 16px | 0 | components/panel-breadcrumbs.png |
| sidebar | navigation | 1100x603 | 14px | 0 | components/sidebar.png |
| sidebar-navigation-group | navigation | 1100x279 | 16px | 0 | components/sidebar-navigation-group.png |
| sidebar-navigation-item | navigation | 1100x209 | 14px | 0 | components/sidebar-navigation-item.png |
| sub-navigation | navigation | 1100x249 | 16px | 0 | components/sub-navigation.png |
| tenant-menu | navigation | 1100x136 | 16px | 0 | components/tenant-menu.png |
| topbar | navigation | 1100x224 | 16px | 1 (color-contrast) | components/topbar.png |
| topbar-item | navigation | 1100x124 | 16px | 1 (color-contrast) | components/topbar-item.png |
| user-menu | navigation | 1100x124 | 16px | 0 | components/user-menu.png |
| database-notification-item | notifications | 1100x264 | 16px | 0 | components/database-notification-item.png |
| database-notifications-bell | notifications | 1100x112 | 16px | 0 | components/database-notifications-bell.png |
| database-notifications-modal | notifications | 1100x124 | 14px | 0 | components/database-notifications-modal.png |
| notification | notifications | 1100x184 | 16px | 1 (color-contrast) | components/notification.png |
| notification-provider | notifications | 1100x124 | 14px | 0 | components/notification-provider.png |
| toast-viewport | notifications | 1100x172 | 14px | 0 | components/toast-viewport.png |
| cluster | panels | 1100x349 | 16px | 0 | components/cluster.png |
| create-record-page | panels | 1100x456 | 16px | 0 | components/create-record-page.png |
| custom-page | panels | 1100x546 | 16px | 0 | components/custom-page.png |
| dashboard-page | panels | 1100x397 | 16px | 0 | components/dashboard-page.png |
| edit-profile-page | panels | 1100x720 | 16px | 0 | components/edit-profile-page.png |
| edit-record-page | panels | 1100x456 | 16px | 0 | components/edit-record-page.png |
| email-verification-prompt-page | panels | 1100x990 | 16px | 0 | components/email-verification-prompt-page.png |
| import-export-jobs | panels | 1100x370 | 16px | 0 | components/import-export-jobs.png |
| import-export-toolbar | panels | 1100x124 | 16px | 0 | components/import-export-toolbar.png |
| list-records-page | panels | 1100x623 | 16px | 0 | components/list-records-page.png |
| login-page | panels | 1100x990 | 16px | 0 | components/login-page.png |
| manage-records-page | panels | 1100x661 | 16px | 0 | components/manage-records-page.png |
| manage-related-records-page | panels | 1100x542 | 16px | 0 | components/manage-related-records-page.png |
| mfa-challenge-page | panels | 1100x990 | 16px | 0 | components/mfa-challenge-page.png |
| mfa-setup-page | panels | 1100x990 | 16px | 0 | components/mfa-setup-page.png |
| page-form-errors | panels | 1100x186 | 16px | 0 | components/page-form-errors.png |
| page-header | panels | 1100x188 | 16px | 0 | components/page-header.png |
| panel-page | panels | 1100x413 | 16px | 0 | components/panel-page.png |
| panel-provider | panels | 1100x219 | 16px | 0 | components/panel-provider.png |
| panel-shell | panels | 1100x990 | 16px | 0 | components/panel-shell.png |
| record-form-page | panels | 1100x456 | 16px | 0 | components/record-form-page.png |
| register-page | panels | 1100x990 | 16px | 0 | components/register-page.png |
| relation-manager | panels | 1100x421 | 16px | 0 | components/relation-manager.png |
| relation-managers | panels | 1100x285 | 16px | 0 | components/relation-managers.png |
| request-password-reset-page | panels | 1100x990 | 16px | 0 | components/request-password-reset-page.png |
| reset-password-page | panels | 1100x990 | 16px | 0 | components/reset-password-page.png |
| simple-layout | panels | 1100x990 | 16px | 0 | components/simple-layout.png |
| simple-page | panels | 1100x990 | 16px | 0 | components/simple-page.png |
| view-record-page | panels | 1100x453 | 16px | 0 | components/view-record-page.png |
| panels-widget-grid | panels | 1100x513 | 16px | 0 | components/panels-widget-grid.png |
| primitives-actions | primitives | 1100x124 | 16px | 0 | components/primitives-actions.png |
| avatar | primitives | 1100x128 | 16px | 0 | components/avatar.png |
| badge | primitives | 1100x112 | 12px | 0 | components/badge.png |
| breadcrumbs | primitives | 1100x108 | 16px | 0 | components/breadcrumbs.png |
| button | primitives | 1100x124 | 14px | 0 | components/button.png |
| button-group | primitives | 1100x120 | 16px | 0 | components/button-group.png |
| primitives-callout | primitives | 1100x166 | 16px | 0 | components/primitives-callout.png |
| card | primitives | 1100x216 | 16px | 0 | components/card.png |
| dropdown | primitives | 1100x124 | 16px | 0 | components/dropdown.png |
| dropdown-header | primitives | 1100x190 | 14px | 0 | components/dropdown-header.png |
| dropdown-list | primitives | 1100x220 | 16px | 0 | components/dropdown-list.png |
| dropdown-list-item | primitives | 1100x220 | 16px | 0 | components/dropdown-list-item.png |
| primitives-empty-state | primitives | 1100x352 | 16px | 0 | components/primitives-empty-state.png |
| primitives-fieldset | primitives | 1100x249 | 16px | 0 | components/primitives-fieldset.png |
| floating-portal | primitives | 1100x124 | 14px | 0 | components/floating-portal.png |
| primitives-icon | primitives | 1100x116 | 16px | 0 | components/primitives-icon.png |
| icon-button | primitives | 1100x108 | 16px | 0 | components/icon-button.png |
| input | primitives | 1100x124 | 16px | 0 | components/input.png |
| input-checkbox | primitives | 1100x112 | 16px | 0 | components/input-checkbox.png |
| input-one-time-code | primitives | 1100x172 | 16px | 0 | components/input-one-time-code.png |
| input-radio | primitives | 1100x192 | 16px | 0 | components/input-radio.png |
| input-select | primitives | 1100x124 | 16px | 0 | components/input-select.png |
| input-wrapper | primitives | 1100x176 | 16px | 0 | components/input-wrapper.png |
| link | primitives | 1100x112 | 16px | 0 | components/link.png |
| loading-indicator | primitives | 1100x112 | 16px | 0 | components/loading-indicator.png |
| loading-placeholder | primitives | 1100x112 | 14px | 0 | components/loading-placeholder.png |
| loading-section | primitives | 1100x248 | 16px | 0 | components/loading-section.png |
| modal | primitives | 1100x124 | 14px | 0 | components/modal.png |
| modal-description | primitives | 1100x136 | 16px | 0 | components/modal-description.png |
| modal-heading | primitives | 1100x112 | 16px | 0 | components/modal-heading.png |
| pagination | primitives | 1100x124 | 16px | 0 | components/pagination.png |
| pagination-item | primitives | 1100x124 | 16px | 0 | components/pagination-item.png |
| primitives-section | primitives | 1100x241 | 16px | 0 | components/primitives-section.png |
| section-description | primitives | 1100x136 | 16px | 0 | components/section-description.png |
| section-heading | primitives | 1100x112 | 16px | 0 | components/section-heading.png |
| primitives-tabs | primitives | 1100x180 | 16px | 0 | components/primitives-tabs.png |
| tabs-item | primitives | 1100x145 | 16px | 0 | components/tabs-item.png |
| primitives-toggle | primitives | 1100x112 | 16px | 0 | components/primitives-toggle.png |
| schemas-actions | schemas | 1100x124 | 16px | 0 | components/schemas-actions.png |
| schemas-callout | schemas | 1100x166 | 16px | 0 | components/schemas-callout.png |
| embedded-schema | schemas | 1100x215 | 16px | 0 | components/embedded-schema.png |
| embedded-table | schemas | 1100x186 | 16px | 0 | components/embedded-table.png |
| schemas-empty-state | schemas | 1100x296 | 16px | 0 | components/schemas-empty-state.png |
| schemas-fieldset | schemas | 1100x229 | 16px | 0 | components/schemas-fieldset.png |
| flex | schemas | 1100x142 | 14px | 0 | components/flex.png |
| flex-item | schemas | 1100x112 | 14px | 0 | components/flex-item.png |
| form | schemas | 1100x260 | 14px | 0 | components/form.png |
| fused-group | schemas | 1100x193 | 16px | 0 | components/fused-group.png |
| grid | schemas | 1100x220 | 16px | 0 | components/grid.png |
| group | schemas | 1100x156 | 16px | 0 | components/group.png |
| html | schemas | 1100x112 | 16px | 0 | components/html.png |
| schemas-icon | schemas | 1100x122 | 16px | 0 | components/schemas-icon.png |
| image | schemas | 1100x168 | 16px | 0 | components/image.png |
| js-component | schemas | 1100x120 | 16px | 0 | components/js-component.png |
| livewire | schemas | 1100x178 | 12px | 0 | components/livewire.png |
| maybe-schema-col | schemas | 1100x112 | 16px | 0 | components/maybe-schema-col.png |
| render-hook | schemas | 1100x182 | 12px | 0 | components/render-hook.png |
| render-hook-registry-provider | schemas | 1100x114 | 12px | 0 | components/render-hook-registry-provider.png |
| schema | schemas | 1100x156 | 16px | 0 | components/schema.png |
| schema-col | schemas | 1100x142 | 16px | 0 | components/schema-col.png |
| schema-context | schemas | 1100x112 | 16px | 0 | components/schema-context.png |
| schema-registry-provider | schemas | 1100x146 | 16px | 0 | components/schema-registry-provider.png |
| schemas-section | schemas | 1100x271 | 16px | 0 | components/schemas-section.png |
| table-registry-provider | schemas | 1100x186 | 16px | 0 | components/table-registry-provider.png |
| schemas-tabs | schemas | 1100x213 | 16px | 0 | components/schemas-tabs.png |
| text | schemas | 1100x200 | 18px | 0 | components/text.png |
| unordered-list | schemas | 1100x148 | 14px | 0 | components/unordered-list.png |
| view | schemas | 1100x146 | 16px | 0 | components/view.png |
| view-registry-provider | schemas | 1100x146 | 16px | 0 | components/view-registry-provider.png |
| wizard | schemas | 1100x312 | 16px | 0 | components/wizard.png |
| data-table | tables | 1100x611 | 16px | 0 | components/data-table.png |
| filter-form | tables | 1100x266 | 16px | 0 | components/filter-form.png |
| account-widget | widgets | 1100x180 | 16px | 0 | components/account-widget.png |
| animated-stat-value | widgets | 1100x133 | 14px | 0 | components/animated-stat-value.png |
| bar-chart-widget | widgets | 1100x609 | 16px | 0 | components/bar-chart-widget.png |
| bubble-chart-widget | widgets | 1100x609 | 16px | 0 | components/bubble-chart-widget.png |
| chart-svg | widgets | 1100x562 | 16px | 0 | components/chart-svg.png |
| chart-widget | widgets | 1100x437 | 16px | 0 | components/chart-widget.png |
| doughnut-chart-widget | widgets | 1100x609 | 16px | 0 | components/doughnut-chart-widget.png |
| filament-info-widget | widgets | 1100x183 | 16px | 0 | components/filament-info-widget.png |
| line-chart-widget | widgets | 1100x633 | 16px | 0 | components/line-chart-widget.png |
| pie-chart-widget | widgets | 1100x609 | 16px | 0 | components/pie-chart-widget.png |
| polar-area-chart-widget | widgets | 1100x609 | 16px | 0 | components/polar-area-chart-widget.png |
| radar-chart-widget | widgets | 1100x609 | 16px | 0 | components/radar-chart-widget.png |
| scatter-chart-widget | widgets | 1100x609 | 16px | 0 | components/scatter-chart-widget.png |
| stat | widgets | 1100x236 | 16px | 0 | components/stat.png |
| stats-overview-widget | widgets | 1100x624 | 16px | 0 | components/stats-overview-widget.png |
| table-widget | widgets | 1100x542 | 16px | 0 | components/table-widget.png |
| widget | widgets | 1100x186 | 16px | 0 | components/widget.png |
| widgets-widget-grid | widgets | 1100x455 | 16px | 0 | components/widgets-widget-grid.png |
