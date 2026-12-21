/**
 * AuthLayout.jsx - Split screen for Sign in / Register, paper-cut style:
 * flat colours, stacked sheets, hard offset shadows, square corners (rounded-sm), no gradients or blur.
 * left = the form on a card with sheets of paper behind it,
 * right = navy brand panel built from cut-paper layers, with three key facts and a switch button.
 * The brand panel is hidden on small screens.
 */
import { Link } from 'react-router-dom';
import { TbBellRinging, TbClipboardCheck, TbShieldCheck, TbArrowRight } from 'react-icons/tb';
import Logo from '../brand/Logo.jsx';

const FACTS = [
  { icon: TbClipboardCheck, title: 'Track every application', text: 'From Submitted to Selected, with a full status history.' },
  { icon: TbBellRinging, title: 'Live updates', text: 'Get notified the moment an employer moves your application.' },
  { icon: TbShieldCheck, title: 'Verified employers only', text: 'Every company and posting is approved by the Placement Office.' },
];

// Cut-paper shapes: flat polygons, each with a hard (zero-blur) shadow that follows the cut edge
const hardShadow = (y = 3) => ({ filter: `drop-shadow(0 ${y}px 0 rgba(0,0,0,0.28))` });

function Paper({ className = '', clip, shadow = 3, children }) {
  return (
    <div className={`pointer-events-none absolute ${className}`} style={hardShadow(shadow)} aria-hidden="true">
      <div className="size-full" style={{ clipPath: clip }}>{children}</div>
    </div>
  );
}

export default function AuthLayout({ title, subtitle, panelTitle, panelText, panelLink, panelLinkLabel, children }) {
  return (
    <div className="flex min-h-screen bg-surface">
      {/* Form side */}
      <div className="relative flex flex-1 flex-col overflow-hidden px-6 py-8 sm:px-12">
        <Logo size={30} />  

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="rounded-sm border border-slate-300 bg-white p-7 sm:p-9">
          
            <h1 className="text-[28px] font-extrabold tracking-tight">{title}</h1>
            {subtitle && <p className="mb-2 mt-1.5 text-sm text-muted">{subtitle}</p>}
            {children}
          </div>
        </div>

        <p className="text-center text-xs text-subtle sm:text-left">Bahria University Karachi · Placement Office</p>
      </div>

      {/* Brand side */}
      <div className="relative hidden w-[44%] max-w-2xl flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-fg lg:flex">
        {/* paper layers: overlapping flat sheets, lighter ones on top */}
        <Paper className="-right-10 -top-10 h-80 w-96" clip="polygon(30% 0, 100% 0, 100% 100%, 0 70%)" shadow={4}>
          <div className="size-full bg-white/[0.05]" />
        </Paper>
        <Paper className="-right-6 -top-6 h-56 w-72" clip="polygon(45% 0, 100% 0, 100% 100%, 0 55%)" shadow={4}>
          <div className="size-full bg-white/[0.07]" />
        </Paper>
        <Paper className="-bottom-8 -left-8 h-72 w-96" clip="polygon(0 25%, 100% 100%, 0 100%)" shadow={-4}>
          <div className="size-full bg-white/[0.05]" />
        </Paper>
        <Paper className="-bottom-4 -left-4 h-44 w-64" clip="polygon(0 35%, 100% 100%, 0 100%)" shadow={-4}>
          <div className="size-full bg-brand-sky/20" />
        </Paper>

        <div className="relative">
          <Logo tone="dark" size={30} />
        </div>

        <div className="relative">
          <h2 className="max-w-md text-3xl font-extrabold leading-tight tracking-tight text-white">{panelTitle}</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed">{panelText}</p>
          <ul className="mt-9 space-y-4">
            {FACTS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex gap-3.5 rounded-sm border border-white/10 border-l-4 border-l-brand-sky bg-sidebar-hover p-4 shadow-[4px_4px_0_0_rgba(0,0,0,0.3)]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-sidebar text-brand-sky">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="font-bold text-white">{title}</p>
                  <p className="text-sm text-sidebar-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <Link
          to={panelLink}
          className="relative inline-flex h-11 w-fit items-center gap-2 rounded-sm border border-white bg-white px-5 text-sm font-bold text-sidebar shadow-[4px_4px_0_0_rgba(0,0,0,0.35)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_rgba(0,0,0,0.35)] active:translate-x-1 active:translate-y-1 active:shadow-none"
        >
          {panelLinkLabel}
          <TbArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}