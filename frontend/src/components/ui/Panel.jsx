/**
 * Panel.jsx - White bordered section with an optional title bar.
 * props: title, subtitle, actions (right side of the title bar), flush (no body padding, for lists/tables)
 */
export default function Panel({ title, subtitle, icon: Icon, actions, flush = false, children, className = '' }) {
  return (
    <section className={`rounded-sm border border-line bg-surface ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            {Icon && <Icon size={18} className="shrink-0 text-accent" />}
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold">{title}</h2>
              {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={flush ? '' : 'p-4'}>{children}</div>
    </section>
  );
}
