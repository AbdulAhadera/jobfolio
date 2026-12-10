/**
 * navConfig.js - Sidebar menu per role (this is what simulates RBAC in the UI).
 * Structure: NAV[role_name] = [ { section, items: [ { label, icon, to, badge? } or { label, icon, children: [{ label, to }] } ] } ]
 * badge: 'unread' shows the unread-notification count next to the menu item.
 * Add or remove menu entries here. Routes must exist in src/routes/AppRoutes.jsx.
 */
import {
  TbLayoutDashboard, TbBriefcase, TbFileText, TbCalendarEvent, TbUser, TbBell,
  TbBuilding, TbUsers, TbReport, TbClipboardCheck, TbUserCheck,
} from 'react-icons/tb';

export const NAV = {
  Student: [
    { section: 'Overview', items: [{ label: 'Dashboard', icon: TbLayoutDashboard, to: '/student' }] },
    {
      section: 'Internships',
      items: [
        { label: 'Browse Internships', icon: TbBriefcase, to: '/student/internships' },
        {
          label: 'Applications', icon: TbFileText,
          children: [
            { label: 'My Applications', to: '/student/applications' },
            { label: 'Interviews', to: '/student/interviews' },
          ],
        },
      ],
    },
    {
      section: 'Account',
      items: [
        { label: 'Profile & CV', icon: TbUser, to: '/student/profile' },
        { label: 'Notifications', icon: TbBell, to: '/student/notifications', badge: 'unread' },
      ],
    },
  ],
  Employer: [
    { section: 'Overview', items: [{ label: 'Dashboard', icon: TbLayoutDashboard, to: '/employer' }] },
    {
      section: 'Recruitment',
      items: [
        { label: 'My Postings', icon: TbBriefcase, to: '/employer/postings' },
        {
          label: 'Candidates', icon: TbUsers,
          children: [
            { label: 'Applicants', to: '/employer/applicants' },
            { label: 'Interviews', to: '/employer/interviews' },
          ],
        },
      ],
    },
    { section: 'Account', items: [{ label: 'Company Profile', icon: TbBuilding, to: '/employer/company' }] },
  ],
  'Placement Officer': [
    { section: 'Overview', items: [{ label: 'Dashboard', icon: TbLayoutDashboard, to: '/officer' }] },
    {
      section: 'Approvals',
      items: [
        {
          label: 'Approvals', icon: TbClipboardCheck,
          children: [
            { label: 'Employer Approvals', to: '/officer/employers' },
            { label: 'Posting Approvals', to: '/officer/postings' },
          ],
        },
      ],
    },
    {
      section: 'Administration',
      items: [
        { label: 'Users', icon: TbUserCheck, to: '/officer/users' },
        { label: 'Placement Report', icon: TbReport, to: '/officer/report' },
      ],
    },
  ],
};

// Home route per role (used after login and for redirects)
export const HOME = { Student: '/student', Employer: '/employer', 'Placement Officer': '/officer' };

// Flat list of every menu link with its section (used for the breadcrumb in the top bar)
export function flatLinks(roleName) {
  const links = [];
  (NAV[roleName] || []).forEach((group) =>
    group.items.forEach((item) => {
      if (item.to) links.push({ label: item.label, to: item.to, section: group.section });
      (item.children || []).forEach((c) => links.push({ label: c.label, to: c.to, section: item.label }));
    })
  );
  return links;
}
