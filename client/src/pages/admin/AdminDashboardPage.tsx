import { useState } from 'react';
import {
  Users, UserCog, FolderKanban, CalendarCheck, UserCheck, UserX,
  Clock, CalendarDays, ArrowUpRight, Activity,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  useDashboardStats, useAttendanceMonthly, useAttendanceTodayOverview, useAttendanceHistory,
} from '../../hooks/useApi';
import { Skeleton, CardSkeleton } from '../../components/ui/Skeleton';
import { ROLE_LABELS, ROLE_BADGE_CLASS, type Role } from '../../constants/roles';

type Day = { date: string; present: number; half: number; leave: number; totalMinutes: number };
type StaffMember = { _id?: string; id?: string; fullName?: string; username?: string; role?: Role; teamInfo?: { teamName?: string }; createdAt?: string };
type AttendanceRecord = { _id?: string; id?: string; user?: StaffMember; date?: string; checkIn?: string; checkOut?: string; status?: string };
type DashboardStats = { totalUsers: number; inactiveUsers: number; teamLeads: number; interns: number; recentRegistrations?: StaffMember[] };
type MonthlyReport = { monthLabel?: string; daily?: Day[]; totalWorkedHours: number; totalExpectedHours: number; attendancePercentage: number };
type TodayOverview = { totalUsers: number; totalPresent: number; totalAbsent: number; records?: AttendanceRecord[] };
type HistoryPage = { data?: AttendanceRecord[] };
type ChartRange = 'recent' | 'month';

const formatDate = (date?: string) => {
  if (!date) return '—';
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? '—' : value.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};
const formatTime = (date?: string) => {
  if (!date) return '—';
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? '—' : value.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
};
const initials = (name?: string) => name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'U';

const AVATAR_COLORS = ['sp-avatar-0', 'sp-avatar-1', 'sp-avatar-2'];

const STATUS_STYLE: Record<string, string> = {
  present: 'text-emerald-700 bg-emerald-50',
  paused: 'text-amber-700 bg-amber-50',
  absent: 'text-red-700 bg-red-50',
  half_day: 'text-amber-700 bg-amber-50',
  leave: 'text-brand-700 bg-brand-50',
};
const STATUS_LABEL: Record<string, string> = {
  present: 'Present', paused: 'Paused', absent: 'Absent', half_day: 'Half day', leave: 'Leave',
};

const MetricCard = ({ label, value, icon: Icon, subtitle }: {
  label: string; value: number | string; icon: typeof Users; subtitle?: string;
}) => (
  <div className="sp-metric card">
    <div className="min-w-0">
      <p className="sp-metric-label">{label}</p>
      <p className="sp-metric-value">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
    <span className="sp-metric-icon"><Icon size={19} strokeWidth={1.85} /></span>
  </div>
);

