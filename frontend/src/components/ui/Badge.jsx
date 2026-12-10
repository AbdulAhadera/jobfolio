/**
 * Badge.jsx - Small status label with a colored dot (scannable at a glance).
 * tone: success | warning | danger | info | neutral (colors are theme variables in index.css).
 * Usage: <Badge tone={statusTone(status)}>{status}</Badge>
 */
const TONES = {
  success: 'bg-success-bg text-success-fg',
  warning: 'bg-warning-bg text-warning-fg',
  danger: 'bg-danger-bg text-danger-fg',
  info: 'bg-info-bg text-info-fg',
  neutral: 'bg-neutral-bg text-neutral-fg',
};

export default function Badge({ tone = 'neutral', dot = true, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>
      {dot && <span className="size-1.5 shrink-0 rounded-sm bg-current" />}
      {children}
    </span>
  );
}

// Plain counter chip (sidebar menu, tab counts)
export function Count({ children, active = false }) {
  return (
    <span className={`min-w-5 rounded-sm px-1.5 text-center text-[11px] font-bold leading-5 ${active ? 'bg-white/20 text-white' : 'bg-accent text-accent-fg'}`}>
      {children}
    </span>
  );
}
