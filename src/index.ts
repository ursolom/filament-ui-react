/**
 * Library entry — the reusable surface of filament-ui-react.
 *
 * Re-exports the component categories, the layout shell and the
 * design tokens (values + types). The demo, gallery and app shell
 * are deliberately NOT part of this entry, and neither is the
 * domain state layer (`src/state/`): a consuming dashboard brings
 * its own data layer, or imports the store explicitly from
 * `filament-ui-react/state` and injects its own seed builder
 * (see docs/ARCHITECTURE.md).
 *
 * CSS is not imported here; consumers import the token sheet and
 * the component sheets they use, e.g.
 *   import 'filament-ui-react/tokens.css';
 *   import 'filament-ui-react/components/primitives/primitives.css';
 * or the aggregate `filament-ui-react/styles.css`.
 *
 * The Vite app entry remains src/main.tsx; this file is only the
 * package `exports["."]` target.
 */

export * from './components';
export * from './adapters';
export * from './hooks';
export * from './layout';
export * from './tokens';

/* Collision: layout and panels both export SimpleLayout.
 * The layout shell keeps the bare name; the panels auth/simple
 * page frame is aliased. Category imports are unaffected. */
export { SimpleLayout, type SimpleLayoutProps } from './layout';
export {
  SimpleLayout as PanelSimpleLayout,
  type SimpleLayoutProps as PanelSimpleLayoutProps,
} from './components/panels';

/* Same type via components + adapters; pin the canonical export. */
export type { UploadedFileItem } from './adapters';
