/**
 * AppContext.jsx - Global session state kept in React context:
 *  - user: the logged-in user (null when logged out)
 *  - authReady: false while the app checks for a saved login on startup (pages wait for it)
 *  - version / refresh(): bump after any write so screens reload data (apply, status change, approval ...)
 *  - toast(): show a short message at the bottom right
 * While a user is logged in, a SignalR connection delivers live notifications:
 * each one shows a toast and refreshes the open screens (bell count, lists).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, onSignedOut } from '../services/authService.js';
import { connectNotifications } from '../services/realtime.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [version, setVersion] = useState(0);
  const [toasts, setToasts] = useState([]);

  // Tell every screen to reload its data
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  // Show a message for 4 seconds. tone: success | danger | info
  const toast = useCallback((message, tone = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, message, tone }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4000);
  }, []);

  // On startup: restore a saved login (Supabase keeps it in localStorage), then let pages render
  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((u) => active && setUser(u))
      .finally(() => active && setAuthReady(true));

    // Logged out elsewhere (other tab, expired session): clear the user here too
    const unsubscribe = onSignedOut(() => setUser(null));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Live notifications while logged in (reconnects for each new login)
  const userId = user?.user_id;
  useEffect(() => {
    if (!userId) return undefined;
    return connectNotifications((notification) => {
      toast(notification.message, 'info');
      refresh();
    });
  }, [userId, toast, refresh]);

  const value = useMemo(
    () => ({ user, setUser, authReady, version, refresh, toast, toasts }),
    [user, authReady, version, refresh, toast, toasts]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Hook used by every component that needs session state
export function useApp() {
  return useContext(AppContext);
}
