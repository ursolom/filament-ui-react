/**
 * LoadingPlaceholder — PRIM-022-001
 *
 * Source:
 * - packages/support/resources/views/components/loading-placeholder.blade.php
 * - packages/support/resources/css/components/loading-placeholder.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Inline: inline-flex items-center gap-x-1.5 text-sm text-gray-500 dark:text-gray-400.
 * - Centered companion container: .fi-loading-placeholder-content (grid w-full place-items-center).
 * - Composes LoadingIndicator (PRIM-021-001).
 *
 * TODO-VERIFY: Exact sr-only vs visible label logic in template (UNVERIFIED per §13)
 * and i18n key for default 'Loading…' label (INFERRED per §10).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import type { FilamentIconSize } from '../../tokens/icons';
import { LoadingIndicator } from './LoadingIndicator';

export interface LoadingPlaceholderProps {
  /** Visible loading label text (default 'Loading…' — TODO-VERIFY i18n key) */
  label?: string;
  /** Wraps inline placeholder inside centered .fi-loading-placeholder-content container */
  centered?: boolean;
  /** Spinner size (default 'md') */
  size?: FilamentIconSize;
  /** Optional additional className */
  className?: string;
}

export function LoadingPlaceholder({
  label = 'Loading…',
  centered = false,
  size = 'md',
  className = '',
}: LoadingPlaceholderProps) {
  const inner = (
    <span className={`fi-loading-placeholder ${className}`.trim()}>
      <LoadingIndicator size={size} />
      {label && <span>{label}</span>}
    </span>
  );

  if (centered) {
    return <div className="fi-loading-placeholder-content">{inner}</div>;
  }

  return inner;
}
