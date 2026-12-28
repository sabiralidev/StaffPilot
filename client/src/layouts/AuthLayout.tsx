import { Link } from 'react-router-dom';
import { CalendarCheck, FolderKanban, Users } from 'lucide-react';
import BrandMark from '../components/ui/BrandMark';

export const AuthLayout = ({
  children,
  title,
  subtitle,
  footerCta,
  footerLink,
  footerLinkText,
}) => {
  return (
    <div className="sp-auth-shell">
      <div className="sp-auth-card">
        <aside className="sp-auth-aside">
          <div className="flex items-center gap-3">
            <BrandMark className="h-11 w-11" />
            <span className="text-xl font-semibold tracking-tight">StaffPilot</span>
          </div>
          <div className="sp-auth-aside-content">
            <h1>Work together.<br />Stay in sync.</h1>
            <div className="space-y-4">
              <p><CalendarCheck size={18} /> Attendance and work hours</p>
              <p><Users size={18} /> Teams and staff management</p>
              <p><FolderKanban size={18} /> Projects and assignments</p>
            </div>
          </div>
        </aside>
        <div className="sp-auth-main animate-fade-in">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <BrandMark className="h-10 w-10" />
            <span className="text-lg font-semibold tracking-tight text-slate-900">StaffPilot</span>
          </div>
          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
            {subtitle && <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>}
          </div>
          {children}
          {footerCta && (
            <p className="mt-7 text-center text-sm text-slate-600">
              {footerCta}{' '}
              <Link to={footerLink || '#'} className="font-semibold text-brand-600 transition-colors hover:text-brand-700">{footerLinkText || 'Click here'}</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
