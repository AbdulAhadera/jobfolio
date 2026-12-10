/**
 * StatusStepper.jsx - Application progress at a glance:
 * Submitted > Under Review > Shortlisted > Interview > Selected.
 * Rejected / Withdrawn end the line with a red / grey step after the last stage reached.
 * props: status (current), history ([{ new_status }]) to know which stages were reached
 */
import { TbCheck, TbX } from 'react-icons/tb';

const STEPS = ['Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected'];
const SHORT = { 'Interview Scheduled': 'Interview' };

export default function StatusStepper({ status, history = [] }) {
  const ended = status === 'Rejected' || status === 'Withdrawn';
  const reached = new Set(history.map((h) => h.new_status));
  const lastReached = Math.max(0, ...STEPS.map((s, i) => (reached.has(s) || s === status ? i : -1)));

  // Build the visible steps
  let steps = STEPS.map((label, i) => ({
    label,
    state: i < lastReached || (i === lastReached && status === 'Selected') ? 'done' : i === lastReached && !ended ? 'current' : 'todo',
  }));
  if (ended) {
    steps = steps.slice(0, lastReached + 1).map((s) => ({ ...s, state: 'done' }));
    steps.push({ label: status, state: status === 'Rejected' ? 'danger' : 'stopped' });
  }

  return (
    <ol className="flex w-full items-start" aria-label="Application progress">
      {steps.map((step, i) => (
        <li key={step.label} className="flex min-w-0 flex-1 flex-col items-center text-center">
          <div className="flex w-full items-center">
            <span className={`h-0.5 flex-1 ${i === 0 ? 'bg-transparent' : step.state === 'todo' ? 'bg-line' : 'bg-accent'}`} />
            <Marker state={step.state} index={i + 1} />
            <span className={`h-0.5 flex-1 ${i === steps.length - 1 ? 'bg-transparent' : steps[i + 1].state === 'todo' ? 'bg-line' : 'bg-accent'}`} />
          </div>
          <span
            className={`mt-2 hidden max-w-full truncate px-1 text-xs font-semibold sm:block ${
              step.state === 'todo' ? 'text-subtle' : step.state === 'danger' ? 'text-danger-fg' : step.state === 'current' ? 'text-accent' : 'text-fg'
            }`}
          >
            {SHORT[step.label] || step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Marker({ state, index }) {
  const base = 'grid size-7 shrink-0 place-items-center rounded-sm text-xs font-bold';
  if (state === 'done') return <span className={`${base} bg-accent text-white`}><TbCheck size={15} /></span>;
  if (state === 'current') return <span className={`${base} bg-surface text-accent ring-2 ring-accent`}>{index}</span>;
  if (state === 'danger') return <span className={`${base} bg-danger-fg text-white`}><TbX size={15} /></span>;
  if (state === 'stopped') return <span className={`${base} bg-neutral-fg text-white`}><TbX size={15} /></span>;
  return <span className={`${base} bg-surface-alt text-subtle ring-1 ring-line`}>{index}</span>;
}
