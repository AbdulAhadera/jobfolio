/**
 * Modal.jsx - Centered dialog: title (+ optional description), body, footer for action buttons.
 * Closes on the X button, on the Escape key and on a click outside.
 * size: 'md' (default) | 'lg'
 */
import { useEffect } from 'react';
import { TbX } from 'react-icons/tb';

export default function Modal({ title, description, onClose, children, footer, size = 'md' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4" onMouseDown={onClose}>
      <div
        role="dialog" aria-modal="true" aria-label={title}
        className={`flex max-h-full w-full flex-col rounded-sm border border-line bg-surface shadow-xl shadow-brand-navy/10 ${size === 'lg' ? 'max-w-2xl' : 'max-w-lg'}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-bold">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          <button aria-label="Close" onClick={onClose} className="rounded-sm p-1 text-muted hover:bg-surface-alt hover:text-fg">
            <TbX size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line bg-surface-alt px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
