/**
 * useAsync.js - Small hook: runs an async service call and exposes { data, loading, error, reload }.
 *  - loading is true only for the FIRST load (pages show skeletons). Later reloads keep the old data on
 *    screen and only show the thin progress bar, so nothing flickers.
 * It re-runs when `deps` change AND whenever the global `version` counter changes
 * (services call refresh() after a write, so every screen shows fresh data).
 */
import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { track } from './activity.js';

export default function useAsync(fn, deps = []) {
  const { version } = useApp();
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    track(fn())
      .then((data) => active && setState({ data, loading: false, error: null }))
      .catch((error) => active && setState((s) => ({ data: s.data, loading: false, error })));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
