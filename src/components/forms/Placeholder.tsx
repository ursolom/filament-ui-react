/**
 * Placeholder — FORM-029-001 (Deprecated)
 *
 * Pinned source:
 * - packages/forms/src/Components/Placeholder.php (26 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Deprecated read-only labelled content display inside a form.
 * - Extends infolists TextEntry; content() aliases state().
 * - No editable input control.
 *
 * @deprecated Use Text (SCHEMA-015-001) / TextEntry with state() instead.
 */

import { useId, type ReactNode } from 'react';
import { FieldWrapper } from './FieldWrapper';
import type { BaseFieldProps } from './types';

export interface PlaceholderProps
  extends Omit<
    BaseFieldProps,
    'placeholder' | 'readOnly' | 'required' | 'markAsRequired' | 'error' | 'showAllValidationMessages'
  > {
  /** Read-only content rendered inside the labelled field slot */
  content: ReactNode;
}

/**
 * @deprecated Use schema Text / TextEntry with `content` / `state` instead (FORM-029-001).
 */
export function Placeholder({
  id: providedId,
  name,
  content,
  label,
  hiddenLabel,
  disableLabel,
  inlineLabel,
  helperText,
  hint,
  hintIcon,
  hintIconTooltip,
  hintColor,
  hintActions,
  aboveLabel,
  belowLabel,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  beforeContent,
  afterContent,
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
  className = '',
}: PlaceholderProps) {
  const autoId = useId();
  const id = providedId ?? `fi-field-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${autoId}`;

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      labelTag="span"
      plain
      helperText={helperText}
      hint={hint}
      hintIcon={hintIcon}
      hintIconTooltip={hintIconTooltip}
      hintColor={hintColor}
      hintActions={hintActions}
      aboveLabel={aboveLabel}
      belowLabel={belowLabel}
      beforeLabel={beforeLabel}
      afterLabel={afterLabel}
      aboveContent={aboveContent}
      belowContent={belowContent}
      beforeContent={beforeContent}
      afterContent={afterContent}
      hidden={hidden}
      visible={visible}
      hiddenOn={hiddenOn}
      visibleOn={visibleOn}
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
      className={className}
    >
      <div className="fi-fo-placeholder">{content}</div>
    </FieldWrapper>
  );
}
