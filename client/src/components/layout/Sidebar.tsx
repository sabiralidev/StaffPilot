import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  FolderKanban,
  UserCog,
  Building2,
  Clock,
  ClipboardList,
  Bell,
  Settings,
  X,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../constants/roles';
import { useState } from 'react';
import BrandMark from '../ui/BrandMark';

const NAV_ITEMS = Object.freeze({
  [ROLES.SUPER_ADMIN]: [
    {
      section: 'Workspace',
      items: [
        { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
        { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
        { to: '/admin/users', label: 'Users & Roles', icon: UserCog },
        { to: '/admin/teams', label: 'Teams', icon: Building2 },
        { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
      ],
    },
    {
      section: 'Management',
      items: [
        { to: '/admin/notifications', label: 'Notifications', icon: Bell },
        { to: '/admin/settings', label: 'Settings', icon: Settings },
      ],
    },
  ],
  [ROLES.TEAM_LEAD]: [
    {
      section: 'Workspace',
      items: [
        { to: '/lead/dashboard', label: 'Overview', icon: LayoutDashboard },
        { to: '/lead/notifications', label: 'Notifications', icon: Bell },
      ],
    },
    {
      section: 'My Team',
      items: [
        { to: '/lead/interns', label: 'Interns', icon: Users },
        { to: '/lead/attendance', label: 'Attendance', icon: Clock },
      ],
    },
    {
      section: 'Work',
      items: [
        { to: '/lead/projects', label: 'Projects', icon: FolderKanban },
        { to: '/lead/tasks', label: 'Tasks', icon: ClipboardList },
      ],
    },
  ],
  [ROLES.INTERN]: [
    {
      section: 'Workspace',
      items: [
        { to: '/intern/dashboard', label: 'Overview', icon: LayoutDashboard },
        { to: '/intern/notifications', label: 'Notifications', icon: Bell },
      ],
    },
    {
      section: 'My Work',
      items: [
        { to: '/intern/projects', label: 'Projects', icon: FolderKanban },
        { to: '/intern/tasks', label: 'Tasks', icon: ClipboardList },
        { to: '/intern/attendance', label: 'Attendance', icon: CalendarCheck },
      ],
    },
  ],
});

const Sidebar = ({ onDismiss }: { onDismiss?: () => void }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  if (!user?.role) return null;

  const sections = NAV_ITEMS[user.role] || [];
  const isActive = (to: string) => {
    if (to.endsWith('/dashboard')) {
      return location.pathname === to;
    }
    return location.pathname.startsWith(to);
  };

  return (
    <aside
      data-collapsed={collapsed}
      className={`sp-sidebar sticky top-0 shrink-0 ${onDismiss ? 'flex' : 'hidden lg:flex'} h-dvh flex-col transition-[width] duration-200 ${
        collapsed ? 'w-[76px]' : 'w-60'
      }`}
    >
      <div className="sp-sidebar-brand">
        <div className="flex min-w-0 items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center">
            <BrandMark className="h-9 w-9" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="truncate text-[17px] font-semibold tracking-tight text-white">StaffPilot</h1>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss || (() => setCollapsed((c) => !c))}
          aria-label={onDismiss ? 'Close navigation' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="sp-sidebar-toggle"
        >
          {onDismiss ? <X size={18} /> : collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="sp-sidebar-nav flex-1 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.section}>
            {!collapsed && (
              <p className="sp-sidebar-section">
                {section.section}
              </p>
            )}
            <ul className="space-y-1">
              {section.items.map(({ to, label, icon: Icon }) => {
                const active = isActive(to);
                return (
                  <li key={to}>
                    <NavLink
                      to={to}
                      onClick={onDismiss}
                      aria-label={label}
                      className={`btn-sidebar ${active ? 'btn-sidebar-active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
                      title={collapsed ? label : undefined}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

    </aside>
  );
};

export default Sidebar;
