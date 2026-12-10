/**
 * activity.js - Counts API calls that are in flight, for the thin progress bar under the top bar.
 *  - track(promise)  wrap any request (useAsync and useRun do this for you)
 *  - useBusy()       true while at least one request is running (after a short delay, so fast calls don't flash)
 */
import { useEffect, useState, useSyncExternalStore } from 'react';

let pending = 0;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export function track(promise) {
  pending += 1;
  emit();
  return Promise.resolve(promise).finally(() => {
    pending -= 1;
    emit();
  });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useBusy(delay = 150) {
  const active = useSyncExternalStore(subscribe, () => pending > 0);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!active) return setVisible(false);
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [active, delay]);
  return visible;
}
