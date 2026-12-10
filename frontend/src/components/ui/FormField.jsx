/**
 * FormField.jsx - Label above the control, optional hint or error below.
 * Also exports the shared classes used by every input / select / textarea.
 */

// Shared look for text inputs and selects
export const inputClass =
  'h-9 w-full rounded-sm border border-line-strong bg-surface px-3 text-sm text-fg placeholder:text-subtle ' +
  'transition-colors hover:border-subtle focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/15 ' +
  'disabled:border-line disabled:bg-surface-alt disabled:text-muted';

// Same look for multi-line text
export const textareaClass = inputClass.replace('h-9', 'min-h-20 py-2 leading-relaxed');

// Auto-width version for toolbar filters
export const filterClass = inputClass.replace('w-full', 'w-auto');

export default function FormField({ label, htmlFor, required, hint, error, className = '', children }) {
  return (
    <div className={`mb-4 ${className}`}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-fg">
        {label}
        {required && <span className="text-danger-fg"> *</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-danger-fg">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

// Coloured message box for forms and pages. tone: info | warning | danger | success
const ALERTS = {
  info: 'border-accent-line bg-info-bg text-info-fg',
  warning: 'border-warning-bg bg-warning-bg text-warning-fg',
  danger: 'border-danger-bg bg-danger-bg text-danger-fg',
  success: 'border-success-bg bg-success-bg text-success-fg',
};

export function Alert({ tone = 'info', icon: Icon, title, children, action, className = '' }) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={`flex items-start gap-2.5 rounded-sm border px-3 py-2.5 text-sm ${ALERTS[tone]} ${className}`}>
      {Icon && <Icon size={18} className="mt-px shrink-0" />}
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5 opacity-90' : ''}>{children}</div>}
      </div>
      {action}
    </div>
  );
}
