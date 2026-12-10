/**
 * EmployerInterviews.jsx - Employer: all interviews for own postings, soonest first. Past ones are greyed.
 * Also exports interviewColumns(), shared with the student's Interviews page.
 */
import { useNavigate } from 'react-router-dom';
import { TbBuilding, TbCalendarEvent, TbLink, TbVideo } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import { listEmployerInterviews } from '../../services/interviewService.js';
import { formatDateTime, isPast } from '../../utils/date.js';
import { statusTone } from '../../utils/status.js';
import { downloadCsv } from '../../utils/csv.js';
import Badge from '../../components/ui/Badge.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';

// Columns for both roles. role: 'student' shows the company, 'employer' shows the applicant.
export function interviewColumns(role) {
  return [
    {
      key: 'scheduled_at', header: 'When',
      render: (r) => {
        const past = isPast(r.scheduled_at);
        const d = new Date(r.scheduled_at);
        return (
          <div className={`flex items-center gap-3 ${past ? 'opacity-55' : ''}`}>
            <span className="grid w-11 shrink-0 place-items-center rounded-sm border border-accent-line bg-accent-soft py-0.5 text-center text-accent">
              <span className="text-[10px] font-bold uppercase">{d.toLocaleString('en-GB', { month: 'short' })}</span>
              <span className="text-base font-extrabold leading-none">{d.getDate()}</span>
            </span>
            <div className="leading-tight">
              <p className="tabular font-semibold">{d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
              <p className="text-xs text-muted">{past ? 'Past' : d.toLocaleDateString('en-GB', { weekday: 'long' })}</p>
            </div>
          </div>
        );
      },
    },
    role === 'student'
      ? { key: 'internship_title', header: 'Internship', render: (r) => <div className="leading-tight"><p className="font-bold">{r.internship_title}</p><p className="text-xs text-muted">{r.company_name}</p></div> }
      : { key: 'student_name', header: 'Applicant', render: (r) => <div className="leading-tight"><p className="font-bold">{r.student_name}</p><p className="text-xs text-muted">{r.internship_title}</p></div> },
    {
      key: 'mode', header: 'Mode',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 font-medium">
          {r.mode === 'Online' ? <TbVideo size={15} className="text-accent" /> : <TbBuilding size={15} className="text-subtle" />}
          {r.mode}
        </span>
      ),
    },
    {
      key: 'location_or_link', header: 'Location / link',
      render: (r) =>
        /^https?:\/\//i.test(r.location_or_link) ? (
          <a href={r.location_or_link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 font-semibold text-accent hover:underline">
            <TbLink size={14} /> Join link
          </a>
        ) : (
          <span className="block max-w-56 truncate">{r.location_or_link}</span>
        ),
    },
    { key: 'application_status', header: 'Status', render: (r) => <Badge tone={statusTone(r.application_status)}>{r.application_status}</Badge> },
  ];
}

export default function EmployerInterviews() {
  const { user } = useApp();
  const navigate = useNavigate();
  const { data, loading, reload } = useAsync(() => listEmployerInterviews(user.user_id), [user.user_id]);
  const rows = data || [];

  function exportCsv() {
    downloadCsv('employer-interviews.csv', [
      { header: 'Date and time', value: (r) => formatDateTime(r.scheduled_at) }, { header: 'Applicant', value: (r) => r.student_name },
      { header: 'Posting', value: (r) => r.internship_title }, { header: 'Mode', value: (r) => r.mode }, { header: 'Location / link', value: (r) => r.location_or_link },
    ], rows);
  }

  return (
    <div>
      <PageHeader title="Interviews" subtitle="All interviews for your postings, soonest first." />
      <GridToolbar onRefresh={reload} onExport={exportCsv} />
      <DataGrid
        columns={interviewColumns('employer')} rows={rows} rowKey="interview_id" loading={loading}
        onRowClick={(r) => navigate(`/employer/applicants/${r.application_id}`)}
        emptyIcon={TbCalendarEvent} emptyTitle="No interviews scheduled" emptyHint="Shortlist an applicant, then use Schedule interview on their page."
      />
    </div>
  );
}
