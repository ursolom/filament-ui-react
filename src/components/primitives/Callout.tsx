/**
 * Callout — PRIM-007-001
 *
 * Source:
 * - packages/support/resources/views/components/callout.blade.php
 * - packages/support/resources/css/components/callout.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Container: flex w-full gap-3 rounded-xl bg-white p-4 ring-1 ring-gray-950/5
 *   (dark bg-gray-900 ring-white/10), shadow NONE (ring only).
 * - Colored tint: exact color-mix(in oklab, white 90%, var(--color-400)) light /
 *   color-mix(in oklab, var(--gray-900) 90%, var(--color-400)) dark.
 * - No role="alert" / role="status" emitted by primitive (callers add if needed).
 * - heading rendered as h4 by default (INFERRED per §10 document outline).
 *
 * Verified (pinned 5a081a5 callout.blade.php): upstream has NO
 * default slot — only heading/description/footer/controls props.
 * `children` below is a React extension rendered after description.
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import type { HTMLAttributes, ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';

export interface CalloutProps extends HTMLAttributes<HTMLDivElement> {
  /** Notice semantic color (default 'gray') */
  color?: FilamentColor;
  /** Optional Heroicon name or alias */
  icon?: IconName;
  /** Override icon color (defaults to callout color) */
  iconColor?: FilamentColor;
  /** Icon size (default 'md') */
  iconSize?: FilamentIconSize;
  /** Heading content (rendered as h4) */
  heading?: ReactNode;
  /** Description body content */
  description?: ReactNode;
  /** Footer actions row (flex-wrap gap-3) */
  footer?: ReactNode;
  /** Top-end controls slot (e.g. dismiss button; no built-in dismiss behavior) */
  controls?: ReactNode;
  /** React-extension body slot (no upstream equivalent; rendered after description) */
  children?: ReactNode;
}

export function Callout({
  color = 'gray',
  icon,
  iconColor,
  iconSize = 'md',
  heading,
  description,
  footer,
  controls,
  className = '',
  style: callerStyle,
  children,
  ...rest
}: CalloutProps) {
  const isColored = color !== 'gray';
  const style = isColored ? getSemanticColorStyle(color, 'text') : undefined;

  const resolvedIconColor = iconColor ?? color;
  const isIconColored = resolvedIconColor !== 'gray';
  const iconStyle = isIconColored
    ? getSemanticColorStyle(resolvedIconColor, 'text')
    : undefined;

  const hasText = Boolean(heading || description || children);

  return (
    <div
      className={`fi-callout ${isColored ? 'fi-color' : ''} ${className}`.trim()}
      style={{ ...style, ...callerStyle }}
      {...rest}
    >
      {icon && (
        <span
          className={`fi-callout-icon ${isIconColored ? 'fi-color' : ''}`.trim()}
          style={iconStyle}
        >
          <Icon name={icon} size={iconSize} />
        </span>
      )}

      <div className="fi-callout-main">
        {hasText && (
          <div className="fi-callout-text">
            {heading && <h4 className="fi-callout-heading">{heading}</h4>}
            {description && (
              <div className="fi-callout-description">
                {typeof description === 'string' ? (
                  <p>{description}</p>
                ) : (
                  description
                )}
              </div>
            )}
            {children && <div className="fi-callout-description">{children}</div>}
          </div>
        )}

        {footer && <div className="fi-callout-footer">{footer}</div>}
      </div>

      {controls && <div className="fi-callout-controls">{controls}</div>}
    </div>
  );
}
