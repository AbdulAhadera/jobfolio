/**
 * OfficerDashboard.jsx - Stat row, ONE bar chart (funnel: Submitted -> Shortlisted -> Interview -> Selected)
 * and the approval queue (companies + postings waiting for a decision).
 * Funnel bar = number of applications that reached that stage (counted from status history).
 */
import { Link, useNavigate } from 'react-router-dom';
import { TbArrowRight, TbBriefcase, TbBuilding, TbClipboardCheck, TbFileText, TbSchool, TbTrophy } from 'react-icons/tb';
import useAsync from '../../utils/useAsync.js';
import { officerStats } from '../../services/reportService.js';
import { listEmployers } from '../../services/employerService.js';
import { listAllInternships } from '../../services/internshipService.js';
import { formatDate } from '../../utils/date.js';
import ChartPanel from '../../components/ui/ChartPanel.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Panel from '../../components/ui/Panel.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { ListSkeleton } from '../../components/ui/Skeleton.jsx';

export default function OfficerDashboard() {
  const navigate = useNavigate();
  const { data, loading } = useAsync(() => officerStats());
  const { data: employers, loading: eLoading } = useAsync(() => listEmployers());
  const { data: postings, loading: pLoading } = useAsync(() => listAllInternships());

  const queue = [
    ...(employers || []).filter((e) => e.status === 'Pending').map((e) => ({
      key: `e${e.user_id}`, icon: TbBuilding, title: e.company_name, meta: `Company · ${e.full_name}`, to: '/officer/employers',
    })),
    ...(postings || []).filter((p) => p.status === 'Pending').map((p) => ({
      key: `p${p.internship_id}`, icon: TbBriefcase, title: p.title, meta: `Posting · ${p.company_name} · closes ${formatDate(p.closing_date)}`, to: '/officer/postings',
    })),
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Placement activity across all companies and students." />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Students" value={data?.students} icon={TbSchool} loading={loading} onClick={() => navigate('/officer/users')} />
        <StatCard label="Employers" value={data?.employers} icon={TbBuilding} loading={loading} onClick={() => navigate('/officer/employers')} />
        <StatCard label="Awaiting approval" value={data?.pending_approvals} icon={TbClipboardCheck} tone="warning" loading={loading} />
        <StatCard label="Applications" value={data?.applications} icon={TbFileText} loading={loading} />
        <StatCard label="Selected" value={data?.selected} icon={TbTrophy} tone="success" loading={loading} onClick={() => navigate('/officer/report')} />
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartPanel title="Application funnel" subtitle="Applications that reached each stage" data={data?.funnel || []} xKey="stage" yKey="count" loading={loading} />
        </div>
        <Panel title="Approval queue" subtitle={`${queue.length} waiting`} icon={TbClipboardCheck} flush className="lg:col-span-2">
          <div className="px-4">
            {eLoading || pLoading ? <ListSkeleton rows={5} /> : queue.length === 0 ? (
              <EmptyState compact icon={TbClipboardCheck} title="Nothing to review" hint="New companies and postings appear here." />
            ) : (
              <ul className="divide-y divide-line">
                {queue.slice(0, 7).map((q) => (
                  <li key={q.key}>
                    <Link to={q.to} className="flex items-center gap-3 py-2.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-warning-bg text-warning-fg"><q.icon size={16} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{q.title}</p>
                        <p className="truncate text-xs text-muted">{q.meta}</p>
                      </div>
                      <TbArrowRight size={15} className="shrink-0 text-subtle" />
                    </Link>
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
