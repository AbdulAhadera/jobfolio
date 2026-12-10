/**
 * AppLayout.jsx - Shell for every logged-in page: Sidebar + Topbar + page content (<Outlet />).
 * Holds the sidebar state (collapsed on desktop, mobileOpen on phones) and loads the notifications
 * once for both the bell (Topbar) and the unread badge (Sidebar).
 */
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import { listNotifications } from '../../services/notificationService.js';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

export default function AppLayout() {
  const { user } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: notes, loading: notesLoading } = useAsync(() => listNotifications(user.user_id), [user.user_id]);
  const unread = (notes || []).filter((n) => !n.is_read).length;

  // The menu button collapses the sidebar on desktop and opens it on phones
  function toggleMenu() {
    if (window.matchMedia('(min-width: 768px)').matches) setCollapsed(!collapsed);
    else setMobileOpen(!mobileOpen);
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        user={user} collapsed={collapsed} mobileOpen={mobileOpen} counts={{ unread }}
        onNavigate={() => setMobileOpen(false)}
      />
      {mobileOpen && <div className="fixed inset-0 z-30 bg-overlay md:hidden" onClick={() => setMobileOpen(false)} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onToggleMenu={toggleMenu} notes={notes || []} notesLoading={notesLoading} unread={unread} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1400px] p-4 md:p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
