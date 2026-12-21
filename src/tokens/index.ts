/**
 * Design-token layer barrel.
 *
 * Typed token registry (tokens.ts), theme/dark-mode helpers
 * (theme.ts) and the Heroicon strategy/alias registry (icons.ts).
 * The CSS custom properties live in tokens.css — import it once
 * (the app does so in src/index.css; library consumers import
 * `filament-ui-react/tokens.css`, see docs/ARCHITECTURE.md).
 */

export * from './tokens';
export * from './theme';
export * from './icons';
