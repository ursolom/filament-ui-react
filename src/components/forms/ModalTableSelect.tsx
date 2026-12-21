/**
 * ModalTableSelect — FORM-027-001
 *
 * Pinned source:
 * - packages/forms/src/Components/ModalTableSelect.php (1053 lines)
 * - packages/forms/resources/css/components/modal-table-select.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Single: flex items-start gap-x-3 leading-5 (label/placeholder + action button).
 * - Multiple: grid gap-2, badges ctn flex flex-wrap gap-1.5 (badge / badgeColor variants).
 * - Placeholder: text-gray-400 dark:text-gray-500.
 *
 * PLACEHOLDER CONTRACT (aligns with EmbeddedTable SCHEMA-013-001):
 * - Opens primitive Modal (PRIM-024-001) displaying `renderTable` when provided, or a
 *   documented Callout placeholder contract when omitted (no invented table behavior).
 *
 * INFERRED / TODO-VERIFY:
 * - Modal width ('4xl'), staged confirm flow, table selection UX, and label resolution
 *   are INFERRED / TODO-VERIFY per spec §8 & §13.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react & Badge/Button/Callout/Modal primitives only. Tokens only.
 */

import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../primitives/Badge';
import { Button } from '../primitives/Button';
import { Callout } from '../primitives/Callout';
import type { FilamentColor } from '../primitives/colors';
import { Modal } from '../primitives/Modal';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps, type FieldKey } from './types';

export interface ModalTableSelectRenderContext {
  selectedKeys: FieldKey[];
  onChangeSelection: (keys: FieldKey[]) => void;
  multiple: boolean;
  maxItems?: number;
}

export interface ModalTableSelectProps extends Omit<BaseFieldProps, 'readOnly'> {
  /** Controlled single key or array of keys */
  value: FieldKey | FieldKey[] | null;
  /** Change callback */
  onChange: (value: FieldKey | FieldKey[] | null) => void;
  /** Allow selecting multiple records */
  multiple?: boolean;
  /** Optional max selection cap in multiple mode */
  maxItems?: number;
  /** Label lookup map for selected record keys */
  selectedLabels?: Record<FieldKey, string>;
  /** Render selected values as badges (default true in multiple mode) */
  badge?: boolean;
  /** Semantic color for badges (default 'primary') */
  badgeColor?: FilamentColor;
  /** Label for the trigger action button (default 'Select') */
  actionLabel?: string;
  /** Heading for the modal dialog */
  modalHeading?: string;
  /** Optional table engine renderer inside the modal (placeholder Callout when omitted) */
  renderTable?: (ctx: ModalTableSelectRenderContext) => ReactNode;
  /** Optional table identifier for placeholder messaging */
  tableName?: string;
}

export function ModalTableSelect({
  id: providedId,
  name,
  value,
  onChange,
  multiple = false,
  maxItems,
  selectedLabels = {},
  badge,
  badgeColor = 'primary',
  actionLabel = 'Select',
  modalHeading = 'Select record',
  renderTable,
  tableName,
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
  error,
  showAllValidationMessages,
  placeholder = 'None selected',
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
}: ModalTableSelectProps) {
  const autoId = useId();
  const id = providedId ?? `fi-modal-table-select-${autoId}`;
  const schema = useSchema();

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [open, setOpen] = useState(false);
  const [stagedKeys, setStagedKeys] = useState<FieldKey[]>([]);

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const selectedKeys: FieldKey[] = Array.isArray(value)
    ? value
    : value !== null && value !== undefined
      ? [value]
      : [];

  const useBadges = badge ?? multiple;

  const openModal = () => {
    if (isDisabled) return;
    setStagedKeys(selectedKeys);
    setOpen(true);
  };

  const confirmSelection = () => {
    if (multiple) {
      const limited = maxItems !== undefined ? stagedKeys.slice(0, maxItems) : stagedKeys;
      onChange(limited);
    } else {
      onChange(stagedKeys[0] ?? null);
    }
    setOpen(false);
  };

  const removeKey = (key: FieldKey) => {
    if (isDisabled) return;
    if (multiple) {
      onChange(selectedKeys.filter((entry) => entry !== key));
    } else {
      onChange(null);
    }
  };

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      labelTag="span"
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
      <div
        id={id}
        aria-invalid={hasErrors ? true : undefined}
        aria-describedby={describedBy}
        className="fi-fo-modal-table-select"
      >
        {multiple ? (
          <>
            {selectedKeys.length > 0 ? (
              <div className="fi-fo-modal-table-select-badges-ctn">
                {selectedKeys.map((key) =>
                  useBadges ? (
                    <Badge
                      key={String(key)}
                      size="sm"
                      color={badgeColor}
                      onDelete={!isDisabled ? () => removeKey(key) : undefined}
                      deleteLabel={`Remove ${selectedLabels[key] ?? String(key)}`}
                    >
                      {selectedLabels[key] ?? String(key)}
                    </Badge>
                  ) : (
                    <span
                      key={String(key)}
                      className="text-sm text-gray-950 dark:text-white"
                    >
                      {selectedLabels[key] ?? String(key)}
                    </span>
                  )
                )}
              </div>
            ) : (
              <span className="fi-fo-modal-table-select-placeholder">{placeholder}</span>
            )}

            <div>
              <Button
                color="gray"
                outlined
                size="sm"
                disabled={isDisabled}
                onClick={openModal}
              >
                {actionLabel}
              </Button>
            </div>
          </>
        ) : (
          <div className="fi-fo-modal-table-select-single">
            <div className="min-w-0 flex-1">
              {selectedKeys.length > 0 ? (
                useBadges ? (
                  <Badge
                    size="sm"
                    color={badgeColor}
                    onDelete={!isDisabled ? () => removeKey(selectedKeys[0]) : undefined}
                    deleteLabel={`Remove ${selectedLabels[selectedKeys[0]] ?? String(selectedKeys[0])}`}
                  >
                    {selectedLabels[selectedKeys[0]] ?? String(selectedKeys[0])}
                  </Badge>
                ) : (
                  <span className="text-sm text-gray-950 dark:text-white">
                    {selectedLabels[selectedKeys[0]] ?? String(selectedKeys[0])}
                  </span>
                )
              ) : (
                <span className="fi-fo-modal-table-select-placeholder">{placeholder}</span>
              )}
            </div>

            <Button
              color="gray"
              outlined
              size="sm"
              disabled={isDisabled}
              onClick={openModal}
            >
              {actionLabel}
            </Button>
          </div>
        )}

        <Modal
          open={open}
          onClose={() => setOpen(false)}
          width="4xl"
          heading={modalHeading}
          footer={
            <div className="flex items-center justify-end gap-2">
              <Button color="gray" outlined size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button color="primary" size="sm" onClick={confirmSelection}>
                Confirm selection
              </Button>
            </div>
          }
        >
          {renderTable ? (
            renderTable({
              selectedKeys: stagedKeys,
              onChangeSelection: setStagedKeys,
              multiple,
              maxItems,
            })
          ) : (
            <Callout
              color="warning"
              icon="o-table-cells"
              heading={
                tableName
                  ? `ModalTableSelect placeholder: "${tableName}"`
                  : 'ModalTableSelect placeholder contract'
              }
              description="Mount point only — tables engine is not implemented yet. Provide a renderTable slot prop to populate selectable records inside this modal (TODO-VERIFY modal size & selection UX)."
            />
          )}
        </Modal>
      </div>
    </FieldWrapper>
  );
}
