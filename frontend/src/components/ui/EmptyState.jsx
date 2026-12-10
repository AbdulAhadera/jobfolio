/**
 * EmptyState.jsx - Message shown when a list has no rows. Optional icon and action button.
 */
import { TbInbox } from 'react-icons/tb';

export default function EmptyState({ title = 'No records', hint, icon: Icon = TbInbox, action, compact = false }) {
  return (
    <div className={`flex flex-col items-center text-center ${compact ? 'gap-1.5 px-4 py-6' : 'gap-2 px-4 py-12'}`}>
      <span className="grid size-11 place-items-center rounded-sm bg-accent-soft text-accent">
        <Icon size={22} />
      </span>
      <p className="font-bold">{title}</p>
      {hint && <p className="max-w-sm text-sm text-muted">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
