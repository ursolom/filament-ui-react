/**
 * EmptyState — PRIM-010-001
 *
 * Source:
 * - packages/support/resources/views/components/empty-state.blade.php
 * - packages/support/resources/css/components/empty-state.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Padding px-6 py-12 (compact py-6).
 * - Contained (default true): rounded-xl bg-white shadow-sm ring-1 ring-gray-950/5
 *   (dark bg-gray-900 ring-white/10); not-contained strips card chrome only.
 * - Centered max-w-lg (512px) content; compact switches to horizontal start-aligned flex.
 * - Icon circle tinted gray-100/gray-500/20 or semantic color-100/color-500/20.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import type { ElementType, ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  /** Required heading text/node */
  heading: ReactNode;
  /** Heading tag level (default 'h2') */
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4';
  /** Optional supporting description */
  description?: ReactNode;
  /** Optional Heroicon name or alias rendered inside tinted circle */
  icon?: IconName;
  /** Semantic color for icon circle (default 'primary') */
  iconColor?: FilamentColor;
  /** Icon size token (default 'lg' = 24px) */
  iconSize?: FilamentIconSize;
  /** Compact horizontal start-aligned layout (default false) */
  compact?: boolean;
  /** Card chrome toggle (default true) */
  contained?: boolean;
  /** Footer actions slot */
  footer?: ReactNode;
  /** Optional className */
  className?: string;
}

export function EmptyState({
  heading,
  headingAs = 'h2',
  description,
  icon,
  iconColor = 'primary',
  iconSize = 'lg',
  compact = false,
  contained = true,
  footer,
  className = '',
}: EmptyStateProps) {
  const HeadingTag = headingAs as ElementType;
  const isColored = iconColor !== 'gray';
  const iconStyle = isColored
    ? getSemanticColorStyle(iconColor, 'text')
    : undefined;

  const classes = [
    'fi-empty-state',
    compact ? 'fi-compact' : '',
    !contained ? 'fi-empty-state-not-contained' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <div className="fi-empty-state-content">
        {icon && (
          <div
            className={`fi-empty-state-icon-bg ${isColored ? 'fi-color' : ''}`.trim()}
            style={iconStyle}
          >
            <Icon name={icon} size={iconSize} />
          </div>
        )}

        <div className="fi-empty-state-text-ctn">
          <HeadingTag className="fi-empty-state-heading">{heading}</HeadingTag>
          {description && (
            <div className="fi-empty-state-description">{description}</div>
          )}
          {compact && footer && (
            <div className="fi-empty-state-footer">{footer}</div>
          )}
        </div>

        {!compact && footer && (
          <div className="fi-empty-state-footer">{footer}</div>
        )}
      </div>
    </div>
  );
}
