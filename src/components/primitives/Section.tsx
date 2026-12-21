/**
 * Section, SectionHeading & SectionDescription — PRIM-026-001
 *
 * Source:
 * - packages/support/resources/views/components/section/index.blade.php
 * - packages/support/resources/views/components/section/heading.blade.php
 * - packages/support/resources/views/components/section/description.blade.php
 * - packages/support/resources/css/components/section.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Contained (default): rounded-xl (compact rounded-lg), bg-white/gray-900 (secondary gray-50/white/5),
 *   shadow-sm, ring-1 ring-gray-950/5 dark:ring-white/10.
 * - Header px-6 py-4 (compact px-4 py-2.5); content p-6 (compact p-4; divided children p-6/p-4 with divide-y);
 *   footer border-t px-6 py-4 (compact px-4 py-2.5).
 * - Aside: 3-column grid at md (768px) — header 1 col, content spans 2 cols with card chrome;
 *   contentBefore reverses order at md.
 * - Collapsible: header click / collapse IconButton toggles content hidden + chevron rotate-180 + aria-expanded.
 * - After-header actions negative vertical margin ladder via :has() keeps header height stable.
 *
 * TODO-VERIFY: Exact localStorage key format for persistCollapsed (UNVERIFIED per §13);
 * using namespaced `filament:section:${persistId}:collapsed`.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton) only. Tokens only.
 */

import {
  useCallback,
  useEffect,
  useId,
  useState,
  type ElementType,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { IconButton } from './IconButton';

export interface SectionHeadingProps {
  /** Heading tag level (default 'h2') */
  level?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  className?: string;
  children: ReactNode;
}

export function SectionHeading({
  level = 'h2',
  className = '',
  children,
}: SectionHeadingProps) {
  const Tag = level as ElementType;
  return (
    <Tag className={`fi-section-header-heading ${className}`.trim()}>
      {children}
    </Tag>
  );
}

export interface SectionDescriptionProps {
  className?: string;
  children: ReactNode;
}

export function SectionDescription({
  className = '',
  children,
}: SectionDescriptionProps) {
  return (
    <p className={`fi-section-header-description ${className}`.trim()}>
      {children}
    </p>
  );
}

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  heading?: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4';
  description?: ReactNode;
  icon?: IconName;
  iconColor?: FilamentColor;
  iconSize?: FilamentIconSize;
  /** Actions slot rendered at header end (negative margin ladder stabilizes height) */
  afterHeader?: ReactNode;
  /** Optional footer slot separated by top divider */
  footer?: ReactNode;
  /** Card chrome (default true) */
  contained?: boolean;
  /** 1:2 side-by-side header/content layout at md+ (default false) */
  aside?: boolean;
  /** Reduced padding & rounded-lg radius (default false) */
  compact?: boolean;
  /** Muted secondary surface gray-50 / dark white/5 (default false) */
  secondary?: boolean;
  /** Divides direct children inside content with border hairlines (default false) */
  divided?: boolean;
  /** Flips aside content before header at md+ (default false) */
  contentBefore?: boolean;
  /** Enables expand/collapse behavior (default false) */
  collapsible?: boolean;
  /** Controlled collapsed state */
  collapsed?: boolean;
  /** Initial uncontrolled collapsed state (default false) */
  defaultCollapsed?: boolean;
  /** Called when collapsed state toggles */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Persist collapsed state in localStorage (requires persistId) */
  persistCollapsed?: boolean;
  /** Storage key identifier when persistCollapsed is true */
  persistId?: string;
  /** Body content */
  children?: ReactNode;
}

function getStorageKey(persistId: string): string {
  // TODO-VERIFY: exact Filament localStorage key format (UNVERIFIED per §13)
  return `filament:section:${persistId}:collapsed`;
}

function readPersistedCollapsed(
  persistCollapsed: boolean,
  persistId: string | undefined,
  fallback: boolean
): boolean {
  if (!persistCollapsed || !persistId || typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey(persistId));
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // Ignore storage access errors in restricted frames
  }
  return fallback;
}

