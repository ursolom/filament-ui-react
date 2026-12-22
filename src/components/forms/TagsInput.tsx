/**
 * TagsInput — FORM-021-001
 *
 * Pinned source:
 * - packages/forms/src/Components/TagsInput.php (395 lines)
 * - packages/forms/resources/css/components/tags-input.css
 * - packages/forms/resources/js/components/tags-input.js
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-input-wrp with affixes + text input; tags ctn flex flex-wrap gap-1.5
 *   border-t gray-200/dark white/10 px-3 py-1.5 with primitive Badge (PRIM-003-001) per tag.
 * - Reorderable badge: cursor-move; label select-none.
 * - Disabled: badge delete buttons hidden, tags ctn border-t-0.
 *
 * Cursor contract:
 * - Reorderable tag badges: cursor-move.
 * - Suggestion dropdown items: cursor-pointer.
 *
 * INFERRED / TODO-VERIFY:
 * - Suggestion matching/keyboard rules and duplicate tag policy (spec §8 & §13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react & Badge (PRIM-003-001) only. Tokens only.
 */

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { FloatingPortal } from '../primitives/FloatingPortal';
import { Badge } from '../primitives/Badge';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import { InputWrapper } from '../primitives/InputWrapper';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface TagsInputProps extends BaseFieldProps {
  /** Controlled array of string tags */
  value: string[];
  /** Change callback */
  onChange: (value: string[]) => void;
  /** Separator character committing tags on type (default ',') */
  separator?: string;
  /** Additional keys committing the current input as a tag */
  splitKeys?: readonly string[];
  /** Optional autocomplete suggestions */
  suggestions?: readonly string[];
  /** Prefix rendered inside each tag badge */
  tagPrefix?: string;
  /** Suffix rendered inside each tag badge */
  tagSuffix?: string;
  /** Allow drag-reordering tags (cursor-move) */
  reorderable?: boolean;
  /** Semantic color for tag badges (default 'primary') */
  color?: FilamentColor;
  prefix?: ReactNode;
  suffix?: ReactNode;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  prefixIconColor?: FilamentColor;
  suffixIconColor?: FilamentColor;
  inlinePrefix?: boolean;
  inlineSuffix?: boolean;
  prefixActions?: ReactNode;
  suffixActions?: ReactNode;
  loading?: boolean;
}

