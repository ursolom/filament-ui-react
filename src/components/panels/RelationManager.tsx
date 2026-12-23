/**
 * PANEL-012 — RelationManager UI
 *
 * Spec: 03-components/panels/relation-manager.md
 * §3 related-records table embedded under Edit/View page (tabbed when
 * multiple, RelationGroup groups them), with
 * create/edit/delete/associate/detach actions in modals.
 * §4 tabs (if >1 manager) → table → modal forms.
 * §5 tab badge record-count option — UNVERIFIED.
 * §6 isLazy lazy loading; badge/title/icon per manager; RelationGroup
 * labelled tab groups. §7 lazy placeholder until tab activated.
 * §8 InteractsWithRelationshipTable; authorization per action.
 * §9 relationship + table()/form()/infolist().
 * §10 React translation: <RelationManagers tabs> each <DataTable> +
 * modal CRUD. Demo (§11): 12 relation managers under Edit/View pages —
 * template only, no Demo screens (Phase 6).
 *
 * Tab composition verified (RelationManager::getTabComponent):
 * title, badge + badgeColor + badgeTooltip, icon. A RelationGroup
 * is a single tab labelled with the group label whose content
 * stacks all grouped managers (HasRelationManagers).
 */

import { useState, type ReactNode } from 'react';
import { ActionRenderer } from '../actions/Action';
import {
  associateAction,
  attachAction,
  createAction,
  deleteAction,
  detachAction,
  editAction,
  viewAction,
} from '../actions/presets';
import {
  isActionGroup,
  type ActionDef,
  type ActionGroupDef,
  type ActionFormContext,
  type ActionRunContext,
} from '../actions/types';
import { LoadingSection } from '../primitives/LoadingSection';
import { Tabs, TabsItem } from '../primitives/Tabs';
import type { IconName } from '../primitives/Icon';
import { DataTable } from '../tables/DataTable';
import type { DataTableProps } from '../tables/types';

export interface RelationManagerProps<Row = Record<string, unknown>> {
  /** Relationship name ($relationship). */
  relationship: string;
  title?: ReactNode;
  icon?: IconName;
  /** Tab badge (RelationManager::$badge). */
  badge?: ReactNode;
  badgeColor?: string;
  badgeTooltip?: string;
  table: DataTableProps<Row>;
  modelLabel?: string;
  modelLabelPlural?: string;
  /** Modal form renderer (form()) shared by create/edit. */
  form?: (ctx: ActionFormContext<Row>) => ReactNode;
  /** Modal infolist renderer (infolist()) for the view action. */
  infolist?: (ctx: ActionFormContext<Row>) => ReactNode;
  fillForm?: ActionDef<Row>['fillForm'];
  validate?: ActionDef<Row>['validate'];
  onCreate?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  onEdit?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  onDelete?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  /** Associate (HasMany) — selectable records for the modal. */
  associateOptions?: { value: string; label: string }[];
  /** 'Attach' for many-to-many managers, 'Associate' otherwise. */
  associateLabel?: string;
  detachLabel?: string;
  onAssociate?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  onDetach?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  canCreate?: boolean;
  canEdit?: boolean;
  canView?: boolean;
  canDelete?: boolean;
  canAssociate?: boolean;
  canDetach?: boolean;
}

/**
 * One relation manager: DataTable + modal CRUD / associate / detach
 * actions composed from the actions presets. Extra actions in
 * `table` are appended after the defaults; per-action authorization
 * (§8) is expressed through can* flags and ActionDef.authorized.
 */
export function RelationManager<Row = Record<string, unknown>>({
  relationship,
  title,
  table,
  modelLabel,
  modelLabelPlural,
  form,
  infolist,
  fillForm,
  validate,
  onCreate,
  onEdit,
  onDelete,
  associateOptions,
  associateLabel,
  detachLabel,
  onAssociate,
  onDetach,
  canCreate = true,
  canEdit = true,
  canView = false,
  canDelete = true,
  canAssociate = true,
  canDetach = true,
}: RelationManagerProps<Row>) {
  const headerActions: (ActionDef<Row> | ActionGroupDef<Row>)[] = [
    ...(canCreate && (form || onCreate)
      ? [
          createAction<Row>({
            modelLabel,
            modelLabelPlural,
            form,
            fillForm,
            validate,
            onRun: onCreate,
          }),
        ]
      : []),
    ...(canAssociate && (associateOptions || onAssociate)
      ? [
          associateLabel === 'Attach'
            ? attachAction<Row>({
                modelLabel,
                options: associateOptions,
                onRun: onAssociate,
              })
            : associateAction<Row>({
                modelLabel,
                options: associateOptions,
                onRun: onAssociate,
                overrides: associateLabel
                  ? { label: associateLabel }
                  : undefined,
              }),
        ]
      : []),
    ...(table.headerActions ?? []),
  ];
  const recordActions: (ActionDef<Row> | ActionGroupDef<Row>)[] = [
    ...(canView && infolist
      ? [viewAction<Row>({ modelLabel, form: infolist })]
      : []),
    ...(canEdit && (form || onEdit)
      ? [
          editAction<Row>({
            modelLabel,
            form,
            fillForm,
            validate,
            onRun: onEdit,
          }),
        ]
      : []),
    ...(canDetach && onDetach
      ? [
          detachAction<Row>({
            modelLabel,
            onRun: onDetach,
            overrides: detachLabel ? { label: detachLabel } : undefined,
          }),
        ]
      : []),
    ...(canDelete
      ? [deleteAction<Row>({ modelLabel, onRun: onDelete })]
      : []),
    ...(table.recordActions ?? []),
  ].filter(
    (entry, index, all) =>
      isActionGroup(entry) ||
      all.findIndex(
        (other) => !isActionGroup(other) && other.name === entry.name
      ) === index
  );

  // Filament relation managers have no record page: clicking a row
  // runs the record action — the view modal when a view action is
  // present, otherwise the edit modal (ManageRecords behaves the
  // same). Read-only managers (no view/edit action) stay inert.
  // An explicit table.recordUrl / table.onRecordClick always wins.
  const [activeRecord, setActiveRecord] = useState<Row | null>(null);
  const viewAvailable = canView && Boolean(infolist);
  const editAvailable = canEdit && Boolean(form || onEdit);
  const defaultRecordClick =
    !table.onRecordClick && !table.recordUrl && (viewAvailable || editAvailable)
      ? (record: Row) => setActiveRecord(record)
      : undefined;

  return (
    <div className="fi-relation-manager" data-relationship={relationship}>
      <DataTable<Row>
        heading={
          title ??
          relationship
            .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
            .replace(/[_-]+/g, ' ')
            .replace(/^./, (char) => char.toUpperCase())
        }
        {...table}
        headerActions={headerActions}
        recordActions={recordActions}
        onRecordClick={table.onRecordClick ?? defaultRecordClick}
      />
      {activeRecord ? (
        <ActionRenderer<Row>
          def={
            viewAvailable
              ? viewAction<Row>({ modelLabel, form: infolist })
              : editAction<Row>({
                  modelLabel,
                  form,
                  fillForm,
                  validate,
                  onRun: onEdit,
                })
          }
          record={activeRecord}
          hideTrigger
          modalOpen
          onModalOpenChange={(open) => {
            if (!open) setActiveRecord(null);
          }}
        />
      ) : null}
    </div>
  );
}

