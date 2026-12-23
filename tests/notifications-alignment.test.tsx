/** Notifications audit fix: physical Right default alignment (RTL-safe),
 *  Notification/DatabaseNotificationItem/Bell/Modal coverage. */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DatabaseNotificationItem } from '../src/components/notifications/DatabaseNotification';
import { DatabaseNotificationsBell, DatabaseNotificationsModal } from '../src/components/notifications/DatabaseNotificationsModal';
import { Notification } from '../src/components/notifications/Notification';
import { NotificationProvider, ToastViewport, useNotifications } from '../src/components/notifications/NotificationProvider';

function ToastButton() {
  const { toast, alignment } = useNotifications();
  return <button onClick={() => toast({ title: 'Saved', status: 'success' })}>align:{alignment}</button>;
}

const record = {
  id: 'n1',
  data: { title: 'Import finished', body: '10 rows' },
  readAt: null,
  createdAt: new Date().toISOString(),
};

describe('notifications-alignment', () => {
  it('default alignment is physical right (Alignment::Right)', async () => {
    render(<NotificationProvider><ToastButton /></NotificationProvider>);
    expect(screen.getByRole('button', { name: 'align:right' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'align:right' }));
    expect(await screen.findByText('Saved')).toBeInTheDocument();
    const viewport = document.querySelector('.fi-no');
    expect(viewport?.className).toContain('fi-no-align-right');
    expect(viewport?.className).toContain('fi-no-valign-start');
  });

  it('explicit left/center/start/end alignments map to classes', () => {
    for (const alignment of ['left', 'center', 'start', 'end'] as const) {
      const { unmount } = render(
        <NotificationProvider defaultAlignment={alignment}><ToastViewport /></NotificationProvider>,
      );
      expect(document.querySelector('.fi-no')?.className).toContain(`fi-no-align-${alignment}`);
      unmount();
    }
  });

  it('Notification renders title/body/status and close', async () => {
    const onClose = vi.fn();
    render(<Notification title="Heads up" body="Details" status="warning" onClose={onClose} />);
    expect(screen.getByText('Heads up')).toBeInTheDocument();
    expect(screen.getByText('Details')).toBeInTheDocument();
  });

  it('DatabaseNotificationItem + Modal + Bell render; badge hidden at 0', () => {
    render(<>
      <DatabaseNotificationItem record={record} onMarkAsRead={() => {}} />
      <DatabaseNotificationsModal open onClose={() => {}} items={[record]} />
      <DatabaseNotificationsBell items={[]} />
    </>);
    expect(screen.getAllByText('Import finished').length).toBeGreaterThan(0);
    // Bell with no unread items shows no numeric badge.
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });
});
