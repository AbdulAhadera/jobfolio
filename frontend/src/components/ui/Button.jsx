/**
 * Button.jsx - Standard button with a built-in loading state.
 * variant: 'primary' (main action) | 'default' (white, bordered) | 'soft' (light accent) | 'danger' (red text)
 *          | 'destructive' (solid red, confirm dialogs) | 'ghost'
 * size:    'md' (default) | 'sm' (inside table rows)
 * icon:    optional react-icons component shown before the label.
 * Loading: pass loading={true}, OR let onClick return a promise (e.g. () => run(...)):
 *          the button shows a spinner and is disabled until the promise settles.
 *
 * <IconButton icon={TbBell} label="Notifications" />  square icon-only button (label = tooltip + screen readers)
 */
import { useEffect, useRef, useState } from 'react';
import Spinner from './Spinner.jsx';

const VARIANTS = {
  primary: 'bg-accent text-accent-fg border-accent hover:bg-accent-hover hover:border-accent-hover',
  default: 'bg-surface text-fg border-line-strong hover:bg-surface-alt hover:border-subtle',
  soft: 'bg-accent-soft text-accent border-accent-soft hover:border-accent-line',
  danger: 'bg-surface text-danger-fg border-line-strong hover:bg-danger-bg hover:border-danger-bg',
  destructive: 'bg-danger-fg text-white border-danger-fg hover:opacity-90',
  ghost: 'bg-transparent text-muted border-transparent hover:bg-surface-alt hover:text-fg',
};

const SIZES = {
  md: 'h-9 px-3.5 text-sm gap-2',
  sm: 'h-8 px-2.5 text-[13px] gap-1.5',
};

// Keeps the spinner on while an async onClick runs
function useAsyncClick(onClick) {
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function handleClick(e) {
    const result = onClick?.(e);
    if (result && typeof result.then === 'function') {
      setBusy(true);
      result.finally(() => mounted.current && setBusy(false));
    }
  }
  return [busy, handleClick];
}

export default function Button({
  variant = 'default', size = 'md', icon: Icon, loading = false, children, className = '',
  type = 'button', onClick, disabled, ...rest
}) {
  const [busy, handleClick] = useAsyncClick(onClick);
  const spinning = loading || busy;

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled || spinning}
      aria-busy={spinning || undefined}
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-sm border font-semibold transition-colors disabled:opacity-55 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {spinning ? <Spinner size={size === 'sm' ? 14 : 16} /> : Icon && <Icon className="shrink-0" size={size === 'sm' ? 15 : 17} />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, onClick, className = '', children, disabled, ...rest }) {
  const [busy, handleClick] = useAsyncClick(onClick);
  return (
    <button
      type="button" aria-label={label} title={label} onClick={handleClick} disabled={busy || disabled}
      className={`relative inline-grid size-9 shrink-0 place-items-center rounded-sm text-muted transition-colors hover:bg-surface-alt hover:text-fg disabled:opacity-55 ${className}`}
      {...rest}
    >
      {busy ? <Spinner size={18} /> : <Icon size={19} />}
      {children}
    </button>
  );
}
