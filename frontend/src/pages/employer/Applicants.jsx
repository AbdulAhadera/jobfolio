/**
 * Applicants.jsx - Employer: applicants to own postings, grouped by status. Posting filter + search.
 * BR-3: the API only returns applications to this employer's own postings.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbUsers } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import { listEmployerApplications } from '../../services/applicationService.js';
import { listEmployerInternships } from '../../services/internshipService.js';
import { STATUSES, statusTone } from '../../utils/status.js';
import { formatDate } from '../../utils/date.js';
import { downloadCsv } from '../../utils/csv.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Badge from '../../components/ui/Badge.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { filterClass } from '../../components/ui/FormField.jsx';

export default function Applicants() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [posting, setPosting] = useState('');
  const [search, setSearch] = useState('');
  const { data: postings } = useAsync(() => listEmployerInternships(user.user_id), [user.user_id]);
  const { data, loading, reload } = useAsync(
    () => listEmployerApplications(user.user_id, posting ? Number(posting) : null),
    [user.user_id, posting]
  );
  const rows = (data || []).filter((r) => r.student_name.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    {
      key: 'student_name', header: 'Applicant',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.student_name} size="sm" />
          <div className="leading-tight">
            <p className="font-bold">{r.student_name}</p>
            <p className="text-xs text-muted">{r.profile_snapshot.enrollment_no}</p>
          </div>
        </div>
      ),
    },
    { key: 'internship_title', header: 'Posting' },
    { key: 'department', header: 'Department', render: (r) => r.profile_snapshot.department },
    {
      key: 'cgpa', header: 'CGPA',
      render: (r) => (r.profile_snapshot.cgpa != null ? <span className="tabular font-bold">{Number(r.profile_snapshot.cgpa).toFixed(2)}</span> : <span className="text-subtle">-</span>),
    },
    { key: 'applied_at', header: 'Applied', render: (r) => <span className="tabular">{formatDate(r.applied_at)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
  ];

  function exportCsv() {
    downloadCsv('applicants.csv', [
      { header: 'Applicant', value: (r) => r.student_name }, { header: 'Posting', value: (r) => r.internship_title },
      { header: 'CGPA', value: (r) => r.profile_snapshot.cgpa }, { header: 'Status', value: (r) => r.status },
    ], rows);
  }

  return (
    <div>
      <PageHeader title="Applicants" subtitle="Grouped by status. Click a row to review the profile, CV and history." />
      <GridToolbar search={search} onSearch={setSearch} searchPlaceholder="Search applicant name" onRefresh={reload} onExport={exportCsv}>
        <select className={filterClass} aria-label="Posting" value={posting} onChange={(e) => setPosting(e.target.value)}>
          <option value="">All postings</option>
          {(postings || []).map((p) => <option key={p.internship_id} value={p.internship_id}>{p.title}</option>)}
        </select>
      </GridToolbar>
      <DataGrid
        columns={columns} rows={rows} rowKey="application_id" loading={loading}
        groupBy={(r) => r.status} groupOrder={STATUSES}
        onRowClick={(r) => navigate(`/employer/applicants/${r.application_id}`)}
        emptyIcon={TbUsers} emptyTitle="No applicants" emptyHint="Applicants appear here once students apply to your postings."
      />
    </div>
  );
}
