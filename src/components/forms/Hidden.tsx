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

import { useSchema } from '../schemas/schema';

export interface HiddenProps {
  /** Field name / state path */
  name: string;
  /** Optional explicit id */
  id?: string;
  /** Scalar value serialized to input value; omit to read schema state by name */
  value?: string | number | boolean | null | undefined;
  /** Initial value when schema-bound and state is empty */
  defaultValue?: string | number | boolean | null;
}

export function Hidden({ name, id, value, defaultValue }: HiddenProps) {
  const schema = useSchema();
  const stored = schema.bound ? schema.get(name) : undefined;
  const resolved =
    value !== undefined
      ? value
      : stored !== undefined
        ? (stored as string | number | boolean | null)
        : defaultValue;
  return (
    <input
      id={id}
      type="hidden"
      name={name}
      value={resolved === null || resolved === undefined ? '' : String(resolved)}
      className="fi-fo-hidden"
    />
  );
}
