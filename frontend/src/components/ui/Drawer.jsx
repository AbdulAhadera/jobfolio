/**
 * Drawer.jsx - Side panel that slides in from the right (details view).
 * Same behaviour as Modal: X button, Escape key, click outside.
 */
import { useEffect } from 'react';
import { TbX } from 'react-icons/tb';

export default function Drawer({ title, subtitle, onClose, children, footer }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-overlay" onMouseDown={onClose}>
      <aside
        aria-label={title}
        className="flex h-full w-full max-w-md flex-col border-l border-line bg-surface shadow-xl shadow-brand-navy/10"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-bold">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate text-sm text-muted">{subtitle}</p>}
          </div>
          <button aria-label="Close" onClick={onClose} className="rounded-sm p-1 text-muted hover:bg-surface-alt hover:text-fg">
            <TbX size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line bg-surface-alt px-5 py-3">{footer}</div>}
      </aside>
    </div>
  );
}