/** Tab entry for RelationManagers; content is a RelationManager node. */
export interface RelationManagerTab {
  id: string;
  title: ReactNode;
  icon?: IconName;
  badge?: ReactNode;
  badgeColor?: string;
  badgeTooltip?: string;
  /** isLazy (§6): content mounts only after first activation (§7). */
  isLazy?: boolean;
  content: ReactNode | (() => ReactNode);
}

/** RelationGroup (§6): labelled group of managers. */
export interface RelationGroup {
  label: ReactNode;
  icon?: IconName;
  badge?: ReactNode;
  badgeColor?: string;
  badgeTooltip?: string;
  managers: RelationManagerTab[];
}

export type RelationManagerEntry = RelationManagerTab | RelationGroup;

function isGroup(entry: RelationManagerEntry): entry is RelationGroup {
  return Array.isArray((entry as RelationGroup).managers);
}

export interface RelationManagersProps {
  managers: RelationManagerEntry[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  className?: string;
}

/**
 * Tabbed relation managers (§4: tabs when >1 manager; a single manager
 * renders without a tab strip). Lazy managers show a placeholder
 * until first activated (§7).
 */
export function RelationManagers({
  managers,
  activeId,
  defaultActiveId,
  onActiveChange,
  className = '',
}: RelationManagersProps) {
  // Source: each entry is one tab; a RelationGroup tab stacks all
  // its managers in the tab content.
  const tabs: RelationManagerTab[] = managers.map((entry, index) =>
    isGroup(entry)
      ? {
          id: `group-${index}-${String(entry.label)}`,
          title: entry.label,
          icon: entry.icon,
          badge: entry.badge,
          badgeColor: entry.badgeColor,
          badgeTooltip: entry.badgeTooltip,
          isLazy: entry.managers.some((manager) => manager.isLazy),
          content: () => (
            <div className="fi-relation-group-managers">
              {entry.managers.map((manager) => (
                <div key={manager.id}>
                  {typeof manager.content === 'function'
                    ? manager.content()
                    : manager.content}
                </div>
              ))}
            </div>
          ),
        }
      : entry,
  );

  const [uncontrolledActive, setUncontrolledActive] = useState(
    defaultActiveId ?? tabs[0]?.id,
  );
  const [visited, setVisited] = useState<ReadonlySet<string>>(
    () => new Set(defaultActiveId ? [defaultActiveId] : []),
  );
  const active = activeId ?? uncontrolledActive;
  const activeTab = tabs.find((tab) => tab.id === active) ?? tabs[0];

  if (tabs.length === 0) return null;

  const select = (id: string) => {
    setUncontrolledActive(id);
    setVisited((prev) => new Set(prev).add(id));
    onActiveChange?.(id);
  };

  const renderContent = (tab: RelationManagerTab) => {
    if (tab.isLazy && tab.id !== active && !visited.has(tab.id)) {
      return <LoadingSection />;
    }
    return typeof tab.content === 'function' ? tab.content() : tab.content;
  };

  if (tabs.length === 1) {
    return (
      <div className={`fi-relation-managers ${className}`.trim()}>
        {renderContent(tabs[0])}
      </div>
    );
  }

  return (
    <div className={`fi-relation-managers ${className}`.trim()}>
      <div className="fi-relation-tabs">
        <Tabs label="Relation managers">
          {tabs.map((tab) => (
            <TabsItem
              key={tab.id}
              active={tab.id === activeTab?.id}
              icon={tab.icon}
              badge={tab.badge}
              badgeColor={
                tab.badgeColor as Parameters<typeof TabsItem>[0]['badgeColor']
              }
              title={tab.badgeTooltip}
              onClick={() => select(tab.id)}
            >
              {tab.title}
            </TabsItem>
          ))}
        </Tabs>
      </div>
      {activeTab && (
        <div className="fi-relation-tab-panel">
          {renderContent(activeTab)}
        </div>
      )}
    </div>
  );
}
