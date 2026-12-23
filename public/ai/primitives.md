# Primitives components

38 components. Install the category with
`npx filament-ui-react add primitives` or import from
`filament-ui-react/components/primitives`.

- [Actions](/ai/primitives-actions.md) — Actions UI primitive from the Filament support components, themed entirely by design tokens.
- [Avatar](/ai/avatar.md) — Pure <img> wrapper with fixed square sizes (sm 24px, md 32px default, lg 40px) and circular (default) or rounded-md crop. No built-in initials fallback per spec &.
- [Badge](/ai/badge.md) — Polymorphic label/link/button (span default, a when href, button when tag='button'). Supports color (default 'primary'), size (xs | sm | md), icon before/after, loading state swap, wrap toggle, disabled state, tooltip (title), and delete button.
- [Breadcrumbs](/ai/breadcrumbs.md) — Breadcrumbs UI primitive from the Filament support components, themed entirely by design tokens.
- [Button](/ai/button.md) — Polymorphic action button (button default, a when href, label for toggle-button).
- [ButtonGroup](/ai/button-group.md) — Pure CSS segmented container for adjacent Button primitives. Outer 8px radius, shared ring/shadow-sm, square inner corners, 1px hairline dividers.
- [Callout](/ai/primitives-callout.md) — (dark bg-gray-900 ring-white/10), shadow NONE (ring only). color-mix(in oklab, var(--gray-900) 90%, var(--color-400)) dark. default slot — only heading/description/footer/controls props. `children` below is a React extension rendered after description.
- [Card](/ai/card.md) — Card UI primitive from the Filament support components, themed entirely by design tokens.
- [Dropdown](/ai/dropdown.md) — Dropdown, DropdownHeader, DropdownList & DropdownListItem — shadow-lg, ring-1 ring-gray-950/5 dark:ring-white/10, 75ms transition; non-list divider divide-y divide-gray-100 dark:divide-white/5.
- [DropdownHeader](/ai/dropdown-header.md) — Dropdown, DropdownHeader, DropdownList & DropdownListItem — shadow-lg, ring-1 ring-gray-950/5 dark:ring-white/10, 75ms transition; non-list divider divide-y divide-gray-100 dark:divide-white/5.
- [DropdownList](/ai/dropdown-list.md) — Dropdown, DropdownHeader, DropdownList & DropdownListItem — shadow-lg, ring-1 ring-gray-950/5 dark:ring-white/10, 75ms transition; non-list divider divide-y divide-gray-100 dark:divide-white/5.
- [DropdownListItem](/ai/dropdown-list-item.md) — Dropdown, DropdownHeader, DropdownList & DropdownListItem — shadow-lg, ring-1 ring-gray-950/5 dark:ring-white/10, 75ms transition; non-list divider divide-y divide-gray-100 dark:divide-white/5.
- [EmptyState](/ai/primitives-empty-state.md) — (dark bg-gray-900 ring-white/10); not-contained strips card chrome only.
- [Fieldset](/ai/primitives-fieldset.md) — (real border, not ring; no background or shadow). (negative margin + padding sits cleanly across top border gap).
- [FloatingPortal](/ai/floating-portal.md) — FloatingPortal — shared top-layer popup host. Every popup (dropdown, select, date-time, color, builder picker, rich-editor menu, chart tooltip) renders through ReactDOM.createPortal into document.body at the --z-floating layer, positioned `fixed` from
- [Icon](/ai/primitives-icon.md) — Icons resolve through a runtime registry that starts (almost) empty: every library module registers exactly the glyphs it hard-codes (generated blocks, scripts/generate-icon-registry.mjs), so importing Button no longer bundles ~100 Heroicons. Names a
- [IconButton](/ai/icon-button.md) — Icon-only action with generous hit area (xs 28px.. xl 44px, md 36px default) and CSS:has negative-margin optical alignment ladder. `label` is required for accessible naming per spec.
- [Input](/ai/input.md) — Input UI primitive from the Filament support components, themed entirely by design tokens.
- [InputCheckbox](/ai/input-checkbox.md) — Input Checkbox UI primitive from the Filament support components, themed entirely by design tokens.
- [InputOneTimeCode](/ai/input-one-time-code.md) — Input One Time Code UI primitive from the Filament support components, themed entirely by design tokens.
- [InputRadio](/ai/input-radio.md) — Input Radio UI primitive from the Filament support components, themed entirely by design tokens.
- [InputSelect](/ai/input-select.md) — Input Select UI primitive from the Filament support components, themed entirely by design tokens.
- [InputWrapper](/ai/input-wrapper.md) — Input Wrapper UI primitive from the Filament support components, themed entirely by design tokens.
- [Link](/ai/link.md) — Inline action link (a default, button optional). Underline appears only on hover/focus; focus uses currentColor outline. Supports sizes xs-xl (text caps at sm), weights thin-black, icon, badge, loading, disabled.
- [LoadingIndicator](/ai/loading-indicator.md) — Loading Indicator UI primitive from the Filament support components, themed entirely by design tokens.
- [LoadingPlaceholder](/ai/loading-placeholder.md) — Loading Placeholder UI primitive from the Filament support components, themed entirely by design tokens.
- [LoadingSection](/ai/loading-section.md) — Loading Section UI primitive from the Filament support components, themed entirely by design tokens.
- [Modal](/ai/modal.md) — Verbatim port of modal.js acquireScrollLock/releaseScrollLock.
- [ModalDescription](/ai/modal-description.md) — Verbatim port of modal.js acquireScrollLock/releaseScrollLock.
- [ModalHeading](/ai/modal-heading.md) — Verbatim port of modal.js acquireScrollLock/releaseScrollLock.
- [Pagination](/ai/pagination.md) — Laravel UrlWindow with onEachSide (Filament tables use 0): all pages when total <= onEachSide*2 + 8, else first/last plus current ± onEachSide with ellipses over gaps.
- [PaginationItem](/ai/pagination-item.md) — Laravel UrlWindow with onEachSide (Filament tables use 0): all pages when total <= onEachSide*2 + 8, else first/last plus current ± onEachSide with ellipses over gaps.
- [Section](/ai/primitives-section.md) — Section, SectionHeading & SectionDescription — shadow-sm, ring-1 ring-gray-950/5 dark:ring-white/10. footer border-t px-6 py-4 (compact px-4 py-2.5). contentBefore reverses order at md.
- [SectionDescription](/ai/section-description.md) — Section, SectionHeading & SectionDescription — shadow-sm, ring-1 ring-gray-950/5 dark:ring-white/10. footer border-t px-6 py-4 (compact px-4 py-2.5). contentBefore reverses order at md.
- [SectionHeading](/ai/section-heading.md) — Section, SectionHeading & SectionDescription — shadow-sm, ring-1 ring-gray-950/5 dark:ring-white/10. footer border-t px-6 py-4 (compact px-4 py-2.5). contentBefore reverses order at md.
- [Tabs](/ai/primitives-tabs.md) — Tabs & TabsItem — active bg-gray-50 dark:bg-white/5 with primary-700/400 label & icon.
- [TabsItem](/ai/tabs-item.md) — Tabs & TabsItem — active bg-gray-50 dark:bg-white/5 with primary-700/400 label & icon.
- [Toggle](/ai/primitives-toggle.md) — Toggle UI primitive from the Filament support components, themed entirely by design tokens.
