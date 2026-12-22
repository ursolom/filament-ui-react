'use client';

/** Live examples for actions, adapted from the former gallery. */
import { useState } from 'react';
import {
  Action,
  ActionGroup,
  ActionRenderer,
  BulkAction,
  BulkActionGroup,
  SelectAction,
  buttonAction,
  deleteAction,
  iconButtonAction,
  linkAction,
} from '../../components/actions';
import { Badge } from '../../components/primitives';
import { NotificationProvider } from '../../components/notifications';
import { ex, type ExampleRegistry } from './types';

interface Post { id: string; title: string }
const POSTS: Post[] = [
  { id: '1', title: 'Hello Filament' },
  { id: '2', title: 'React translation notes' },
];
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' } as const;

function useLog() {
  const [log, setLog] = useState('Nothing run yet');
  return { log, note: (entry: string) => setLog(entry) };
}

export const ACTIONS_EXAMPLES: ExampleRegistry = {
  action: ex(
    () => {
      const { log, note } = useLog();
      return (
        <NotificationProvider>
          <div style={row}>
            <Action def={{ name: 'publish', label: 'Publish', icon: 'o-bolt', color: 'success', onRun: () => note('Published') }} />
            <Action def={deleteAction<Post>({
              modelLabel: 'Post',
              recordTitle: (record) => record?.title ?? 'post',
              onRun: () => note('Deleted (confirmed)'),
            })} record={POSTS[0]} />
            <Badge color="gray">{log}</Badge>
          </div>
        </NotificationProvider>
      );
    },
    `import { Action, deleteAction } from 'filament-ui-react/components/actions';\n\n<Action def={{ name: 'publish', label: 'Publish', icon: 'o-bolt',\n  color: 'success', onRun: publish }} />\n<Action def={deleteAction({ modelLabel: 'Post', onRun: destroy })}\n  record={post} />`,
  ),
  'action-group': ex(
    () => {
      const { log, note } = useLog();
      return (
        <NotificationProvider>
          <div style={row}>
            <ActionGroup def={{
              label: 'More actions',
              actions: [
                { name: 'edit', label: 'Edit', icon: 'o-pencil-square', onRun: () => note('Edit') },
                { name: 'duplicate', label: 'Duplicate', icon: 'o-document-duplicate', onRun: () => note('Duplicate') },
                { name: 'delete', label: 'Delete', icon: 'o-trash', color: 'danger', onRun: () => note('Delete') },
              ],
            }} />
            <Badge color="gray">{log}</Badge>
          </div>
        </NotificationProvider>
      );
    },
    `import { ActionGroup } from 'filament-ui-react/components/actions';\n\n<ActionGroup def={{ label: 'More actions', actions: [\n  { name: 'edit', label: 'Edit', icon: 'o-pencil-square', onRun: edit },\n  { name: 'delete', label: 'Delete', color: 'danger', onRun: destroy },\n] }} />`,
  ),
  'action-renderer': ex(
    () => {
      const { log, note } = useLog();
      return (
        <NotificationProvider>
          <div style={row}>
            <ActionRenderer def={buttonAction<Post>({ name: 'ship', label: 'Ship', icon: 'o-truck', color: 'success', onRun: () => note('Shipped (button)') })} />
            <ActionRenderer def={iconButtonAction<Post>({ name: 'pin', label: 'Pin', icon: 'o-bookmark', onRun: () => note('Pinned (icon button)') })} />
            <ActionRenderer def={linkAction<Post>({ name: 'approve', label: 'Approve', icon: 'o-check', color: 'success', onRun: () => note('Approved (link)') })} />
            <ActionRenderer def={{ name: 'publish', label: 'Publish', variant: 'badge', icon: 'o-bolt', onRun: () => note('Published (badge)') }} />
            <Badge color="gray">{log}</Badge>
          </div>
        </NotificationProvider>
      );
    },
    `import { ActionRenderer, buttonAction, iconButtonAction, linkAction }\n  from 'filament-ui-react/components/actions';\n\n<ActionRenderer def={buttonAction({ name: 'ship', label: 'Ship',\n  icon: 'o-truck', color: 'success', onRun: ship })} />\n<ActionRenderer def={linkAction({ name: 'approve', label: 'Approve',\n  onRun: approve })} />`,
    {
      demo: () => {
        const { log, note } = useLog();
        return (
          <NotificationProvider>
            <div style={row}>
              <ActionRenderer def={{ name: 'outlined', label: 'Outlined', outlined: true, color: 'danger', onRun: () => note('Outlined ran') }} />
              <ActionRenderer def={{ name: 'disabled', label: 'Disabled', disabled: true, tooltip: 'Not available', onRun: () => note('must not run') }} />
              <ActionRenderer def={{ name: 'visit', label: 'Visit website', variant: 'link', icon: 'o-arrow-top-right-on-square', href: 'https://filamentphp.com', openInNewTab: true }} />
              <Badge color="gray">{log}</Badge>
            </div>
          </NotificationProvider>
        );
      },
      code: `<ActionRenderer def={{ name: 'outlined', label: 'Outlined',\n  outlined: true, color: 'danger', onRun }} />\n<ActionRenderer def={{ name: 'visit', label: 'Visit website',\n  variant: 'link', href: 'https://filamentphp.com' }} />`,
    },
  ),
  'bulk-action': ex(
    () => {
      const { log, note } = useLog();
      const [selected, setSelected] = useState(['1', '2']);
      return (
        <NotificationProvider>
          <div style={row}>
            <BulkAction
              def={{
                name: 'archive', label: 'Archive selected', icon: 'o-archive-box',
                requiresConfirmation: true,
                onRun: () => { note(`Archived ${selected.length} posts`); setSelected([]); },
              }}
              records={POSTS.filter((p) => selected.includes(p.id))}
              selectedIds={selected}
            />
            <Badge color="gray">{selected.length} selected · {log}</Badge>
          </div>
        </NotificationProvider>
      );
    },
    `import { BulkAction } from 'filament-ui-react/components/actions';\n\n<BulkAction def={{ name: 'archive', label: 'Archive selected',\n    requiresConfirmation: true, onRun: archiveSelected }}\n  records={selectedPosts} selectedIds={selectedIds} />`,
  ),
  'bulk-action-group': ex(
    () => {
      const { log, note } = useLog();
      return (
        <NotificationProvider>
          <div style={row}>
            <BulkActionGroup
              def={{
                label: 'Bulk actions',
                actions: [
                  { name: 'export', label: 'Export selected', icon: 'o-arrow-down-tray', onRun: () => note('Exported') },
                  { name: 'delete', label: 'Delete selected', icon: 'o-trash', color: 'danger', onRun: () => note('Deleted') },
                ],
              }}
              records={POSTS}
              selectedIds={['1', '2']}
            />
            <Badge color="gray">{log}</Badge>
          </div>
        </NotificationProvider>
      );
    },
    `import { BulkActionGroup } from 'filament-ui-react/components/actions';\n\n<BulkActionGroup def={{ label: 'Bulk actions', actions: […] }}\n  records={selectedPosts} selectedIds={selectedIds} />`,
  ),
  'select-action': ex(
    () => {
      const [value, setValue] = useState<string | null>('ada');
      return (
        <div style={row}>
          <SelectAction
            name="assignee"
            label="Assignee"
            value={value}
            onChange={setValue}
            options={[
              { value: 'ada', label: 'Ada Lovelace' },
              { value: 'grace', label: 'Grace Hopper' },
              { value: 'linus', label: 'Linus Torvalds' },
            ]}
          />
          <Badge color="gray">Assigned to {value ?? 'nobody'}</Badge>
        </div>
      );
    },
    `import { SelectAction } from 'filament-ui-react/components/actions';\n\n<SelectAction name="assignee" label="Assignee" value={assignee}\n  onChange={setAssignee}\n  options={[{ value: 'ada', label: 'Ada Lovelace' }, …]} />`,
  ),
};
