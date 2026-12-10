/**
 * Tabs.jsx - Tab strip. The parent owns the active tab and renders the matching content.
 * tabs: [{ id, label, count? }]
 */
export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist">
      {tabs.map((tab) => {
        const on = active === tab.id;
        return (
          <button
            key={tab.id} role="tab" aria-selected={on} onClick={() => onChange(tab.id)}
            className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
              on ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-fg'
            }`}
          >
            {tab.label}
            {tab.count != null && (
              <span className={`rounded-sm px-1.5 text-[11px] leading-5 ${on ? 'bg-accent-soft text-accent' : 'bg-neutral-bg text-neutral-fg'}`}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
