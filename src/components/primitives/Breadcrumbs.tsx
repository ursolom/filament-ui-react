/**
 * Breadcrumbs — PRIM-004-001
 *
 * Source:
 * - packages/support/resources/views/components/breadcrumbs.blade.php
 * - packages/support/resources/css/components/breadcrumbs.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Semantic <nav aria-label> > <ol class="fi-breadcrumbs-list"> with flex-wrap, gap-x-2 (8px).
 * - Item: 14px medium gray-500 (dark gray-400); link hover gray-700 (dark gray-200), 75ms.
 * - Dual RTL-aware chevron separator icons (.fi-ltr / .fi-rtl).
 * - Last item rendered as plain text with aria-current="page".
 * - TODO-VERIFY: Exact Filament translation key for default aria-label ('Breadcrumbs').
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import type { MouseEvent } from 'react';
import { Icon } from './Icon';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export interface BreadcrumbsProps {
  /** Ordered trail items; items without href render as text, final item gets aria-current="page" */
  items: readonly BreadcrumbItem[];
  /** Accessible landmark label (default 'Breadcrumbs' — TODO-VERIFY translation key) */
  ariaLabel?: string;
  /** Optional className on <nav> */
  className?: string;
}

export function Breadcrumbs({
  items,
  ariaLabel = 'Breadcrumbs',
  className = '',
}: BreadcrumbsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={`fi-breadcrumbs ${className}`.trim()}
    >
      <ol className="fi-breadcrumbs-list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isLink = Boolean(item.href) && !isLast;

          return (
            <li key={`${item.label}-${index}`} className="fi-breadcrumbs-item">
              {index > 0 && (
                <>
                  <Icon
                    name="chevron-right"
                    size="md"
                    className="fi-breadcrumbs-item-separator fi-ltr"
                  />
                  <Icon
                    name="chevron-left"
                    size="md"
                    className="fi-breadcrumbs-item-separator fi-rtl"
                  />
                </>
              )}

              {isLink ? (
                <a
                  href={item.href}
                  onClick={item.onClick}
                  className="fi-breadcrumbs-item-label"
                >
                  {item.label}
                </a>
              ) : (
                <span
                  className="fi-breadcrumbs-item-label"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
