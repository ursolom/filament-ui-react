/**
 * Root component barrel — every category re-exported.
 *
 * Categories: actions, forms, infolists, navigation, notifications,
 * panels, primitives, schemas, tables, widgets. Prefer importing
 * from a category (`.../components/forms`) in app code so bundles
 * stay small; this barrel is the library entry surface.
 *
 * Name collisions between categories (17 names) are resolved below
 * with explicit exports, which take precedence over the ambiguous
 * `export *` names. Convention:
 * - Primitives keep the bare name (Actions, Callout, EmptyState,
 *   Fieldset, Icon, Section, Tabs); the schema-node variants are
 *   aliased `Schema*`, matching their existing `Schema*Props` types.
 * - The form field Toggle keeps the bare name (Filament's Toggle is
 *   a form field); the low-level switch is `PrimitiveToggle`.
 * - The widgets dashboard grid keeps `WidgetGrid`; the panels page
 *   slot wrapper is `PanelWidgetGrid`.
 * - Identical re-exports (InputWrapper, ColumnSpan/ColumnStart/
 *   ColumnsConfig) and the duplicated SubNavigationPosition union
 *   are pinned to one canonical source, with a `Panel*` alias for
 *   the panels copy of the latter.
 * - resolveVisibility: bare name is the schema helper; both helpers
 *   also get unambiguous aliases.
 * Category barrels are unchanged, so category-scoped imports keep
 * their original names.
 */

export * from './actions';
export * from './forms';
export * from './infolists';
export * from './navigation';
export * from './notifications';
export * from './panels';
export * from './primitives';
export * from './schemas';
export * from './tables';
export * from './widgets';

/* --- Collision resolution (explicit exports win over export *) --- */

// Primitives keep the bare names.
export {
  Actions,
  Callout,
  EmptyState,
  Fieldset,
  Icon,
  Section,
  Tabs,
} from './primitives';
// Schema-node variants under Schema* aliases.
export {
  Actions as SchemaActions,
  Callout as SchemaCallout,
  EmptyState as SchemaEmptyState,
  Fieldset as SchemaFieldset,
  Icon as SchemaIcon,
  Section as SchemaSection,
  Tabs as SchemaTabs,
} from './schemas';

// Form field Toggle is canonical; primitive switch is aliased.
export { Toggle, type ToggleProps } from './forms';
export {
  Toggle as PrimitiveToggle,
  type ToggleProps as PrimitiveToggleProps,
} from './primitives';

// Identical symbol re-exported by forms and primitives: pin it.
export { InputWrapper, type InputWrapperProps } from './primitives';

// Widgets dashboard grid is canonical; panels slot wrapper aliased.
export { WidgetGrid } from './widgets';
export { WidgetGrid as PanelWidgetGrid } from './panels';

// Identical schema types re-exported by widgets: pin to schemas.
export type { ColumnSpan, ColumnStart, ColumnsConfig } from './schemas';

// Duplicated union: navigation is canonical, panels copy aliased.
export type { SubNavigationPosition } from './navigation';
export type { SubNavigationPosition as PanelSubNavigationPosition } from './panels';

// Visibility helpers: schema helper is canonical, both aliased.
export {
  resolveVisibility,
  resolveVisibility as resolveSchemaVisibility,
} from './schemas';
export { resolveVisibility as resolveNavigationVisibility } from './navigation';
