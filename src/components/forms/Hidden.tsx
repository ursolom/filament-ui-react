/**
 * Hidden — FORM-024-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Hidden.php (35 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Non-visual state carrier rendered as a single <input type="hidden" class="fi-fo-hidden">.
 * - No FieldWrapper, no label, no visual chrome; columnSpan preset hidden in source.
 */

export interface HiddenProps {
  /** Field name / state path */
  name: string;
  /** Optional explicit id */
  id?: string;
  /** Scalar value serialized to input value */
  value: string | number | boolean | null | undefined;
}

export function Hidden({ name, id, value }: HiddenProps) {
  return (
    <input
      id={id}
      type="hidden"
      name={name}
      value={value === null || value === undefined ? '' : String(value)}
      className="fi-fo-hidden"
    />
  );
}
