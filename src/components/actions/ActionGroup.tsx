/**
 * ActionGroup — ACTION-002
 * Dropdown (default icon-button ellipsis-vertical trigger) or button-group
 * containing actions/sub-groups. Hidden when all children hidden.
 * BulkActionGroup — ACTION-004: near-empty subclass; same renderer with
 * selection gating handled by BulkAction children / table toolbar.
 */

import {
  Badge,
  Button,
  ButtonGroup,
  Dropdown,
  DropdownList,
  IconButton,
  Link,
} from '../primitives';
import { ActionRenderer } from './Action';
import {
  isActionGroup,
  isActionVisible,
  type ActionDef,
  type ActionGroupDef,
} from './types';

export interface ActionGroupProps<Row = unknown> {
  def: ActionGroupDef<Row>;
  record?: Row;
  records?: Row[];
  selectedIds?: string[];
  className?: string;
}

function groupHasVisible<Row>(
  def: ActionGroupDef<Row>,
  record?: Row
): boolean {
  return def.actions.some((entry) =>
    isActionGroup(entry)
      ? groupHasVisible(entry, record)
      : isActionVisible(entry, record)
  );
}

export function ActionGroup<Row = unknown>({
  def,
  record,
  records,
  selectedIds,
  className = '',
}: ActionGroupProps<Row>) {
  if (!groupHasVisible(def, record)) return null;

  const triggerVariant = def.triggerVariant ?? 'icon-button';
  const label = def.label ?? 'Actions';

  if (triggerVariant === 'button-group') {
    return (
      <ButtonGroup className={className}>
        {def.actions.map((entry, index) =>
          isActionGroup(entry) ? (
            <ActionGroup
              key={entry.label ?? index}
              def={entry}
              record={record}
              records={records}
              selectedIds={selectedIds}
            />
          ) : (
            <ActionRenderer
              key={entry.name}
              def={{ ...entry, variant: 'button', outlined: true }}
              record={record}
              records={records}
              selectedIds={selectedIds}
            />
          )
        )}
      </ButtonGroup>
    );
  }

  const trigger = (() => {
    switch (triggerVariant) {
      case 'button':
        return (
          <Button
            color={def.color ?? 'gray'}
            outlined
            size={def.size ?? 'md'}
            icon={def.icon ?? 'o-chevron-down'}
            tooltip={def.tooltip}
          >
            {label}
          </Button>
        );
      case 'link':
        return (
          <Link
            color={def.color ?? 'primary'}
            size={def.size ?? 'md'}
            icon={def.icon ?? 'o-chevron-down'}
            tooltip={def.tooltip}
          >
            {label}
          </Link>
        );
      case 'badge':
        return (
          <Badge
            tag="button"
            color={def.color ?? 'gray'}
            icon={def.icon ?? 'o-chevron-down'}
            tooltip={def.tooltip}
          >
            {label}
          </Badge>
        );
      default:
        return (
          <IconButton
            icon={def.icon ?? 'o-ellipsis-vertical'}
            label={label}
            color={def.color ?? 'gray'}
            size={def.size ?? 'md'}
            tooltip={def.tooltip ?? label}
          />
        );
    }
  })();

  return (
    <Dropdown trigger={trigger} placement="bottom-end" className={className}>
      <DropdownList>
        {def.actions.map((entry, index) =>
          isActionGroup(entry) ? (
            <ActionGroup
              key={entry.label ?? index}
              def={entry}
              record={record}
              records={records}
              selectedIds={selectedIds}
            />
          ) : (
            <ActionRenderer
              key={entry.name}
              def={entry}
              record={record}
              records={records}
              selectedIds={selectedIds}
              grouped
            />
          )
        )}
      </DropdownList>
    </Dropdown>
  );
}

/** ACTION-004 BulkActionGroup — ActionGroup in the selection toolbar. */
export function BulkActionGroup<Row = unknown>(props: ActionGroupProps<Row>) {
  if (!props.selectedIds || props.selectedIds.length === 0) return null;
  return <ActionGroup {...props} />;
}

export type { ActionDef, ActionGroupDef };
