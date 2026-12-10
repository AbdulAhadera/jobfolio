/**
 * Topbar.jsx - Top bar: menu toggle, breadcrumb (Section > Page), notification bell with unread count,
 * signed-in user. A thin progress bar runs along the bottom edge while any API call is in flight.
 */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TbBell, TbChevronRight, TbMenu2 } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import { useBusy } from '../../utils/activity.js';
import { formatDateTime } from '../../utils/date.js';
import { flatLinks } from './navConfig.js';
import { IconButton } from '../ui/Button.jsx';
import Avatar from '../ui/Avatar.jsx';
import { ListSkeleton } from '../ui/Skeleton.jsx';

export default function Topbar({ onToggleMenu, notes, notesLoading, unread }) {
  const { user } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const busy = useBusy();
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);

  // Close the bell menu on outside click
  useEffect(() => {
    if (!bellOpen) return undefined;
    const onDown = (e) => bellRef.current && !bellRef.current.contains(e.target) && setBellOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [bellOpen]);

  // Breadcrumb = the longest menu link that matches the URL (+ "Details" on detail pages)
  const match = flatLinks(user.role_name)
    .filter((l) => pathname === l.to || pathname.startsWith(l.to + '/'))
    .sort((a, b) => b.to.length - a.to.length)[0];
  const isDetail = match && pathname !== match.to;

  return (
    <header className="relative flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface px-3 md:px-4">
      <IconButton icon={TbMenu2} label="Toggle menu" onClick={onToggleMenu} />

      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
        {match && <span className="hidden truncate text-muted sm:inline">{match.section}</span>}
        {match && <TbChevronRight size={14} className="hidden shrink-0 text-subtle sm:inline" />}
        <span className={`truncate ${isDetail ? 'text-muted' : 'font-bold'}`}>{match ? match.label : 'Details'}</span>
        {isDetail && (
          <>
            <TbChevronRight size={14} className="shrink-0 text-subtle" />
            <span className="truncate font-bold">Details</span>
          </>
        )}
      </nav>

      {/* Notifications */}
      <div ref={bellRef} className="relative">
        <IconButton icon={TbBell} label="Notifications" onClick={() => setBellOpen(!bellOpen)} aria-expanded={bellOpen}>
          {unread > 0 && (
            <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-sm bg-danger-fg px-1 text-[10px] font-bold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </IconButton>
        {bellOpen && (
          <div className="absolute right-0 top-11 z-30 w-[22rem] max-w-[calc(100vw-1.5rem)] rounded-sm border border-line bg-surface shadow-xl shadow-brand-navy/10">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-sm font-bold">Notifications</p>
              {unread > 0 && <span className="text-xs font-semibold text-accent">{unread} unread</span>}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notesLoading && <div className="px-4"><ListSkeleton rows={3} /></div>}
              {!notesLoading && notes.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted">You're all caught up.</p>}
              {notes.slice(0, 6).map((n) => (
                <div key={n.notification_id} className="flex gap-2.5 border-b border-line px-4 py-3 last:border-b-0">
                  <span className={`mt-1.5 size-2 shrink-0 rounded-sm ${n.is_read ? 'bg-transparent' : 'bg-accent'}`} />
                  <div className="min-w-0">
                    <p className={`text-sm ${n.is_read ? 'text-muted' : 'font-semibold'}`}>{n.message}</p>
                    <p className="mt-0.5 text-xs text-subtle">{formatDateTime(n.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
            {user.role_name === 'Student' && (
              <button
                className="w-full border-t border-line px-4 py-2.5 text-center text-sm font-semibold text-accent hover:bg-surface-alt"
                onClick={() => { setBellOpen(false); navigate('/student/notifications'); }}
              >
                View all notifications
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mx-1 hidden h-7 w-px bg-line sm:block" />
      <div className="flex items-center gap-2.5">
        <Avatar name={user.full_name} size="sm" />
        <div className="hidden leading-tight sm:block">
          <p className="text-sm font-semibold">{user.full_name}</p>
          <p className="text-xs text-muted">{user.role_name}</p>
        </div>
      </div>

      {/* Activity bar */}
      {busy && (
        <div className="absolute inset-x-0 bottom-[-1px] h-0.5 overflow-hidden" role="progressbar" aria-label="Loading">
          <div className="h-full w-2/5 animate-progress bg-accent" />
        </div>
      )}
    </header>
  );
}
