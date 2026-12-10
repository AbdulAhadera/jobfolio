/**
 * Notifications.jsx - Student: notifications inbox with read / unread state and a filter.
 * Click a row to open the related application and mark it read.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBell, TbChecks, TbMail, TbMailOpened } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import useRun from '../../utils/useRun.js';
import { listNotifications, markRead, markAllRead } from '../../services/notificationService.js';
import { formatDateTime } from '../../utils/date.js';
import Button, { IconButton } from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Tabs from '../../components/ui/Tabs.jsx';
import { ListSkeleton } from '../../components/ui/Skeleton.jsx';

export default function Notifications() {
  const { user } = useApp();
  const navigate = useNavigate();
  const run = useRun();
  const [filter, setFilter] = useState('all');
  const { data, loading } = useAsync(() => listNotifications(user.user_id), [user.user_id]);
  const all = data || [];
  const unread = all.filter((n) => !n.is_read);
  const rows = filter === 'unread' ? unread : all;

  function open(n) {
    if (!n.application_id) return run(() => markRead(n.notification_id, true));
    return run(() => markRead(n.notification_id, true), null, () => navigate(`/student/applications/${n.application_id}`));
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Notifications" subtitle="Updates about your applications, newest first."
        actions={
          <Button icon={TbChecks} disabled={unread.length === 0} onClick={() => run(() => markAllRead(user.user_id), 'All notifications marked as read.')}>
            Mark all as read
          </Button>
        }
      />
      <section className="rounded-sm border border-line bg-surface">
        <div className="px-2">
          <Tabs
            tabs={[{ id: 'all', label: 'All', count: all.length }, { id: 'unread', label: 'Unread', count: unread.length }]}
            active={filter} onChange={setFilter}
          />
        </div>
        {loading ? (
          <div className="px-4"><ListSkeleton rows={5} /></div>
        ) : rows.length === 0 ? (
          <EmptyState icon={TbBell} title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'} hint="You'll be notified when an employer updates your application." />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((n) => (
              <li key={n.notification_id} className={`group flex items-start gap-3 px-4 py-3 hover:bg-surface-alt ${n.is_read ? '' : 'bg-accent-soft/40'}`}>
                <button onClick={() => open(n)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                  <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-sm ${n.is_read ? 'bg-surface-alt text-subtle' : 'bg-accent text-white'}`}>
                    <TbBell size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className={`text-sm ${n.is_read ? 'text-muted' : 'font-semibold'}`}>{n.message}</p>
                    <p className="mt-0.5 text-xs text-subtle">{formatDateTime(n.created_at)}</p>
                  </div>
                </button>
                <IconButton
                  icon={n.is_read ? TbMail : TbMailOpened} label={n.is_read ? 'Mark as unread' : 'Mark as read'}
                  onClick={() => run(() => markRead(n.notification_id, !n.is_read))}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
