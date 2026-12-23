/**
 * Actions system — ACTION-000 (overview) / ACTION-001 (Action)
 *
 * Spec: 03-components/actions/ACTION_OVERVIEW.md + action.md
 * Source: packages/actions/src/Action.php (view constants BUTTON_VIEW default,
 * ICON_BUTTON_VIEW, LINK_VIEW, BADGE_VIEW, GROUPED_VIEW), Concerns/*
 * (CanOpenModal, CanRequireConfirmation, CanBeAuthorized, CanNotify,
 * HasLifecycleHooks, CanBeMounted, HasKeyBindings, ...).
 *
 * React translation per ACTION-000 §10: actions as data (ActionDef) + one
 * ActionRenderer + one ActionModal host. Prebuilt actions are factory
 * functions returning ActionDef presets — never separate UI primitives.
 * Deprecated ButtonAction (ACTION-005) / IconButtonAction (ACTION-006) and
 * the non-existent LinkAction class (ACTION-007) are variants only.
 */

import type { ReactNode } from 'react';
import {
  adapterFetch,
  fillUrlTemplate,
  resolveAdapterHeaders,
  type AdapterHeaders,
} from '../../adapters';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import type { ModalWidth } from '../primitives/Modal';

export type ActionColor<Row = unknown> =
  | FilamentColor
  | ((record: Row | undefined) => FilamentColor | undefined);
export type ActionSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ActionVariant =
  | 'button'
  | 'icon-button'
  | 'link'
  | 'badge'
  | 'grouped';

export type ActionFormValues = Record<string, unknown>;
export type ActionFormErrors = Record<string, string | string[]>;

/** Context handed to modal form/infolist renderers (ACTION-001 §10). */
export interface ActionFormContext<Row = unknown> {
  record?: Row;
  records?: Row[];
  selectedIds?: string[];
  arguments?: Record<string, unknown>;
  data: ActionFormValues;
  setData: (patch: ActionFormValues) => void;
  errors: ActionFormErrors;
  submitting: boolean;
}

/** Context handed to the action handler (ACTION-000 §8 lifecycle). */
export interface ActionRunContext<Row = unknown> {
  record?: Row;
  records?: Row[];
  selectedIds?: string[];
  arguments?: Record<string, unknown>;
  data: ActionFormValues;
}

/** Declarative backend call for an action. `{id}`-style placeholders
 *  in the url fill from the record (then arguments, then modal data);
 *  the modal form data is sent as the JSON body unless mapData says
 *  otherwise. Non-2xx throws, triggering the failure notification. */
export interface ActionRequestOptions<Row = unknown> {
  url: string | ((ctx: ActionRunContext<Row>) => string);
  method?: string;
  headers?: AdapterHeaders;
  credentials?: RequestCredentials;
  /** Build the request body (default: modal form data, or
   *  { ids: selectedIds } for bulk actions with no form data) */
  mapData?: (ctx: ActionRunContext<Row>) => unknown;
  /** Send no body (e.g. POST /products/{id}/toggle-visibility) */
  noBody?: boolean;
}

export type ActionRequestHandler<Row = unknown> = (
  ctx: ActionRunContext<Row>,
) => Promise<unknown> | unknown;

/** Execute an ActionDef request adapter (exported for tests and for
 *  composing inside a custom onRun). */
