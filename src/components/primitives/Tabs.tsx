/**
 * Tabs & TabsItem — PRIM-027-001
 *
 * Source:
 * - packages/support/resources/views/components/tabs/index.blade.php
 * - packages/support/resources/views/components/tabs/item.blade.php
 * - packages/support/resources/css/components/tabs.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Floating default: mx-auto rounded-xl bg-white p-2 shadow-sm ring-1 ring-gray-950/5 dark:bg-gray-900 dark:ring-white/10.
 * - Contained: border-b border-gray-200 px-3 py-2.5 dark:border-white/10 (vertical: border-e border-b-0).
 * - Vertical: flex-col gap-y-1, start-aligned items, mx-0 when floating.
 * - Item: rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap 75ms;
 *   active bg-gray-50 dark:bg-white/5 with primary-700/400 label & icon.
 * - Full tablist/tabpanel ARIA + overflow dropdown belongs to schema Tabs (Phase 3).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from 'react';
import { Badge } from './Badge';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';

export interface TabsProps {
  /** Contained header border style vs floating card (default false) */
  contained?: boolean;
  /** Vertical stacked strip (default false) */
  vertical?: boolean;
  /** Optional aria-label on <nav> */
  label?: string;
  /** Optional className on <nav> */
  className?: string;
  /** TabsItem children */
  children: ReactNode;
}

export function Tabs({
  contained = false,
  vertical = false,
  label,
  className = '',
  children,
}: TabsProps) {
  const classes = [
    'fi-tabs',
    contained ? 'fi-contained' : '',
    vertical ? 'fi-vertical' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <nav className={classes} aria-label={label}>
      {children}
    </nav>
  );
}

interface TabsItemBaseProps {
  /** Active tab visual state */
  active?: boolean;
  /** Optional Heroicon name or alias */
  icon?: IconName;
  /** Icon placement relative to label (default 'before') */
  iconPosition?: 'before' | 'after';
  /** Semantic icon color (upstream $iconColor default 'gray') */
  iconColor?: FilamentColor;
  /** Badge tooltip (upstream $badgeTooltip, rendered as title) */
  badgeTooltip?: string;
  /** Optional badge content (string/number or custom node) */
  badge?: ReactNode;
  /** Semantic color when badge is a scalar string/number */
  badgeColor?: FilamentColor;
  /** Optional icon inside scalar badge */
  badgeIcon?: IconName;
  /** Optional className */
  className?: string;
  /** Tab item label */
  children: ReactNode;
}

export type TabsItemProps =
  | (TabsItemBaseProps & {
      href?: string;
      tag: 'a';
    } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>)
  | (TabsItemBaseProps & {
      href: string;
      tag?: 'a';
    } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>)
  | (TabsItemBaseProps & {
      href?: undefined;
      tag?: 'button';
    } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>);

export function TabsItem({
  active = false,
  icon,
  iconPosition = 'before',
  iconColor = 'gray',
  badgeTooltip,
  badge,
  badgeColor,
  badgeIcon,
  className = '',
  children,
  ...rest
}: TabsItemProps) {
  const classes = ['fi-tabs-item', active ? 'fi-active' : '', className]
    .filter(Boolean)
    .join(' ');

  const iconNode = icon ? (
    <span
      className={iconColor !== 'gray' ? 'fi-color' : undefined}
      style={
        iconColor !== 'gray'
          ? getSemanticColorStyle(iconColor, 'text')
          : undefined
      }
    >
      <Icon name={icon} size="md" />
    </span>
  ) : null;

  const badgeNode =
    badge === null || badge === undefined || badge === false ? null : typeof badge ===
        'string' || typeof badge === 'number' ? (
      <Badge
        color={badgeColor ?? (active ? 'primary' : 'gray')}
        size="sm"
        icon={badgeIcon}
        tooltip={badgeTooltip}
      >
        {badge}
      </Badge>
    ) : (
      badge
    );

  const inner = (
    <>
      {iconPosition === 'before' && iconNode}
      <span className="fi-tabs-item-label">{children}</span>
      {iconPosition === 'after' && iconNode}
      {badgeNode}
    </>
  );

  const tag =
    (rest as { tag?: 'a' | 'button' }).tag ??
    ('href' in rest && rest.href ? 'a' : 'button');

  if (tag === 'a') {
    const { tag: _tag, ...anchorProps } = rest as {
      tag?: 'a';
    } & AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        className={classes}
        aria-current={active ? 'page' : undefined}
        {...anchorProps}
      >
        {inner}
      </a>
    );
  }

  const {
    tag: _tag,
    href: _href,
    type = 'button',
    ...buttonProps
  } = rest as {
    tag?: 'button';
    href?: string;
  } & ButtonHTMLAttributes<HTMLButtonElement>;

  return (
    <button
      type={type}
      className={classes}
      aria-current={active ? 'true' : undefined}
      {...buttonProps}
    >
      {inner}
    </button>
  );
}
