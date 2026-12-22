/**
 * Action — ACTION-001 (+ ACTION-000 modal host)
 *
 * One renderer for every trigger variant (button default / icon-button /
 * link / badge / grouped) and one modal host implementing the ACTION-000 §8
 * lifecycle: mount (fillForm) → confirmation/form modal → validate → before
 * → handler → after → success/failure notification → close.
 * Cursor contract: clickable triggers pointer (shared primitives), disabled
 * default, processing wait on submit.
 *
 * Deprecated aliases are variants, not components (ACTION-000 §4):
 * - ButtonAction ACTION-005 → buttonAction() factory (variant 'button')
 * - IconButtonAction ACTION-006 → iconButtonAction() (variant 'icon-button')
 * - LinkAction ACTION-007 → no class exists in source; linkAction() sets
 *   variant 'link'. TODO-VERIFY: none — absence verified at pinned SHA.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  DropdownListItem,
  IconButton,
  Link,
  Modal,
} from '../primitives';
import { useNotifications } from '../notifications';
import {
  isActionVisible,
  resolveActionIcon,
  resolveActionLabel,
  resolveFlag,
  type ActionDef,
  type ActionFormErrors,
  type ActionFormValues,
  runActionRequest,
} from './types';

/** Toasts are optional: actions still run without a NotificationProvider. */
function useOptionalNotifications() {
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useNotifications();
  } catch {
    return null;
  }
}

function matchesKeyBinding(event: KeyboardEvent, binding: string): boolean {
  const parts = binding.toLowerCase().split('+');
  const key = parts[parts.length - 1];
  const mod = parts.includes('mod');
  const shift = parts.includes('shift');
  const alt = parts.includes('alt');
  if (mod && !(event.metaKey || event.ctrlKey)) return false;
  if (shift !== event.shiftKey) return false;
  if (alt !== event.altKey) return false;
  return event.key.toLowerCase() === key;
}

export interface ActionRendererProps<Row = unknown> {
  def: ActionDef<Row>;
  record?: Row;
  records?: Row[];
  selectedIds?: string[];
  arguments?: Record<string, unknown>;
  /** Force grouped (dropdown item) rendering inside ActionGroup. */
  grouped?: boolean;
  /**
   * Render only the modal host, no trigger. ActionGroup uses this to
   * keep modal actions mounted outside the dropdown panel — otherwise
   * closing the dropdown unmounts the panel and the modal with it.
   */
  hideTrigger?: boolean;
  /** Controlled modal open state (with hideTrigger, driven by host). */
  modalOpen?: boolean;
  onModalOpenChange?: (open: boolean) => void;
  className?: string;
}

