/**
 * Pagination & PaginationItem — PRIM-025-001
 *
 * Source:
 * - packages/support/resources/views/components/pagination/index.blade.php
 * - packages/support/resources/views/components/pagination/item.blade.php
 * - packages/support/resources/css/components/pagination.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - 3-column grid (grid-cols-[1fr_auto_1fr] gap-x-3) with container-query responsive switch
 *   (@container; @4xl overview + numbered strip; @md full vs compact per-page select).
 * - Strip: rounded-lg bg-white shadow-sm ring-1 ring-gray-950/10 dark:bg-white/5 dark:ring-white/20.
 * - Item: border-x-[0.5px] dividers, active primary-700/400 on bg-gray-50/white/5,
 *   aria-current="page", disabled ellipsis items.
 * - Simple mode shows prev/next buttons at all widths.
 *
 * TODO-VERIFY: Exact page-window algorithm (UNVERIFIED — REQUIRES SOURCE INSPECTION per §13)
 * and exact overview i18n copy (INFERRED — NOT EXPLICITLY DEFINED IN SOURCE per §10).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import type { ReactNode } from 'react';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { InputSelect } from './InputSelect';
import { InputWrapper } from './InputWrapper';

export interface PaginationItemProps {
  /** Marks active current page (aria-current="page") */
  active?: boolean;
  /** Accessible button label */
  ariaLabel?: string;
  /** Disables interaction (e.g. ellipsis or boundary) */
  disabled?: boolean;
  /** Optional Heroicon name instead of label */
  icon?: IconName;
  /** Page number or ellipsis label */
  label?: ReactNode;
  /** Click handler */
  onClick?: () => void;
}

export function PaginationItem({
  active = false,
  ariaLabel,
  disabled = false,
  icon,
  label,
  onClick,
}: PaginationItemProps) {
  const itemClasses = [
    'fi-pagination-item',
    active ? 'fi-active' : '',
    disabled ? 'fi-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li className={itemClasses}>
      <button
        type="button"
        disabled={disabled}
        aria-current={active ? 'page' : undefined}
        aria-label={ariaLabel}
        onClick={onClick}
        className="fi-pagination-item-btn"
      >
        {icon ? (
          <Icon name={icon} size="md" />
        ) : (
          <span className="fi-pagination-item-label">{label}</span>
        )}
      </button>
    </li>
  );
}

export interface PaginationProps {
  /** Current 1-indexed page */
  page: number;
  /** Total number of pages */
  pageCount: number;
  /** Optional total record count for overview text */
  total?: number;
  /** Records per page */
  perPage?: number;
  /** Available per-page options (hides select when empty/omitted) */
  pageOptions?: readonly number[];
  /** Show first/last extreme link buttons in numbered strip */
  extremeLinks?: boolean;
  /** Simple mode: prev/next buttons only at all container widths */
  simple?: boolean;
  /** Called with target 1-indexed page */
  onPageChange: (page: number) => void;
  /** Called when records-per-page changes */
  onPerPageChange?: (perPage: number) => void;
  /** Disables controls while loading */
  loading?: boolean;
  /** Accessible landmark label */
  ariaLabel?: string;
  /** Optional className on <nav> */
  className?: string;
}

/**
 * INFERRED page-window helper (exact Laravel/Filament window algorithm is UNVERIFIED per §13).
 * Renders first, last, current ± 1, and '...' ellipsis separators when gaps exceed 1 page.
 */
function buildPageWindow(
  current: number,
  totalPages: number
): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, totalPages, current]);
  if (current - 1 >= 1) pages.add(current - 1);
  if (current + 1 <= totalPages) pages.add(current + 1);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (current >= totalPages - 2) {
    pages.add(totalPages - 3);
    pages.add(totalPages - 2);
    pages.add(totalPages - 1);
  }

  const sorted = Array.from(pages)
    .filter((n) => n >= 1 && n <= totalPages)
    .sort((a, b) => a - b);

  const items: Array<number | 'ellipsis'> = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      items.push('ellipsis');
    }
    items.push(sorted[i]);
  }
  return items;
}

