/**
 * Phase 3 — Infolists Barrel Exports (9/9)
 *
 * Citations:
 * - INFO-001 Infolist & EntryShell (infolist-overview.md)
 * - INFO-002 TextEntry             (text-entry.md)
 * - INFO-003 IconEntry             (icon-entry.md)
 * - INFO-004 ImageEntry            (image-entry.md)
 * - INFO-005 ColorEntry            (color-entry.md)
 * - INFO-006 CodeEntry             (code-entry.md)
 * - INFO-007 KeyValueEntry         (key-value-entry.md)
 * - INFO-008 RepeatableEntry       (repeatable-entry.md)
 * - INFO-009 ViewEntry             (view-entry.md)
 */

// Register this category's Heroicons (tree-shakeable named imports).
import './icon-registry';


export {
  EntryPlaceholder,
  EntryShell,
  Infolist,
  type EntryPlaceholderProps,
  type EntryShellProps,
  type InfolistProps,
} from './EntryShell';

export {
  TextEntry,
  type TextEntryFontFamily,
  type TextEntryProps,
  type TextEntrySize,
  type TextEntryValue,
  type TextEntryWeight,
} from './TextEntry';

export {
  IconEntry,
  type IconEntryProps,
  type IconEntryValue,
} from './IconEntry';

export {
  ImageEntry,
  type ImageEntryOverlap,
  type ImageEntryProps,
  type ImageEntryRing,
} from './ImageEntry';

export { ColorEntry, type ColorEntryProps } from './ColorEntry';
export { CodeEntry, type CodeEntryProps } from './CodeEntry';
export { KeyValueEntry, type KeyValueEntryProps } from './KeyValueEntry';

export {
  RepeatableEntry,
  type RepeatableEntryProps,
  type RepeatableEntryTableColumn,
} from './RepeatableEntry';

export {
  ViewEntry,
  type ViewEntryProps,
  type ViewEntryRenderContext,
} from './ViewEntry';

export {
  copyEntryText,
  getAlignmentClass,
  isEmptyEntryValue,
  resolveEntryLabel,
  type BaseEntryProps,
  type EntryAlignment,
  type EntrySlotsProps,
} from './types';