export async function runActionRequest<Row = unknown>(
  request: ActionRequestOptions<Row> | ActionRequestHandler<Row>,
  ctx: ActionRunContext<Row>,
): Promise<unknown> {
  if (typeof request === 'function') return request(ctx);
  const values: Record<string, unknown> = {
    ...(ctx.record && typeof ctx.record === 'object'
      ? (ctx.record as Record<string, unknown>)
      : {}),
    ...(ctx.arguments ?? {}),
    ...ctx.data,
  };
  const url =
    typeof request.url === 'function'
      ? request.url(ctx)
      : fillUrlTemplate(request.url, values);
  const method = request.method ?? 'POST';
  const hasFormData = Object.keys(ctx.data).length > 0;
  const body = request.noBody
    ? undefined
    : request.mapData
      ? request.mapData(ctx)
      : hasFormData
        ? ctx.data
        : ctx.selectedIds?.length
          ? { ids: ctx.selectedIds }
          : undefined;
  return adapterFetch(url, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(await resolveAdapterHeaders(request.headers)),
    },
    credentials: request.credentials,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Extra modal footer action, e.g. create-another (ACTION-008). */
export interface ExtraModalAction<Row = unknown> {
  name: string;
  label: string;
  icon?: IconName;
  color?: FilamentColor;
  outlined?: boolean;
  /** Runs instead of the default submit; `submit`/`close` drive the host. */
  onClick: (ctx: {
    data: ActionFormValues;
    record?: Row;
    submit: (options?: { keepOpen?: boolean }) => Promise<boolean>;
    close: () => void;
  }) => void | Promise<void>;
}

export interface ActionModalConfig<Row = unknown> {
  /** Static, or per-record (presets: "Delete {title}" per row). */
  heading?: ReactNode | ((record?: Row) => ReactNode);
  description?: ReactNode | ((record?: Row) => ReactNode);
  eyebrow?: ReactNode | ((record?: Row) => ReactNode);
  icon?: IconName;
  iconColor?: FilamentColor;
  width?: ModalWidth;
  slideOver?: boolean;
  slideOverPosition?: 'start' | 'end';
  alignment?: 'start' | 'center';
  /** Footer actions alignment (default: center for confirmation, else start) */
  footerActionsAlignment?: 'start' | 'left' | 'center' | 'end' | 'right' | 'justify';
  stickyHeader?: boolean;
  stickyFooter?: boolean;
  closeButton?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  /** ViewAction (ACTION-010): no submit, cancel relabelled "Close". */
  hideSubmit?: boolean;
  closeByClickingAway?: boolean;
  closeByEscaping?: boolean;
  extraActions?: ExtraModalAction<Row>[];
}

export interface ActionDef<Row = unknown> {
  name: string;
  /** Static label, or per-record label (e.g. Hide/Show by state). */
  label: string | ((record?: Row) => string);
  /** Static icon, or per-record icon (e.g. eye/eye-slash by state). */
  icon?: IconName | ((record?: Row) => IconName | undefined);
  /** Icon used inside ActionGroup dropdown (groupedIcon()). */
  groupedIcon?: IconName;
  /** Icon used in table row placement (tableIcon()). */
  tableIcon?: IconName;
  color?: ActionColor<Row>;
  size?: ActionSize;
  variant?: ActionVariant;
  outlined?: boolean;
  tooltip?: string;
  badge?: ReactNode;
  badgeColor?: FilamentColor;
  /** e.g. 'mod+shift+p' (ACTION-000 §8 keyBindings). */
  keyBinding?: string;
  hidden?: boolean | ((record?: Row) => boolean);
  disabled?: boolean | ((record?: Row) => boolean);
  /** Unauthorized actions must not render (ACTION-000 §8). */
  authorized?: boolean | ((record?: Row) => boolean);
  requiresConfirmation?: boolean;
  modal?: ActionModalConfig<Row>;
  /** Schema form / infolist / custom content rendered inside the modal. */
  form?: (ctx: ActionFormContext<Row>) => ReactNode;
  /** Initial modal form data (fillForm()/mountUsing()). */
  fillForm?: ActionFormValues | ((record?: Row) => ActionFormValues);
  /** Return field errors to keep the modal open (validation step, §8). */
  validate?: (
    data: ActionFormValues,
    record?: Row
  ) => ActionFormErrors | null;
  href?: string | ((record?: Row) => string);
  openInNewTab?: boolean;
  onRun?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  /**
   * Backend adapter: an endpoint object or handler run in the
   * lifecycle (before → request → onRun → after). Use it instead of
   * hand-writing fetch inside onRun for create/update/delete-style
   * actions against any REST backend; keep onRun for local state
   * updates after the call succeeds.
   */
  request?: ActionRequestOptions<Row> | ActionRequestHandler<Row>;
  before?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  after?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  successNotificationTitle?: string;
  successNotificationBody?: string;
  failureNotificationTitle?: string;
  failureNotificationBody?: string;
  /** Bulk presets deselect after completion (ACTION-003). */
  deselectAfterCompletion?: boolean;
  /** Bulk: false = handler gets selectedIds only, no records (ACTION-003). */
  fetchSelectedRecords?: boolean;
  onDeselect?: () => void;
}

export interface ActionGroupDef<Row = unknown> {
  label?: string;
  icon?: IconName;
  color?: ActionColor<Row>;
  size?: ActionSize;
  triggerVariant?: 'icon-button' | 'button' | 'link' | 'badge' | 'button-group';
  tooltip?: string;
  outlined?: boolean;
  hidden?: boolean | ((record?: Row) => boolean);
  disabled?: boolean | ((record?: Row) => boolean);
  /** Dropdown panel placement (dropdownPlacement()); default bottom-end
   *  for row menus. Spec §5: children dropdown defaults right-top in
   *  source — Resolved (pinned source) mapping to this placement scale. */
  dropdownPlacement?: string;
  actions: (ActionDef<Row> | ActionGroupDef<Row>)[];
}

export function isActionGroup<Row>(
  entry: ActionDef<Row> | ActionGroupDef<Row>
): entry is ActionGroupDef<Row> {
  return Array.isArray((entry as ActionGroupDef<Row>).actions);
}

export function resolveFlag<Row>(
  flag: boolean | ((record?: Row) => boolean) | undefined,
  record?: Row
): boolean {
  if (typeof flag === 'function') return flag(record);
  return Boolean(flag);
}

/** Per-record label resolution (label may be a record callback). */
export function resolveActionLabel<Row>(
  def: ActionDef<Row>,
  record?: Row
): string {
  return typeof def.label === 'function' ? def.label(record) : def.label;
}

/** Per-record icon resolution (icon may be a record callback). */
export function resolveActionIcon<Row>(
  def: ActionDef<Row>,
  record?: Row
): IconName | undefined {
  return typeof def.icon === 'function' ? def.icon(record) : def.icon;
}

/** Hidden when hidden() or unauthorized (ACTION-000 §7). */
export function isActionVisible<Row>(
  def: ActionDef<Row>,
  record?: Row
): boolean {
  if (resolveFlag(def.hidden, record)) return false;
  if (def.authorized !== undefined && !resolveFlag(def.authorized, record)) {
    return false;
  }
  return true;
}