export function ActionRenderer<Row = unknown>({
  def,
  record,
  records,
  selectedIds,
  arguments: actionArguments,
  grouped = false,
  hideTrigger = false,
  modalOpen: controlledModalOpen,
  onModalOpenChange,
  className = '',
}: ActionRendererProps<Row>) {
  const notifications = useOptionalNotifications();
  const [uncontrolledModalOpen, setUncontrolledModalOpen] = useState(false);
  const modalOpen = controlledModalOpen ?? uncontrolledModalOpen;
  const setModalOpen = useCallback(
    (open: boolean) => {
      if (controlledModalOpen === undefined) setUncontrolledModalOpen(open);
      onModalOpenChange?.(open);
    },
    [controlledModalOpen, onModalOpenChange]
  );
  const [data, setDataState] = useState<ActionFormValues>({});
  const [errors, setErrors] = useState<ActionFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [processing, setProcessing] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const disabled = resolveFlag(def.disabled, record);
  const variant = grouped ? 'grouped' : (def.variant ?? 'button');
  const needsModal = Boolean(
    def.requiresConfirmation || def.form || def.modal
  );

  const setData = useCallback((patch: ActionFormValues) => {
    setDataState((prev) => ({ ...prev, ...patch }));
  }, []);

  const run = useCallback(
    async (
      formData: ActionFormValues,
      options?: { keepOpen?: boolean }
    ): Promise<boolean> => {
      const ctx = {
        record,
        records,
        selectedIds,
        arguments: actionArguments,
        data: formData,
      };
      setSubmitting(true);
      try {
        await def.before?.(ctx);
        if (def.request) await runActionRequest(def.request, ctx);
        await def.onRun?.(ctx);
        await def.after?.(ctx);
        if (def.successNotificationTitle) {
          notifications?.toast({
            title: def.successNotificationTitle,
            body: def.successNotificationBody,
            status: 'success',
          });
        }
        if (def.deselectAfterCompletion) def.onDeselect?.();
        if (!options?.keepOpen) setModalOpen(false);
        return true;
      } catch (error) {
        notifications?.toast({
          title: def.failureNotificationTitle ?? 'Action failed',
          body:
            def.failureNotificationBody ??
            (error instanceof Error ? error.message : undefined),
          status: 'danger',
        });
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [def, record, records, selectedIds, actionArguments, notifications]
  );

  const submit = useCallback(
    async (options?: { keepOpen?: boolean }): Promise<boolean> => {
      const validationErrors = def.validate?.(data, record);
      if (validationErrors && Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return false;
      }
      setErrors({});
      return run(data, options);
    },
    [def, data, record, run]
  );

  const activate = useCallback(async () => {
    if (disabled || processing) return;
    if (needsModal) {
      const filled =
        typeof def.fillForm === 'function'
          ? def.fillForm(record)
          : (def.fillForm ?? {});
      setDataState(filled);
      setErrors({});
      setModalOpen(true);
      return;
    }
    setProcessing(true);
    try {
      await run({});
    } finally {
      setProcessing(false);
    }
  }, [def, disabled, processing, needsModal, record, run]);

  // Externally opened modal (hideTrigger host): fill like activate().
  const wasModalOpen = useRef(false);
  useEffect(() => {
    if (modalOpen && !wasModalOpen.current) {
      const filled =
        typeof def.fillForm === 'function'
          ? def.fillForm(record)
          : (def.fillForm ?? {});
      setDataState(filled);
      setErrors({});
    }
    wasModalOpen.current = modalOpen;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen]);

  useEffect(() => {
    if (!def.keyBinding) return;
    const binding = def.keyBinding;
    const handler = (event: KeyboardEvent) => {
      if (matchesKeyBinding(event, binding)) {
        event.preventDefault();
        void activate();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [def.keyBinding, activate]);

  if (!isActionVisible(def, record)) return null;

  const href =
    typeof def.href === 'function' ? def.href(record) : def.href;
  const label = resolveActionLabel(def, record);
  const icon = grouped
    ? (def.groupedIcon ?? resolveActionIcon(def, record))
    : (def.tableIcon ?? resolveActionIcon(def, record));
  const modal = def.modal ?? {};
  const submitLabel =
    modal.submitLabel ?? (def.requiresConfirmation ? 'Confirm' : 'Submit');
  const cancelLabel =
    modal.cancelLabel ?? (modal.hideSubmit ? 'Close' : 'Cancel');
  // CanOpenModal defaults (pinned source): width md for confirmation, 4xl
  // otherwise; alignment center for confirmation or xs/sm width, else
  // start; footer actions center for confirmation, else start; confirmation
  // icon is outlined exclamation-triangle; submit color gray -> primary.
  const modalWidth =
    modal.width ?? (def.requiresConfirmation ? 'md' : '4xl');
  const modalAlignment =
    modal.alignment ??
    (def.requiresConfirmation || modalWidth === 'xs' || modalWidth === 'sm'
      ? 'center'
      : 'start');
  const modalFooterAlignment =
    modal.footerActionsAlignment ??
    (def.requiresConfirmation ? 'center' : 'start');
  const modalIcon =
    modal.icon ??
    (def.requiresConfirmation ? 'o-exclamation-triangle' : undefined);
  const modalDescription =
    modal.description ??
    (def.requiresConfirmation
      ? 'Are you sure you would like to do this?'
      : undefined);
  const resolvedColor =
    typeof def.color === 'function' ? def.color(record) : def.color;
  const submitColor =
    !resolvedColor || resolvedColor === 'gray' ? 'primary' : resolvedColor;

  const trigger = (() => {
    switch (variant) {
      case 'grouped':
        // href actions (Edit/View in a row dropdown) must render as
        // anchors: DropdownListItem supports href, and the shell
        // intercepts internal anchors for SPA navigation. Rendering
        // a plain button here made grouped Edit/View dead clicks
        // (activate() has no onRun to run for href-only actions).
        return href ? (
          <DropdownListItem
            icon={icon}
            color={resolvedColor ?? 'gray'}
            disabled={disabled}
            badge={def.badge}
            badgeColor={def.badgeColor}
            loading={processing}
            href={href}
            target={def.openInNewTab ? '_blank' : undefined}
            rel={def.openInNewTab ? 'noreferrer' : undefined}
          >
            {label}
          </DropdownListItem>
        ) : (
          <DropdownListItem
            icon={icon}
            color={resolvedColor ?? 'gray'}
            disabled={disabled}
            badge={def.badge}
            badgeColor={def.badgeColor}
            loading={processing}
            onClick={() => void activate()}
          >
            {label}
          </DropdownListItem>
        );
      case 'icon-button':
        return (
          <IconButton
            icon={icon ?? 'o-bolt'}
            label={label}
            color={resolvedColor ?? 'gray'}
            size={def.size ?? 'md'}
            disabled={disabled}
            loading={processing}
            tooltip={def.tooltip ?? label}
            badge={def.badge}
            href={href}
            target={def.openInNewTab ? '_blank' : undefined}
            onClick={
              href ? undefined : () => void activate()
            }
            className={className}
          />
        );
      case 'link':
        return (
          <Link
            color={resolvedColor ?? 'primary'}
            size={def.size ?? 'md'}
            icon={icon}
            disabled={disabled}
            loading={processing}
            tooltip={def.tooltip}
            badge={def.badge}
            href={href}
            target={def.openInNewTab ? '_blank' : undefined}
            onClick={href ? undefined : () => void activate()}
            className={className}
          >
            {label}
          </Link>
        );
      case 'badge':
        return (
          <Badge
            tag={href ? 'a' : 'button'}
            color={resolvedColor ?? 'primary'}
            size={
              def.size === 'xs' || def.size === 'sm' ? def.size : 'md'
            }
            icon={icon}
            disabled={disabled}
            loading={processing}
            tooltip={def.tooltip}
            href={href}
            target={def.openInNewTab ? '_blank' : undefined}
            onClick={href ? undefined : () => void activate()}
            className={className}
          >
            {label}
          </Badge>
        );
      default:
        return (
          <Button
            color={resolvedColor ?? 'primary'}
            outlined={def.outlined}
            size={def.size ?? 'md'}
            icon={icon}
            disabled={disabled}
            processing={processing}
            tooltip={def.tooltip}
            badge={def.badge}
            badgeColor={def.badgeColor}
            href={href}
            target={def.openInNewTab ? '_blank' : undefined}
            onClick={href ? undefined : () => void activate()}
            className={className}
          >
            {label}
          </Button>
        );
    }
  })();

  return (
    <>
      {!hideTrigger && (
        <span ref={triggerRef} className="fi-action-trigger contents">
          {trigger}
        </span>
      )}
      {needsModal && (
        <Modal
          open={modalOpen}
          onClose={() => {
            if (!submitting) setModalOpen(false);
          }}
          width={modalWidth}
          slideOver={modal.slideOver}
          slideOverPosition={modal.slideOverPosition}
          alignment={modalAlignment}
          footerActionsAlignment={modalFooterAlignment}
          stickyHeader={modal.stickyHeader}
          stickyFooter={modal.stickyFooter}
          closeButton={modal.closeButton}
          heading={modal.heading ?? label}
          description={modalDescription}
          eyebrow={modal.eyebrow}
          icon={modalIcon}
          iconColor={modal.iconColor ?? resolvedColor ?? 'primary'}
          alert={def.requiresConfirmation}
          closeByClickingAway={modal.closeByClickingAway ?? true}
          closeByEscaping={modal.closeByEscaping ?? true}
          footer={
            <>
              {/* Source order: array_reverse([submit, ...extra, cancel])
                  => cancel, extra (reversed), submit. */}
              <Button
                color="gray"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
              >
                {cancelLabel}
              </Button>
              {[...(modal.extraActions ?? [])].reverse().map((extra) => (
                <Button
                  key={extra.name}
                  color={extra.color ?? 'gray'}
                  outlined={extra.outlined}
                  icon={extra.icon}
                  disabled={submitting}
                  onClick={() =>
                    void extra.onClick({
                      data,
                      record,
                      submit,
                      close: () => setModalOpen(false),
                    })
                  }
                >
                  {extra.label}
                </Button>
              ))}
              {!modal.hideSubmit && (
                <Button
                  color={submitColor}
                  processing={submitting}
                  onClick={() => void submit()}
                >
                  {submitLabel}
                </Button>
              )}
            </>
          }
        >
          {def.form?.({
            record,
            records,
            selectedIds,
            arguments: actionArguments,
            data,
            setData,
            errors,
            submitting,
          })}
        </Modal>
      )}
    </>
  );
}

/** Convenience component form of ACTION-001. */
export function Action<Row = unknown>(props: ActionRendererProps<Row>) {
  return <ActionRenderer {...props} />;
}

/** ACTION-005 ButtonAction (deprecated alias) — variant factory only. */
export function buttonAction<Row = unknown>(
  def: ActionDef<Row>
): ActionDef<Row> {
  return { ...def, variant: 'button' };
}

/** ACTION-006 IconButtonAction (deprecated alias) — variant factory only. */
export function iconButtonAction<Row = unknown>(
  def: ActionDef<Row>
): ActionDef<Row> {
  return { ...def, variant: 'icon-button' };
}

/**
 * ACTION-007 LinkAction — no such class in source (verified); link variant.
 * TODO-VERIFY: none for existence; icon position defaults per link spec.
 */
export function linkAction<Row = unknown>(
  def: ActionDef<Row>
): ActionDef<Row> {
  return { ...def, variant: 'link' };
}