export function Section({
  heading,
  headingAs = 'h2',
  description,
  icon,
  iconColor = 'gray',
  iconSize = 'md',
  afterHeader,
  footer,
  contained = true,
  aside = false,
  compact = false,
  secondary = false,
  divided = false,
  contentBefore = false,
  collapsible = false,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  persistCollapsed = false,
  persistId,
  className = '',
  children,
  ...rest
}: SectionProps) {
  const contentId = useId();
  const isControlled = controlledCollapsed !== undefined;

  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState<boolean>(
    () => readPersistedCollapsed(persistCollapsed, persistId, defaultCollapsed)
  );

  const isCollapsed = collapsible
    ? isControlled
      ? controlledCollapsed
      : uncontrolledCollapsed
    : false;

  useEffect(() => {
    if (!persistCollapsed || !persistId || typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(
        getStorageKey(persistId),
        String(isCollapsed)
      );
    } catch {
      // Ignore storage access errors
    }
  }, [persistCollapsed, persistId, isCollapsed]);

  const toggleCollapsed = useCallback(() => {
    if (!collapsible) {
      return;
    }
    const next = !isCollapsed;
    if (!isControlled) {
      setUncontrolledCollapsed(next);
    }
    onCollapsedChange?.(next);
  }, [collapsible, isCollapsed, isControlled, onCollapsedChange]);

  const handleHeaderClick = (event: MouseEvent<HTMLElement>) => {
    if (!collapsible) {
      return;
    }
    const target = event.target as HTMLElement;
    if (
      target.closest(
        '.fi-section-header-after-ctn, .fi-section-collapse-btn, button, a, input, select, textarea'
      )
    ) {
      return;
    }
    toggleCollapsed();
  };

  const handleHeaderKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!collapsible) {
      return;
    }
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleCollapsed();
    }
  };

  const hasHeader = Boolean(
    heading || description || icon || afterHeader || collapsible
  );
  const isColoredIcon = iconColor !== 'gray';
  const iconStyle = isColoredIcon
    ? getSemanticColorStyle(iconColor, 'text')
    : undefined;

  const classes = [
    'fi-section',
    !contained ? 'fi-section-not-contained' : '',
    aside ? 'fi-aside' : '',
    compact ? 'fi-compact' : '',
    secondary ? 'fi-secondary' : '',
    divided ? 'fi-divided' : '',
    contentBefore ? 'fi-section-has-content-before' : '',
    hasHeader ? 'fi-section-has-header' : '',
    collapsible ? 'fi-collapsible' : '',
    isCollapsed ? 'fi-collapsed' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes} {...rest}>
      {hasHeader && (
        <header
          className="fi-section-header"
          onClick={handleHeaderClick}
          onKeyDown={handleHeaderKeyDown}
        >
          {icon && (
            <span
              className={`fi-icon ${isColoredIcon ? 'fi-color' : ''} ${iconSize === 'md' ? '' : `fi-size-${iconSize}`}`.trim()}
              style={iconStyle}
            >
              <Icon name={icon} size={iconSize} />
            </span>
          )}

          <div className="fi-section-header-content">
            <div className="fi-section-header-text-ctn">
              {heading && (
                <SectionHeading level={headingAs}>{heading}</SectionHeading>
              )}
              {description && (
                <SectionDescription>{description}</SectionDescription>
              )}
            </div>

            {afterHeader && (
              <div className="fi-section-header-after-ctn">{afterHeader}</div>
            )}
          </div>

          {collapsible && (
            <IconButton
              icon="chevron-up"
              label={isCollapsed ? 'Expand section' : 'Collapse section'}
              color="gray"
              size="md"
              aria-expanded={!isCollapsed}
              aria-controls={contentId}
              className="fi-section-collapse-btn"
              onClick={toggleCollapsed}
            />
          )}
        </header>
      )}

      <div id={contentId} className="fi-section-content-ctn">
        {children !== undefined && (
          <div className="fi-section-content">{children}</div>
        )}
        {footer !== undefined && (
          <footer className="fi-section-footer">{footer}</footer>
        )}
      </div>
    </section>
  );
}
