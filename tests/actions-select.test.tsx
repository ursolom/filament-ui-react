/** Actions audit fixes: SelectAction visible label, Action/ActionGroup/
 *  BulkAction/BulkActionGroup/presets coverage. */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Action, ActionRenderer, buttonAction, iconButtonAction, linkAction } from '../src/components/actions/Action';
import { ActionGroup, BulkActionGroup } from '../src/components/actions/ActionGroup';
import { BulkAction } from '../src/components/actions/BulkAction';
import { createAction, deleteAction } from '../src/components/actions/presets';
import { SelectAction } from '../src/components/actions/SelectAction';
import { NotificationProvider } from '../src/components/notifications/NotificationProvider';

const wrap = (node: React.ReactNode) => render(<NotificationProvider>{node}</NotificationProvider>);

describe('actions-select', () => {
  it('SelectAction renders a visible associated label by default', async () => {
    const onChange = vi.fn();
    wrap(<SelectAction name="assignee" label="Assignee" value="ada" onChange={onChange}
      options={[{ value: 'ada', label: 'Ada' }, { value: 'bo', label: 'Bo' }]} />);
    const select = screen.getByLabelText('Assignee');
    expect(screen.getByText('Assignee').tagName).toBe('LABEL');
    await userEvent.selectOptions(select, 'bo');
    expect(onChange).toHaveBeenCalledWith('bo');
  });

  it('SelectAction showLabel=false keeps aria-label only', () => {
    wrap(<SelectAction name="sort" label="Sort" showLabel={false} value={null} onChange={() => {}}
      placeholder="Default" options={[{ value: 'a', label: 'A' }]} />);
    expect(screen.getByLabelText('Sort')).toBeInTheDocument();
    expect(screen.queryByText('Sort')).not.toBeInTheDocument();
  });

  it('Action runs onRun; hidden/unauthorized do not render', async () => {
    const onRun = vi.fn();
    wrap(<>
      <Action def={{ name: 'publish', label: 'Publish', onRun }} />
      <Action def={{ name: 'h', label: 'Hidden one', hidden: true }} />
      <Action def={{ name: 'u', label: 'Unauthorized one', authorized: false }} />
    </>);
    await userEvent.click(screen.getByRole('button', { name: 'Publish' }));
    expect(onRun).toHaveBeenCalled();
    expect(screen.queryByText('Hidden one')).not.toBeInTheDocument();
    expect(screen.queryByText('Unauthorized one')).not.toBeInTheDocument();
  });

  it('ActionRenderer variants + presets carry labels', () => {
    wrap(<>
      <ActionRenderer def={buttonAction({ name: 'ship', label: 'Ship' })} />
      <ActionRenderer def={iconButtonAction({ name: 'pin', label: 'Pin', icon: 'o-bookmark' })} />
      <ActionRenderer def={linkAction({ name: 'open', label: 'Open' })} />
      <Action def={createAction({ modelLabel: 'Post' })} />
    </>);
    expect(screen.getByText('Ship')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByText(/New post/)).toBeInTheDocument();
    expect(deleteAction({}).label).toBe('Delete');
  });

  it('ActionGroup / BulkAction / BulkActionGroup render triggers', () => {
    wrap(<>
      <ActionGroup def={{ label: 'More actions', actions: [{ name: 'edit', label: 'Edit' }] }} />
      <BulkAction def={{ name: 'archive', label: 'Archive selected' }} records={[{}, {}, {}]} selectedIds={['1','2','3']} />
      <BulkActionGroup def={{ label: 'Bulk', actions: [{ name: 'x', label: 'X' }] }} />
    </>);
    expect(document.body.textContent).toContain('Archive selected');
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
    expect(screen.getByText(/Archive selected/)).toBeInTheDocument();
  });
});
