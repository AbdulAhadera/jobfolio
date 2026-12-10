/**
 * useRun.js - Helper to run a service call (write) with consistent feedback:
 * shows a success toast, refreshes all screens, or shows the error message as a red toast.
 * Returns a promise, so <Button onClick={() => run(...)}> shows its spinner until the call finishes.
 * Usage: const run = useRun();  run(() => someService(...), 'Saved.', onDone)
 */
import { useApp } from '../context/AppContext.jsx';
import { track } from './activity.js';

export default function useRun() {
  const { toast, refresh } = useApp();
  return function run(action, successMessage, onDone) {
    return track(action())
      .then((result) => {
        if (successMessage) toast(successMessage, 'success');
        refresh();
        if (onDone) onDone(result);
        return result;
      })
      .catch((err) => {
        toast(err.message, 'danger');
      });
  };
}