const AttendanceTrend = ({ days, loading, error, monthLabel }: {
  days: Day[]; loading: boolean; error: boolean; monthLabel?: string;
}) => {
  const [range, setRange] = useState<ChartRange>('recent');
  const today = new Date().toISOString().slice(0, 10);
  const visible = range === 'month' ? days : days.filter(day => day.date <= today).slice(-7);
  const max = Math.max(1, ...visible.map(day => day.present + day.half + day.leave));
  return (
    <section className="card sp-chart-panel">
      <div className="sp-panel-heading">
        <div>
          <h3 className="sp-panel-title">Attendance trend</h3>
          <p className="sp-panel-caption">{monthLabel || 'Current month'} · staff records</p>
        </div>
        <select aria-label="Attendance chart date range" className="sp-chart-select" value={range} onChange={event => setRange(event.target.value as ChartRange)}>
          <option value="recent">Latest 7 days</option>
          <option value="month">This month</option>
        </select>
      </div>
      {loading ? <Skeleton className="h-48 w-full" /> : error ? (
        <div className="sp-empty">Attendance data could not be loaded.</div>
      ) : !visible.length ? (
        <div className="sp-empty">No attendance records for this period.</div>
      ) : (
        <div className="sp-chart-scroll">
          <div className="sp-column-chart" style={{ minWidth: range === 'month' ? '620px' : '0' }}>
            <div className="sp-chart-grid" aria-hidden="true"><i /><i /><i /><i /><i /></div>
            {visible.map((day, index) => {
              const date = new Date(day.date + 'T00:00:00Z');
              const label = range === 'recent'
                ? date.toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' })
                : day.date.slice(-2);
              const title = `${day.date}: ${day.present} full, ${day.half} half days, ${day.leave} leave, ${(day.totalMinutes / 60).toFixed(1)} hours`;
              return (
                <div key={day.date} className="sp-chart-column" tabIndex={0} aria-label={title} title={title}>
                  <div className="sp-chart-track">
                    <div className="sp-chart-stack">
                      <div className="sp-chart-full" style={{ height: `${day.present / max * 100}%` }} />
                      <div className="sp-chart-half" style={{ height: `${day.half / max * 100}%` }} />
                      <div className="sp-chart-leave" style={{ height: `${day.leave / max * 100}%` }} />
                    </div>
                  </div>
                  <span className="sp-chart-day">{range === 'recent' || index % 5 === 0 || index === visible.length - 1 ? label : ''}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className="sp-chart-legend">
        <span><i className="sp-legend-dot sp-chart-full" /> Full</span>
        <span><i className="sp-legend-dot sp-chart-half" /> Half day</span>
        <span><i className="sp-legend-dot sp-chart-leave" /> Leave</span>
      </div>
    </section>
  );
};

const AttendanceMix = ({ checkedIn, leave, absent, loading, unavailable }: {
  checkedIn: number; leave: number; absent: number; loading: boolean; unavailable: boolean;
}) => {
  const total = checkedIn + leave + absent;
  const checkedPct = total ? checkedIn / total * 100 : 0;
  const leavePct = total ? leave / total * 100 : 0;
  const segments = [
    { label: 'Checked in', value: checkedIn, color: 'sp-chart-full' },
    { label: 'On leave', value: leave, color: 'sp-chart-leave' },
    { label: 'Not checked in', value: absent, color: 'sp-chart-half' },
  ];
  const gradient = total
    ? `conic-gradient(var(--sp-indigo) 0 ${checkedPct}%, var(--sp-teal) ${checkedPct}% ${checkedPct + leavePct}%, var(--sp-amber) ${checkedPct + leavePct}% 100%)`
    : 'var(--sp-chart-track)';
  return (
    <section className="card sp-chart-panel sp-attendance-mix">
      <h3 className="sp-panel-title">Today's attendance</h3>
      {loading ? <div className="grid place-items-center py-4"><Skeleton className="h-36 w-36 rounded-full" /></div> : unavailable ? (
        <div className="sp-empty">Today's data is unavailable.</div>
      ) : (
        <>
          <div className="sp-donut" role="img" aria-label={segments.map(s => `${s.label}: ${s.value}`).join(', ')} style={{ background: gradient }}>
            <div className="sp-donut-center"><strong>{checkedIn}</strong><span>Checked in</span></div>
          </div>
          <div className="sp-donut-legend">
            {segments.map(segment => <div key={segment.label}><span><i className={`sp-legend-dot ${segment.color}`} />{segment.label}</span><strong>{segment.value}</strong></div>)}
          </div>
        </>
      )}
    </section>
  );
};

export const AdminDashboardPage = () => {
  const now = new Date();
  const { data: statsData, isLoading, isError } = useDashboardStats();
  const stats = statsData as DashboardStats | null | undefined;
  const { data: monthlyData, isLoading: monthlyLoading, isError: monthlyError } = useAttendanceMonthly({
    year: String(now.getUTCFullYear()),
    month: String(now.getUTCMonth() + 1).padStart(2, '0'),
  });
  const monthly = monthlyData as MonthlyReport | null | undefined;
  const { data: overviewData, isLoading: overviewLoading, isError: overviewError } = useAttendanceTodayOverview({});
  const overview = overviewData as TodayOverview | null | undefined;
  const { data: recentActivityData, isLoading: activityLoading, isError: activityError } = useAttendanceHistory({ limit: 5 });

  const recentActivity = recentActivityData as HistoryPage | null | undefined;
  const records: AttendanceRecord[] = overview?.records || [];
  const checkedIn = overview?.totalPresent ?? 0;
  const absent = overview?.totalAbsent ?? 0;
  // The existing API counts check-ins separately; leave without a check-in avoids double-counting.
  const onLeave = records.filter(record => record.status === 'leave' && !record.checkIn).length;
  const attendance: AttendanceRecord[] = recentActivity?.data || [];
  const registrations: StaffMember[] = stats?.recentRegistrations || [];

  return (
    <div className="page-shell sp-admin-dashboard space-y-5">
      <div className="sp-page-heading">
        <div><h2>Team attendance</h2><p>Organization-wide attendance and workforce overview</p></div>
        <Link to="/admin/attendance" className="btn-secondary"><CalendarCheck size={16} /> Attendance console <ArrowUpRight size={14} /></Link>
      </div>

      {overviewLoading ? <CardSkeleton count={3} /> : (
        <div className="sp-admin-kpis">
          <MetricCard label="Total active staff" value={overview ? overview.totalUsers : '—'} icon={Users} />
          <MetricCard label="Checked in today" value={overview ? checkedIn : '—'} icon={UserCheck} />
          <MetricCard label="On leave" value={overview ? onLeave : '—'} icon={CalendarDays} />
        </div>
      )}
      {overviewError && <p role="status" className="text-sm text-red-700">Today's attendance could not be loaded.</p>}

      <div className="sp-admin-analytics">
        <AttendanceTrend days={monthly?.daily || []} loading={monthlyLoading} error={monthlyError} monthLabel={monthly?.monthLabel} />
        <AttendanceMix checkedIn={checkedIn} absent={absent} leave={onLeave} loading={overviewLoading} unavailable={!overview} />
      </div>

      <section className="card sp-recent-checkins">
        <div className="sp-panel-heading px-5 pt-5 sm:px-6">
          <h3 className="sp-panel-title">Recent attendance</h3>
          <Link to="/admin/attendance" className="sp-view-link">View all <ArrowUpRight size={14} /></Link>
        </div>
        {activityLoading ? <div className="p-5"><Skeleton count={5} className="h-9" /></div> : activityError ? (
          <p className="sp-empty mx-5 mb-5">Recent attendance could not be loaded.</p>
        ) : attendance.length === 0 ? (
          <p className="sp-empty mx-5 mb-5">No attendance activity yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="sp-attendance-table">
              <thead><tr><th scope="col">Employee</th><th scope="col">Role</th><th scope="col">Date</th><th scope="col">Check-in</th><th scope="col">Check-out</th><th scope="col">Status</th></tr></thead>
              <tbody>
                {attendance.map((record, index) => (
                  <tr key={record._id || record.id || index}>
                    <td><div className="flex items-center gap-3"><span className={`sp-avatar ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}>{initials(record.user?.fullName)}</span><span className="font-medium text-slate-900">{record.user?.fullName || 'Unknown user'}</span></div></td>
                    <td>{record.user?.role ? ROLE_LABELS[record.user.role] || record.user.role : '—'}</td>
                    <td>{formatDate(record.date)}</td><td>{formatTime(record.checkIn)}</td><td>{formatTime(record.checkOut)}</td>
                    <td><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[record.status || ''] || 'bg-slate-100 text-slate-600'}`}>{STATUS_LABEL[record.status || ''] || record.status || 'Recorded'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="sp-panel-heading !mb-0"><h3 className="sp-panel-title">Workforce & monthly metrics</h3><span className="text-xs text-slate-500">{monthly?.monthLabel}</span></div>
      {isLoading ? <CardSkeleton count={4} /> : isError ? <div className="card sp-empty">Unable to load workforce stats.</div> : (
        <div className="sp-admin-secondary-kpis">
          <MetricCard label="Total users" value={stats?.totalUsers ?? '—'} icon={Users} subtitle={stats ? `Inactive: ${stats.inactiveUsers ?? 0}` : undefined} />
          <MetricCard label="Team leads" value={stats?.teamLeads ?? '—'} icon={UserCog} />
          <MetricCard label="Interns" value={stats?.interns ?? '—'} icon={FolderKanban} />
          <MetricCard label="Not checked in" value={overview ? absent : '—'} icon={UserX} />
          <MetricCard label="Monthly worked hours" value={monthly ? `${monthly.totalWorkedHours}h` : '—'} icon={Clock} subtitle={monthly ? `${monthly.totalExpectedHours}h expected` : undefined} />
          <MetricCard label="Monthly attendance" value={monthly ? `${monthly.attendancePercentage}%` : '—'} icon={Activity} />
        </div>
      )}
      <section className="card p-5 sm:p-6">
        <div className="sp-panel-heading"><div><h3 className="sp-panel-title">Recent registrations</h3><p className="sp-panel-caption">Latest accounts added to StaffPilot</p></div><Link to="/admin/users" className="sp-view-link">Manage users <ArrowUpRight size={14} /></Link></div>
        {isLoading ? <Skeleton count={4} className="h-10" /> : registrations.length === 0 ? <p className="sp-empty">No registrations yet.</p> : (
          <div className="divide-y divide-slate-100">
            {registrations.map((person, index) => (
              <div key={person.id || person._id || index} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`sp-avatar ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}>{initials(person.fullName)}</span>
                  <div className="min-w-0"><p className="truncate text-sm font-medium text-slate-900">{person.fullName}</p><p className="truncate text-xs text-slate-500">@{person.username} · {person.teamInfo?.teamName || '—'}</p></div>
                </div>
                <div className="flex items-center gap-3"><span className={`badge-role ${person.role ? ROLE_BADGE_CLASS[person.role] : ''}`}>{person.role ? ROLE_LABELS[person.role] : '—'}</span><span className="text-xs text-slate-500">{formatDate(person.createdAt)}</span></div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminDashboardPage;
