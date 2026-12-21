/**
 * RelationshipRepeater — FORM-018-001 (Deprecated alias)
 *
 * Pinned source:
 * - packages/forms/src/Components/RelationshipRepeater.php (19 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - @deprecated: 'Use Repeater with the relationship() method instead.'
 * - Identical structure and styling to Repeater (FORM-017-001).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 */

import { Repeater, type RepeaterItemRecord, type RepeaterProps } from './Repeater';

export type RelationshipRepeaterProps<T extends RepeaterItemRecord = RepeaterItemRecord> =
  RepeaterProps<T>;

/** @deprecated Use `Repeater` with the `relationship` prop instead. */
export function RelationshipRepeater<T extends RepeaterItemRecord = RepeaterItemRecord>(
  props: RelationshipRepeaterProps<T>
) {
  return <Repeater {...props} relationship={props.relationship ?? 'relationship'} />;
}
