/**
 * Timeline.jsx - Vertical list of events (status history). Newest first.
 * items: [{ id, title, meta, tone?, detail? }]   tone: success | warning | danger | info | neutral
 */
const DOTS = {
  success: 'bg-success-fg', warning: 'bg-warning-fg', danger: 'bg-danger-fg', info: 'bg-info-fg', neutral: 'bg-line-strong',
};

export default function Timeline({ items }) {
  if (items.length === 0) return <p className="text-sm text-muted">No history yet.</p>;
  return (
    <ol className="relative">
      {items.map((item, i) => (
        <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
          {i < items.length - 1 && <span className="absolute left-[5px] top-4 h-full w-px bg-line" aria-hidden="true" />}
          <span className={`relative mt-1.5 size-[11px] shrink-0 rounded-sm ring-4 ring-surface ${DOTS[item.tone || 'neutral']}`} />
          <div className="min-w-0">
            <div className="text-sm font-semibold">{item.title}</div>
            <div className="text-xs text-muted">{item.meta}</div>
            {item.detail && <div className="mt-1 text-sm">{item.detail}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
