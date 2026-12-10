/**
 * Spinner.jsx - Loading indicators.
 *  - <Spinner />      small rotating icon (buttons, inline)
 *  - <PageLoader />   full-screen brand loader (app start, restoring the login)
 */
import { TbLoader2 } from 'react-icons/tb';
import { LogoMark } from '../brand/Logo.jsx';

export default function Spinner({ size = 16, className = '' }) {
  return <TbLoader2 size={size} className={`shrink-0 animate-spin ${className}`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading your workspace' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-page" role="status" aria-live="polite">
      <LogoMark size={48} />
      <div className="h-1 w-40 overflow-hidden rounded-sm bg-accent-soft">
        <div className="h-full w-2/5 animate-progress bg-accent" />
      </div>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}
