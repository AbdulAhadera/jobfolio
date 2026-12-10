/**
 * AuthLayout.jsx - Split screen for Sign in / Register:
 * left = the form on white, right = navy brand panel with three key facts and a switch button.
 * The brand panel is hidden on small screens.
 */
import { Link } from 'react-router-dom';
import { TbBellRinging, TbClipboardCheck, TbShieldCheck } from 'react-icons/tb';
import Logo from '../brand/Logo.jsx';

const FACTS = [
  { icon: TbClipboardCheck, title: 'Track every application', text: 'From Submitted to Selected, with a full status history.' },
  { icon: TbBellRinging, title: 'Live updates', text: 'Get notified the moment an employer moves your application.' },
  { icon: TbShieldCheck, title: 'Verified employers only', text: 'Every company and posting is approved by the Placement Office.' },
];

export default function AuthLayout({ title, subtitle, panelTitle, panelText, panelLink, panelLinkLabel, children }) {
  return (
    <div className="flex min-h-screen bg-surface">
      {/* Form side */}
      <div className="flex flex-1 flex-col px-6 py-8 sm:px-12">
        <Logo size={30} />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-[26px] font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="mb-7 mt-1.5 text-sm text-muted">{subtitle}</p>}
          {children}
        </div>
        <p className="text-xs text-subtle">Bahria University Karachi · Placement Office</p>
      </div>

      {/* Brand side */}
      <div className="hidden w-[44%] max-w-2xl flex-col justify-between bg-sidebar p-12 text-sidebar-fg lg:flex">
        <Logo tone="dark" size={30} />
        <div>
          <h2 className="max-w-md text-3xl font-extrabold leading-tight tracking-tight text-white">{panelTitle}</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed">{panelText}</p>
          <ul className="mt-9 space-y-5">
            {FACTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-sidebar-hover text-brand-sky">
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
          className="inline-flex h-10 w-fit items-center rounded-sm border border-sidebar-muted px-5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-sidebar-hover"
        >
          {panelLinkLabel}
        </Link>
      </div>
    </div>
  );
}
