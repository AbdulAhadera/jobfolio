/**
 * Logo.jsx - JobFolio logo drawn in SVG (sharp at any size, colors come from the brand theme tokens).
 *  - <LogoMark />            the briefcase icon only
 *  - <Logo />                icon + "JobFolio" wordmark
 * tone: 'light' (on white backgrounds) | 'dark' (on the navy sidebar / auth panel)
 */
export function LogoMark({ size = 32, tone = 'light', className = '' }) {
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 40 34" className={`shrink-0 ${className}`} aria-hidden="true">
      {/* Handle */}
      <path
        d="M14 2h12a3 3 0 0 1 3 3v5h-3.6V5.6H14.6V10H11V5a3 3 0 0 1 3-3z"
        className={tone === 'dark' ? 'fill-brand-sky' : 'fill-brand-deep'}
      />
      {/* Case */}
      <rect x="1" y="9" width="35" height="22" rx="3.5" className="fill-brand-blue" />
      <path d="M1 13c8 1 13 4 17 9v9H4.5A3.5 3.5 0 0 1 1 27.5z" className="fill-brand-deep" opacity="0.35" />
      {/* Document */}
      <rect x="9" y="14" width="18" height="12.5" rx="1.5" className="fill-white" />
      <rect x="12" y="17.2" width="11" height="2" rx="1" className="fill-brand-blue" opacity="0.45" />
      <rect x="12" y="21.4" width="7" height="2" rx="1" className="fill-brand-blue" opacity="0.45" />
      {/* Check badge */}
      <circle cx="32" cy="27" r="6.5" className="fill-brand-blue stroke-white" strokeWidth="2" />
      <path d="m29.2 27.1 2 2 3.7-3.9" fill="none" className="stroke-white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ size = 30, tone = 'light', showText = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} tone={tone} />
      {showText && (
        <span className="text-lg font-extrabold tracking-tight" style={{ fontSize: size * 0.62 }}>
          <span className={tone === 'dark' ? 'text-white' : 'text-brand-navy'}>Job</span>
          <span className={tone === 'dark' ? 'text-brand-sky' : 'text-brand-blue'}>Folio</span>
        </span>
      )}
    </span>
  );
}
