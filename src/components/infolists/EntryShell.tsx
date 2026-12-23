/**
 * Infolist & EntryShell — INFO-001
 *
 * Pinned source:
 * - packages/infolists/src/Components/Entry.php
 * - packages/infolists/resources/css/components/entry.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-in-entry: grid gap-y-2 (8px row gap).
 * - .fi-in-entry-label: text-sm (14/20px) font-medium, gray-950 / dark white.
 * - Inline label: >=sm 3-col grid, label 1 col, content spans 2, gap-x-4 (16px).
 * - Placeholder .fi-in-placeholder: text-sm gray-400 / dark gray-500.
 * - Content container: flex w-full items-center gap-x-3 (12px).
 *
 * INFERRED:
 * - Schema grid default gap-6 (24px) via schemas Grid component.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only.
 */

import { createContext, useContext, type ReactNode } from 'react';
import { getSemanticColorStyle } from '../primitives/colors';
import { Icon } from '../primitives/Icon';
import { Grid } from '../schemas/Grid';
import { resolveGridColProps } from '../schemas/gridUtils';
import { resolveVisibility, useSchema } from '../schemas/schema';
import type { ColumnsConfig } from '../schemas/types';
import {
  getAlignmentClass,
  resolveEntryLabel,
  type BaseEntryProps,
} from './types';

export const InfolistRecordContext =
  createContext<Record<string, unknown> | undefined>(undefined);

/** Record supplied to the enclosing <Infolist record={...}>, if any. */
export function useInfolistRecord(): Record<string, unknown> | undefined {
  return useContext(InfolistRecordContext);
}

/**
 * Entry state resolution (upstream Entry::getState reads the record by
 * entry name, dot paths traverse relations): an explicit value wins;
 * otherwise record[name] is used.
 */
export function useEntryState<T>(name: string | undefined, value: T): T {
  const record = useInfolistRecord();
  if (value !== undefined || !record || !name) return value;
  let current: unknown = record;
  for (const part of name.split('.')) {
    if (current === null || typeof current !== 'object') return value;
    current = (current as Record<string, unknown>)[part];
  }
  return current as T;
}

export interface InfolistProps {
  /** Record entries read their state from by name when no explicit
   *  value is given (upstream infolist ->record()); also available to
   *  custom children via useInfolistRecord(). */
  record?: Record<string, unknown>;
  /** Responsive column count (default 2, matching schemas Grid) */
  columns?: ColumnsConfig;
  /** Schema grid gap (default true = gap-6 / 24px INFERRED) */
  gap?: boolean;
  /** Dense gap (gap-3 / 12px) */
  dense?: boolean;
  className?: string;
  children: ReactNode;
}

export function Infolist({
  record,
  columns = 2,
  gap = true,
  dense = false,
  className = '',
  children,
}: InfolistProps) {
  return (
    <InfolistRecordContext.Provider value={record}>
      <Grid
        columns={columns}
        gap={gap}
        dense={dense}
        className={['fi-in-list', className].filter(Boolean).join(' ')}
      >
        {children}
      </Grid>
    </InfolistRecordContext.Provider>
  );
}

export interface EntryPlaceholderProps {
  children?: ReactNode;
  className?: string;
}

export function EntryPlaceholder({
  children = '—',
  className = '',
}: EntryPlaceholderProps) {
  return (
    <div className={['fi-in-placeholder', className].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}

export interface EntryShellProps extends BaseEntryProps {
  children: ReactNode;
}

export function EntryShell({
  id,
  name,
  label,
  hiddenLabel = false,
  disableLabel = false,
  inlineLabel = false,
  helperText,
  hint,
  hintIcon,
  hintColor = 'gray',
  actions,
  alignment,
  hidden,
  visible,
  columnSpan,
  columnStart,
  aboveLabel,
  belowLabel,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  beforeContent,
  afterContent,
  className = '',
  children,
}: EntryShellProps) {
  const schema = useSchema();
  const isVisible = resolveVisibility({
    hidden,
    visible,
    utilities: schema.utilities,
  });

  if (!isVisible) return null;

  const grid = resolveGridColProps({ columnSpan, columnStart });
  const resolvedLabel = resolveEntryLabel(name, label);
  const showLabel = !disableLabel && resolvedLabel !== undefined;
  const hasHint = hint !== undefined || hintIcon !== undefined;
  const hintStyle = hintColor !== 'gray' ? getSemanticColorStyle(hintColor, 'text') : undefined;

  return (
    <div
      id={id}
      className={[
        inlineLabel ? 'fi-in-entry-inline' : 'fi-in-entry',
        grid.hasGridPlacement ? 'fi-grid-col' : '',
        grid.className,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={grid.hasGridPlacement ? grid.style : undefined}
    >
      {(showLabel || hasHint || aboveLabel || belowLabel) && (
        <div className={['fi-in-entry-label-col grid gap-y-1', hiddenLabel && !hasHint && !aboveLabel && !belowLabel ? 'sr-only' : ''].filter(Boolean).join(' ')}>
          {aboveLabel}
          <div className="fi-in-entry-label-ctn">
            <div className="flex min-w-0 items-center gap-x-2">
              {beforeLabel}
              {showLabel && (
                <div className={['fi-in-entry-label', hiddenLabel ? 'sr-only' : ''].filter(Boolean).join(' ')}>
                  {resolvedLabel}
                </div>
              )}
              {afterLabel}
            </div>
            {hasHint && (
              <div
                className={['fi-in-entry-hint', hintStyle ? 'fi-color' : ''].filter(Boolean).join(' ')}
                style={hintStyle}
              >
                {hintIcon && <Icon name={hintIcon} size="sm" />}
                {hint && <span>{hint}</span>}
              </div>
            )}
          </div>
          {belowLabel}
        </div>
      )}

      <div className="fi-in-entry-content-col grid min-w-0 gap-y-1">
        {aboveContent}
        <div
          className={[
            'fi-in-entry-content-ctn',
            getAlignmentClass(alignment),
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {beforeContent}
          <div className="fi-in-entry-content">{children}</div>
          {afterContent}
          {actions && <div className="flex shrink-0 items-center gap-x-2">{actions}</div>}
        </div>
        {belowContent}
        {helperText && <div className="fi-in-entry-helper">{helperText}</div>}
      </div>
    </div>
  );
}
