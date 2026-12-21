/**
 * PANEL-003 — ListRecords Page
 *
 * Spec: 03-components/panels/list-records-page.md
 * §3 resource index: table with search/filters/actions, create button,
 * tabs (HasTabs), header/footer widgets.
 * §4 page header (breadcrumbs, heading, header actions) → content →
 * footer widgets. §6 header actions configurable, max content width
 * per page, sub-navigation position. §7 loading (lazy table),
 * validation errors inline, unsaved-changes alert if enabled.
 * §8 authorization via resource policies; success notifications.
 * §9 getHeaderActions(): [CreateAction]; getTabs().
 * §10 React translation: <ListPage resource> = header + <DataTable> + tabs.
 *
 * The table is the tables section's DataTable, passed through as
 * `table` props (or a fully custom `tableSlot`); tabs filter via the
 * host (onTabChange) or replace content per tab.
 */

import { useState, type ReactNode } from 'react';
import type { ActionDef } from '../actions/types';
import { Tabs, TabsItem } from '../primitives/Tabs';
import type { IconName } from '../primitives/Icon';
import { DataTable } from '../tables/DataTable';
import type { DataTableProps } from '../tables/types';
import { PanelPage } from './Page';
import type { PanelPageProps } from './types';

export interface ListRecordsTab {
  id: string;
  label: ReactNode;
  icon?: IconName;
  badge?: ReactNode;
  /** Optional per-tab content replacing the table. */
  content?: ReactNode;
}

export interface ListRecordsPageProps<Row = Record<string, unknown>>
  extends Omit<PanelPageProps<Row>, 'children'> {
  /** DataTable props (records/columns/filters/actions...). */
  table?: DataTableProps<Row>;
  /** Custom table slot, overrides `table`. */
  tableSlot?: ReactNode;
  /** getTabs() (HasTabs). */
  tabs?: ListRecordsTab[];
  activeTabId?: string;
  defaultActiveTabId?: string;
  onTabChange?: (tabId: string) => void;
  children?: ReactNode;
}

export function ListRecordsPage<Row = Record<string, unknown>>({
  table,
  tableSlot,
  tabs,
  activeTabId,
  defaultActiveTabId,
  onTabChange,
  children,
  ...page
}: ListRecordsPageProps<Row>) {
  const [uncontrolledTab, setUncontrolledTab] = useState(
    defaultActiveTabId ?? tabs?.[0]?.id,
  );
  const activeTab = activeTabId ?? uncontrolledTab;
  const activeTabDef = tabs?.find((tab) => tab.id === activeTab);

  const selectTab = (tabId: string) => {
    setUncontrolledTab(tabId);
    onTabChange?.(tabId);
  };

  return (
    <PanelPage<Row> {...page}>
      {tabs && tabs.length > 0 && (
        <div className="fi-list-tabs">
          <Tabs label="Record tabs">
            {tabs.map((tab) => (
              <TabsItem
                key={tab.id}
                active={tab.id === activeTab}
                icon={tab.icon}
                badge={tab.badge}
                onClick={() => selectTab(tab.id)}
              >
                {tab.label}
              </TabsItem>
            ))}
          </Tabs>
        </div>
      )}
      {activeTabDef?.content ??
        tableSlot ??
        (table ? <DataTable<Row> {...table} /> : null)}
      {children}
    </PanelPage>
  );
}

/** Header-action helper type re-export for list page authors. */
export type ListHeaderAction<Row = unknown> = ActionDef<Row>;
