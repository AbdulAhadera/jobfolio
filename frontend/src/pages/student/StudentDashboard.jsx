/**
 * StudentDashboard.jsx - Stat row, upcoming interviews and recent updates. No charts.
 * Skeletons show on first load.
 */
import { Link, useNavigate } from 'react-router-dom';
import { TbArrowRight, TbBriefcase, TbCalendarEvent, TbFileText, TbListCheck, TbTrophy } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import { studentStats } from '../../services/reportService.js';
import { listStudentInterviews } from '../../services/interviewService.js';
import { listNotifications } from '../../services/notificationService.js';
import { formatDateTime } from '../../utils/date.js';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Panel from '../../components/ui/Panel.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { ListSkeleton } from '../../components/ui/Skeleton.jsx';

export default function StudentDashboard() {
  const { user } = useApp();
  const navigate = useNavigate();
  const { data: stats, loading: statsLoading } = useAsync(() => studentStats(user.user_id), [user.user_id]);
  const { data: interviews, loading: ivLoading } = useAsync(() => listStudentInterviews(user.user_id), [user.user_id]);
  const { data: notes, loading: notesLoading } = useAsync(() => listNotifications(user.user_id), [user.user_id]);

  // Only interviews of applications that are still "Interview Scheduled"
  const upcoming = (interviews || []).filter((i) => i.application_status === 'Interview Scheduled');

  return (
    <div>
      <PageHeader
        title={`Hello, ${user.full_name.split(' ')[0]}`}
        subtitle="Here is where your applications stand today."
        actions={<Button variant="primary" icon={TbBriefcase} onClick={() => navigate('/student/internships')}>Browse internships</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Applied" value={stats?.applied} icon={TbFileText} loading={statsLoading} onClick={() => navigate('/student/applications')} />
        <StatCard label="Shortlisted" value={stats?.shortlisted} icon={TbListCheck} tone="warning" loading={statsLoading} />
        <StatCard label="Interviews" value={stats?.interviews} icon={TbCalendarEvent} tone="accent" loading={statsLoading} onClick={() => navigate('/student/interviews')} />
        <StatCard label="Selected" value={stats?.selected} icon={TbTrophy} tone="success" loading={statsLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Upcoming interviews" icon={TbCalendarEvent} flush
          actions={<Link to="/student/interviews" className="text-xs font-semibold text-accent hover:underline">View all</Link>}
        >
          <div className="px-4">
            {ivLoading ? <ListSkeleton rows={3} /> : upcoming.length === 0 ? (
              <EmptyState compact icon={TbCalendarEvent} title="No upcoming interviews" hint="Interviews appear here when an employer schedules one." />
            ) : (
              <ul className="divide-y divide-line">
                {upcoming.slice(0, 5).map((i) => (
                  <li key={i.interview_id}>
                    <button onClick={() => navigate(`/student/applications/${i.application_id}`)} className="flex w-full items-center gap-3 py-3 text-left">
                      <DateTile iso={i.scheduled_at} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{i.internship_title}</p>
                        <p className="truncate text-xs text-muted">{i.company_name} · {i.mode} · {formatDateTime(i.scheduled_at)}</p>
                      </div>
                      <TbArrowRight size={16} className="shrink-0 text-subtle" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>

        <Panel title="Recent updates" icon={TbListCheck} flush>
          <div className="px-4">
            {notesLoading ? <ListSkeleton rows={4} /> : (notes || []).length === 0 ? (
              <EmptyState compact title="No updates yet" hint="Status changes on your applications show up here." />
            ) : (
              <ul className="divide-y divide-line">
                {(notes || []).slice(0, 6).map((n) => (
                  <li key={n.notification_id}>
                    <button
                      onClick={() => n.application_id && navigate(`/student/applications/${n.application_id}`)}
                      className="flex w-full items-start gap-3 py-3 text-left"
                    >
                      <span className={`mt-1.5 size-2 shrink-0 rounded-sm ${n.is_read ? 'bg-line-strong' : 'bg-accent'}`} />
                      <div className="min-w-0">
                        <p className={`text-sm ${n.is_read ? 'text-muted' : 'font-semibold'}`}>{n.message}</p>
                        <p className="mt-0.5 text-xs text-subtle">{formatDateTime(n.created_at)}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}

// "DEC / 08" calendar tile
export function DateTile({ iso }) {
  const d = new Date(iso);
  return (
    <span className="grid w-12 shrink-0 place-items-center rounded-sm border border-accent-line bg-accent-soft py-1 text-center text-accent">
      <span className="text-[10px] font-bold uppercase">{d.toLocaleString('en-GB', { month: 'short' })}</span>
      <span className="text-lg font-extrabold leading-none">{d.getDate()}</span>
    </span>
  );
}
