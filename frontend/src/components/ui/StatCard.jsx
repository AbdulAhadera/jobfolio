/**
 * StatCard.jsx - Number tile for dashboards: icon, label, big value, optional hint.
 * Shows a skeleton while value is undefined/null and loading is true.
 * tone: accent | success | warning | danger | neutral
 */
import { Skeleton } from './Skeleton.jsx';

const TONES = {
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-bg text-success-fg',
  warning: 'bg-warning-bg text-warning-fg',
  danger: 'bg-danger-bg text-danger-fg',
  neutral: 'bg-neutral-bg text-neutral-fg',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'accent', loading = false, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-sm border border-line bg-surface p-4 text-left ${onClick ? 'transition-colors hover:border-accent-line' : ''}`}
    >
      {Icon && (
        <span className={`grid size-10 shrink-0 place-items-center rounded-sm ${TONES[tone]}`}>
          <Icon size={20} />
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
        {loading && value == null ? (
          <Skeleton className="mt-1.5 h-6 w-12" />
        ) : (
          <p className="tabular text-2xl font-extrabold leading-tight">{value ?? 0}</p>
        )}
        {hint && <p className="truncate text-xs text-subtle">{hint}</p>}
      </div>
    </Tag>
  );
}