export function TagsInput({
  id: providedId,
  name,
  value,
  onChange,
  separator = ',',
  splitKeys = [],
  suggestions,
  tagPrefix,
  tagSuffix,
  reorderable = false,
  color = 'primary',
  prefix,
  suffix,
  prefixIcon,
  suffixIcon,
  prefixIconColor,
  suffixIconColor,
  inlinePrefix = false,
  inlineSuffix = false,
  prefixActions,
  suffixActions,
  loading = false,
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
  required = false,
  markAsRequired,
  requiredDescription,
  disabled,
  disabledOn,
  readOnly = false,
  error,
  showAllValidationMessages,
  autofocus = false,
  placeholder,
  aboveLabel,
  belowLabel,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  beforeContent,
  afterContent,
  aboveErrorMessage,
  belowErrorMessage,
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
}: TagsInputProps) {
  const autoId = useId();
  const id = providedId ?? `fi-tags-${autoId}`;
  const schema = useSchema();
  const containerRef = useRef<HTMLDivElement>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [draft, setDraft] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!showSuggestions) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSuggestions]);

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const filteredSuggestions = useMemo(() => {
    if (!suggestions || suggestions.length === 0) return [];
    const needle = draft.trim().toLowerCase();
    return suggestions.filter(
      (item) =>
        !value.includes(item) &&
        (needle.length === 0 || item.toLowerCase().includes(needle))
    );
  }, [suggestions, draft, value]);

  const addTag = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || value.includes(trimmed)) return;
    onChange([...value, trimmed]);
  };

  const commitDraft = (raw: string) => {
    const parts = separator ? raw.split(separator) : [raw];
    const next = [...value];
    for (const part of parts) {
      const cleaned = part.trim();
      if (cleaned && !next.includes(cleaned)) {
        next.push(cleaned);
      }
    }
    if (next.length !== value.length) {
      onChange(next);
    }
    setDraft('');
  };

  const removeTag = (index: number) => {
    if (isDisabled || readOnly) return;
    onChange(value.filter((_, idx) => idx !== index));
  };

  const handleInputChange = (nextRaw: string) => {
    if (separator && nextRaw.includes(separator)) {
      commitDraft(nextRaw);
      return;
    }
    setDraft(nextRaw);
    if (suggestions && suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || splitKeys.includes(event.key)) {
      if (draft.trim().length > 0) {
        event.preventDefault();
        commitDraft(draft);
      }
    } else if (event.key === 'Escape') {
      setShowSuggestions(false);
    } else if (event.key === 'Backspace' && draft.length === 0 && value.length > 0) {
      removeTag(value.length - 1);
    }
  };

  const handleDragStart = (index: number) => {
    if (!reorderable || isDisabled || readOnly) return;
    setDragIndex(index);
  };

  const handleDrop = (targetIndex: number, event: DragEvent<HTMLSpanElement>) => {
    event.preventDefault();
    if (dragIndex === null || dragIndex === targetIndex || isDisabled || readOnly) {
      setDragIndex(null);
      return;
    }
    const next = [...value];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
    setDragIndex(null);
  };

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      helperText={helperText}
      hint={hint}
      hintIcon={hintIcon}
      hintIconTooltip={hintIconTooltip}
      hintColor={hintColor}
      hintActions={hintActions}
      required={required}
      markAsRequired={markAsRequired}
      requiredDescription={requiredDescription}
      disabled={isDisabled}
      error={error}
      showAllValidationMessages={showAllValidationMessages}
      aboveLabel={aboveLabel}
      belowLabel={belowLabel}
      beforeLabel={beforeLabel}
      afterLabel={afterLabel}
      aboveContent={aboveContent}
      belowContent={belowContent}
      beforeContent={beforeContent}
      afterContent={afterContent}
      aboveErrorMessage={aboveErrorMessage}
      belowErrorMessage={belowErrorMessage}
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
      <div ref={containerRef} className="fi-fo-tags-input">
        <InputWrapper
          prefix={prefix}
          suffix={suffix}
          prefixIcon={prefixIcon}
          suffixIcon={suffixIcon}
          prefixIconColor={prefixIconColor}
          suffixIconColor={suffixIconColor}
          inlinePrefix={inlinePrefix}
          inlineSuffix={inlineSuffix}
          prefixActions={prefixActions}
          suffixActions={suffixActions}
          valid={!hasErrors}
          disabled={isDisabled}
          loading={loading}
        >
          <div className="w-full">
            <input
              id={id}
              name={name}
              type="text"
              value={draft}
              disabled={isDisabled}
              readOnly={readOnly}
              autoFocus={autofocus}
              placeholder={placeholder}
              aria-invalid={hasErrors ? true : undefined}
              aria-describedby={describedBy}
              onFocus={() => {
                if (suggestions && suggestions.length > 0 && !isDisabled && !readOnly) {
                  setShowSuggestions(true);
                }
              }}
              onChange={(event) => handleInputChange(event.target.value)}
              onKeyDown={handleKeyDown}
              className="fi-input"
            />

            {value.length > 0 && (
              <div
                className={`fi-fo-tags-input-tags-ctn ${isDisabled ? 'fi-disabled' : ''}`.trim()}
              >
                {value.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    draggable={reorderable && !isDisabled && !readOnly}
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={(event) => {
                      if (reorderable && !isDisabled && !readOnly) {
                        event.preventDefault();
                      }
                    }}
                    onDrop={(event) => handleDrop(idx, event)}
                    onDragEnd={() => setDragIndex(null)}
                    className={
                      reorderable && !isDisabled && !readOnly
                        ? 'fi-fo-tags-input-tag-reorderable'
                        : undefined
                    }
                  >
                    <Badge
                      color={color}
                      size="sm"
                      onDelete={!isDisabled && !readOnly ? () => removeTag(idx) : undefined}
                      deleteLabel={`Remove ${tag}`}
                    >
                      <span className="fi-fo-tags-input-tag-label">
                        {tagPrefix}
                        {tag}
                        {tagSuffix}
                      </span>
                    </Badge>
                  </span>
                ))}
              </div>
            )}
          </div>
        </InputWrapper>

        {showSuggestions && filteredSuggestions.length > 0 && !isDisabled && !readOnly && (
          <FloatingPortal anchorRef={containerRef} matchWidth offset={4} className="fi-fo-tags-input">
          <div className="fi-fo-tags-input-suggestions" role="listbox">
            {filteredSuggestions.map((option) => (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  addTag(option);
                  setDraft('');
                  setShowSuggestions(false);
                }}
                className="fi-fo-tags-input-suggestion-option"
              >
                {option}
              </button>
            ))}
          </div>
          </FloatingPortal>
        )}
      </div>
    </FieldWrapper>
  );
}