export function Pagination({
  page,
  pageCount,
  total,
  perPage,
  pageOptions = [],
  extremeLinks = false,
  simple = false,
  onPageChange,
  onPerPageChange,
  loading = false,
  ariaLabel = 'Pagination navigation',
  className = '',
}: PaginationProps) {
  const safePageCount = Math.max(1, pageCount);
  const current = Math.max(1, Math.min(safePageCount, page));
  const hasPrev = current > 1;
  const hasNext = current < safePageCount;

  const showPerPage =
    Boolean(onPerPageChange) &&
    perPage !== undefined &&
    pageOptions.length > 0;

  const hasOverview =
    !simple && total !== undefined && perPage !== undefined && perPage > 0;

  const from =
    hasOverview && total > 0 ? (current - 1) * perPage + 1 : 0;
  const to =
    hasOverview && total > 0 ? Math.min(current * perPage, total) : 0;

  const windowItems = simple ? [] : buildPageWindow(current, safePageCount);

  return (
    <nav
      aria-label={ariaLabel}
      className={`fi-pagination ${simple ? 'fi-simple' : ''} ${className}`.trim()}
    >
      <Button
        color="gray"
        size="sm"
        disabled={!hasPrev || loading}
        onClick={() => onPageChange(current - 1)}
        className="fi-pagination-previous-btn"
      >
        Previous
      </Button>

      {hasOverview && (
        <span className="fi-pagination-overview">
          Showing {from.toLocaleString()} to {to.toLocaleString()} of{' '}
          {total.toLocaleString()} results
        </span>
      )}

      {showPerPage && (
        <>
          {/* Full per-page select (@md and above) */}
          <div className="fi-pagination-records-per-page-select">
            <InputWrapper prefix="Per page" disabled={loading}>
              <InputSelect
                aria-label="Records per page"
                value={perPage}
                disabled={loading}
                onChange={(e) => onPerPageChange?.(Number(e.target.value))}
              >
                {pageOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </InputSelect>
            </InputWrapper>
          </div>

          {/* Compact per-page select (below @md) */}
          <div className="fi-pagination-records-per-page-select fi-compact">
            <InputWrapper disabled={loading}>
              <InputSelect
                aria-label="Records per page"
                value={perPage}
                disabled={loading}
                onChange={(e) => onPerPageChange?.(Number(e.target.value))}
              >
                {pageOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </InputSelect>
            </InputWrapper>
          </div>
        </>
      )}

      <Button
        color="gray"
        size="sm"
        disabled={!hasNext || loading}
        onClick={() => onPageChange(current + 1)}
        className="fi-pagination-next-btn"
      >
        Next
      </Button>

      {!simple && (
        <ol className="fi-pagination-items">
          {extremeLinks && (
            <PaginationItem
              icon="chevron-double-left"
              ariaLabel="First page"
              disabled={!hasPrev || loading}
              onClick={() => onPageChange(1)}
            />
          )}

          <PaginationItem
            icon="chevron-left"
            ariaLabel="Previous page"
            disabled={!hasPrev || loading}
            onClick={() => onPageChange(current - 1)}
          />

          {windowItems.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <PaginationItem
                key={`ellipsis-${idx}`}
                label="..."
                disabled
                ariaLabel="More pages"
              />
            ) : (
              <PaginationItem
                key={entry}
                label={entry}
                active={entry === current}
                disabled={loading}
                ariaLabel={`Go to page ${entry}`}
                onClick={() => onPageChange(entry)}
              />
            )
          )}

          <PaginationItem
            icon="chevron-right"
            ariaLabel="Next page"
            disabled={!hasNext || loading}
            onClick={() => onPageChange(current + 1)}
          />

          {extremeLinks && (
            <PaginationItem
              icon="chevron-double-right"
              ariaLabel="Last page"
              disabled={!hasNext || loading}
              onClick={() => onPageChange(safePageCount)}
            />
          )}
        </ol>
      )}
    </nav>
  );
}
