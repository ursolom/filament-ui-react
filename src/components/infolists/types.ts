/**
 * Infolists Shared Types & Utilities — INFO-001
 *
 * Source:
 * - packages/infolists/src/Components/Entry.php
 * - packages/infolists/resources/css/components/entry.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Read-only schema entries; isDehydrated() false.
 * - Default placeholder behavior for null/empty state.
 * - Slot positions: aboveLabel, belowLabel, beforeLabel, afterLabel,
 *   aboveContent, belowContent, beforeContent, afterContent.
 *
 * Tokens only. No window.alert/window.open.
 */

import type { ReactNode } from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import type { ColumnSpan, ColumnStart } from '../schemas/types';

export type EntryAlignment = 'start' | 'center' | 'end' | 'justify';

export interface EntrySlotsProps {
  aboveLabel?: ReactNode;
  belowLabel?: ReactNode;
  beforeLabel?: ReactNode;
  afterLabel?: ReactNode;
  aboveContent?: ReactNode;
  belowContent?: ReactNode;
  beforeContent?: ReactNode;
  afterContent?: ReactNode;
}

export interface BaseEntryProps extends EntrySlotsProps {
  id?: string;
  /** Optional record attribute name used to derive default label */
  name?: string;
  /** Explicit entry label */
  label?: ReactNode;
  /** Hide label visually while keeping accessible name */
  hiddenLabel?: boolean;
  /** Omit label element completely */
  disableLabel?: boolean;
  /** Inline 3-column layout >= sm (label 1 col, content spans 2) */
  inlineLabel?: boolean;
  /** Placeholder rendered when value is null/empty (default '—') */
  placeholder?: ReactNode;
  /** Helper text below content */
  helperText?: ReactNode;
  /** Hint displayed beside label */
  hint?: ReactNode;
  /** Hint icon (Heroicon name) */
  hintIcon?: IconName;
  /** Semantic hint color */
  hintColor?: FilamentColor;
  /** Optional entry actions rendered near the content/label */
  actions?: ReactNode;
  /** Horizontal alignment helper */
  alignment?: EntryAlignment;
  /** Visibility control */
  hidden?: boolean;
  visible?: boolean;
  /** Schema grid placement */
  columnSpan?: ColumnSpan | 'full';
  columnStart?: ColumnStart;
  className?: string;
}

export function resolveEntryLabel(name?: string, label?: ReactNode): ReactNode {
  if (label !== undefined) return label;
  if (!name) return undefined;
  return name
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function isEmptyEntryValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value as Record<string, unknown>).length === 0;
  return false;
}

export function getAlignmentClass(alignment?: EntryAlignment): string {
  switch (alignment) {
    case 'center':
      return 'justify-center text-center';
    case 'end':
      return 'justify-end text-end';
    case 'justify':
      return 'justify-between text-justify';
    case 'start':
    default:
      return 'justify-start text-start';
  }
}

/**
 * Copies text to clipboard safely without alert fallbacks.
 * Returns true when the write succeeded.
 */
export async function copyEntryText(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    }
  } catch {
    return false;
  }
  return false;
}
