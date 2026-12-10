/**
 * EmployerDashboard.jsx - Stat row, ONE bar chart (applicants by status) and the latest applicants.
 */
import { Link, useNavigate } from 'react-router-dom';
import { TbArrowRight, TbBriefcase, TbHourglass, TbPlus, TbTrophy, TbUsers } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import { employerStats } from '../../services/reportService.js';
import { listEmployerApplications } from '../../services/applicationService.js';
import { formatDate } from '../../utils/date.js';
import { statusTone } from '../../utils/status.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import ChartPanel from '../../components/ui/ChartPanel.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Panel from '../../components/ui/Panel.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { ListSkeleton } from '../../components/ui/Skeleton.jsx';

export default function EmployerDashboard() {
  const { user } = useApp();
  const navigate = useNavigate();
  const { data, loading } = useAsync(() => employerStats(user.user_id), [user.user_id]);
  const { data: apps, loading: appsLoading } = useAsync(() => listEmployerApplications(user.user_id, null), [user.user_id]);

  return (
    <div>
      <PageHeader
        title="Dashboard" subtitle={`Recruitment overview for ${user.full_name}.`}
        actions={<Button variant="primary" icon={TbPlus} onClick={() => navigate('/employer/postings')}>New posting</Button>}
      />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Active postings" value={data?.active_postings} icon={TbBriefcase} loading={loading} onClick={() => navigate('/employer/postings')} />
        <StatCard label="Total applicants" value={data?.total_applicants} icon={TbUsers} loading={loading} onClick={() => navigate('/employer/applicants')} />
        <StatCard label="Waiting for review" value={data?.pending_review} icon={TbHourglass} tone="warning" loading={loading} />
        <StatCard label="Selected" value={data?.selected} icon={TbTrophy} tone="success" loading={loading} />
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartPanel title="Applicants by status" subtitle="All postings" data={data?.by_status || []} xKey="status" yKey="count" loading={loading} />
        </div>
        <Panel
          title="Latest applicants" flush className="lg:col-span-2"
          actions={<Link to="/employer/applicants" className="text-xs font-semibold text-accent hover:underline">View all</Link>}
        >
          <div className="px-4">
            {appsLoading ? <ListSkeleton rows={5} /> : (apps || []).length === 0 ? (
              <EmptyState compact icon={TbUsers} title="No applicants yet" hint="They appear here when students apply." />
            ) : (
              <ul className="divide-y divide-line">
                {(apps || []).slice(0, 6).map((a) => (
                  <li key={a.application_id}>
                    <button onClick={() => navigate(`/employer/applicants/${a.application_id}`)} className="flex w-full items-center gap-3 py-2.5 text-left">
                      <Avatar name={a.student_name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{a.student_name}</p>
                        <p className="truncate text-xs text-muted">{a.internship_title} · {formatDate(a.applied_at)}</p>
                      </div>
                      <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                      <TbArrowRight size={15} className="shrink-0 text-subtle" />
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
