/**
 * Sidebar.jsx - Navy sidebar: logo, grouped navigation (with sub-items and count badges), user card + logout.
 *  - collapsed (desktop): icons only
 *  - mobileOpen (phones): slides in over the content
 * Colors come from the --color-sidebar-* theme variables.
 */
import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { TbChevronDown, TbLogout } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import { logout as signOut } from '../../services/authService.js';
import { NAV } from './navConfig.js';
import Logo from '../brand/Logo.jsx';
import Avatar from '../ui/Avatar.jsx';
import { Count } from '../ui/Badge.jsx';

// Active item = royal blue block; others light text on navy
const linkClass = (isActive, extra = '') =>
  `group flex h-9 items-center gap-2.5 rounded-sm px-2.5 text-sm font-medium transition-colors ${extra} ${
    isActive ? 'bg-accent text-white' : 'text-sidebar-fg hover:bg-sidebar-hover hover:text-white'
  }`;

export default function Sidebar({ user, collapsed, mobileOpen, counts, onNavigate }) {
  const { setUser } = useApp();
  const navigate = useNavigate();
  const groups = NAV[user.role_name] || [];
  const visibility = mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0';
  const width = collapsed ? 'md:w-16' : 'md:w-64';

  async function logout() {
    await signOut();
    setUser(null);
    navigate('/login');
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar transition-transform md:static md:transition-[width] ${visibility} ${width}`}
    >
      <div className={`flex h-14 shrink-0 items-center border-b border-sidebar-line ${collapsed ? 'md:justify-center' : ''} px-4`}>
        <Logo tone="dark" size={28} showText={!collapsed} />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main">
        {groups.map((group) => (
          <div key={group.section} className="mb-5 last:mb-0">
            {!collapsed && (
              <p className="mb-1.5 px-2.5 text-[11px] font-bold uppercase tracking-wider text-sidebar-muted">{group.section}</p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem key={item.label} item={item} collapsed={collapsed} counts={counts} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Signed-in user */}
      <div className={`flex shrink-0 items-center gap-2.5 border-t border-sidebar-line p-3 ${collapsed ? 'md:flex-col' : ''}`}>
        <Avatar name={user.full_name} tone="sidebar" />
        {!collapsed && (
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold text-white">{user.full_name}</p>
            <p className="truncate text-xs text-sidebar-muted">{user.email}</p>
          </div>
        )}
        <button
          onClick={logout} aria-label="Log out" title="Log out"
          className="grid size-8 shrink-0 place-items-center rounded-sm text-sidebar-muted hover:bg-sidebar-hover hover:text-white"
        >
          <TbLogout size={18} />
        </button>
      </div>
    </aside>
  );
}

// One menu entry: a plain link, or an expandable parent with sub-items
function NavItem({ item, collapsed, counts, onNavigate }) {
  const { pathname } = useLocation();
  const Icon = item.icon;
  const childActive = Boolean(item.children) && item.children.some((c) => pathname.startsWith(c.to));
  const [open, setOpen] = useState(true);
  const count = item.badge ? counts?.[item.badge] : 0;

  if (!item.children) {
    return (
      <NavLink to={item.to} end onClick={onNavigate} title={item.label} className={({ isActive }) => linkClass(isActive)}>
        {({ isActive }) => (
          <>
            <Icon size={19} className="shrink-0" />
            {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
            {!collapsed && count > 0 && <Count active={isActive}>{count}</Count>}
          </>
        )}
      </NavLink>
    );
  }

  // Collapsed sidebar: parent icon links to its first child
  if (collapsed) {
    return (
      <NavLink to={item.children[0].to} onClick={onNavigate} title={item.label} className={() => linkClass(childActive)}>
        <Icon size={19} className="shrink-0" />
      </NavLink>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)} aria-expanded={open}
        className={`flex h-9 w-full items-center gap-2.5 rounded-sm px-2.5 text-sm font-medium transition-colors hover:bg-sidebar-hover hover:text-white ${
          childActive ? 'text-white' : 'text-sidebar-fg'
        }`}
      >
        <Icon size={19} className="shrink-0" />
        <span className="flex-1 truncate text-left">{item.label}</span>
        <TbChevronDown size={15} className={`transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && (
        <div className="ml-[21px] mt-0.5 space-y-0.5 border-l border-sidebar-line pl-2.5">
          {item.children.map((child) => (
            <NavLink key={child.to} to={child.to} end onClick={onNavigate} className={({ isActive }) => linkClass(isActive, 'h-8')}>
              <span className="truncate">{child.label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}
