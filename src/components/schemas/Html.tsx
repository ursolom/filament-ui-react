/**
 * Html — SCHEMA-019-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Html.php (48 lines)
 *
 * SECURITY BOUNDARY — TRUSTED DEVELOPER-AUTHORED HTML ONLY:
 * - Never pass untrusted or user-supplied HTML strings into this component.
 * - Uses React dangerouslySetInnerHTML verbatim with zero sanitization, mirroring
 *   Filament's Htmlable escape hatch. Prefer <View> or ReactNode children in new code.
 *
 * Verified against pinned 5a081a5:
 * - Verified (Html.php toEmbeddedHtml): NO wrapper — content/Htmlable returned as-is.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export interface SchemaHtmlProps extends Omit<SchemaComponentBaseProps, 'children'> {
  /**
   * Trusted, developer-authored HTML string (or state-derived callback).
   * Do NOT supply unsanitized user input.
   */
  content: string | ((utils: ReturnType<typeof useSchema>['utilities']) => string);
}

export function Html({
  id,
  className = '',
  content,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
}: SchemaHtmlProps) {
  const { utilities } = useSchema();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities,
  });

  if (!isVisible) {
    return null;
  }

  const rawHtml = typeof content === 'function' ? content(utilities) : content;

  return (
    <MaybeSchemaCol
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
    >
      <div
        id={id}
        className={`contents ${className}`.trim()}
        // TRUSTED DEVELOPER-AUTHORED HTML ONLY (SCHEMA-019-001)
        dangerouslySetInnerHTML={{ __html: rawHtml }}
      />
    </MaybeSchemaCol>
  );
}
