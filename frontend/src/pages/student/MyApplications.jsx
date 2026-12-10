/**
 * MyApplications.jsx - Student: own applications with status tabs-style filter. Row click opens the detail page.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBriefcase, TbFileText } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import { listStudentApplications } from '../../services/applicationService.js';
import { STATUSES, statusTone } from '../../utils/status.js';
import { formatDate } from '../../utils/date.js';
import { downloadCsv } from '../../utils/csv.js';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { filterClass } from '../../components/ui/FormField.jsx';

export default function MyApplications() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useAsync(() => listStudentApplications(user.user_id), [user.user_id]);
  const rows = (data || []).filter(
    (a) => (!status || a.status === status) && `${a.internship_title} ${a.company_name}`.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: 'internship_title', header: 'Internship',
      render: (r) => (
        <div className="leading-tight">
          <p className="font-bold">{r.internship_title}</p>
          <p className="text-xs text-muted">{r.company_name}</p>
        </div>
      ),
    },
    { key: 'application_id', header: 'Ref', render: (r) => <span className="tabular text-muted">#{r.application_id}</span> },
    { key: 'applied_at', header: 'Applied on', render: (r) => <span className="tabular">{formatDate(r.applied_at)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
  ];

  function exportCsv() {
    downloadCsv('my-applications.csv', [
      { header: 'Internship', value: (r) => r.internship_title }, { header: 'Company', value: (r) => r.company_name },
      { header: 'Applied on', value: (r) => formatDate(r.applied_at) }, { header: 'Status', value: (r) => r.status },
    ], rows);
  }

  return (
    <div>
      <PageHeader title="My applications" subtitle="Click an application to see its progress, history and interview." />
      <GridToolbar search={search} onSearch={setSearch} searchPlaceholder="Search internship or company" onRefresh={reload} onExport={exportCsv}>
        <select className={filterClass} aria-label="Status filter" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </GridToolbar>
      <DataGrid
        columns={columns} rows={rows} rowKey="application_id" loading={loading}
        onRowClick={(r) => navigate(`/student/applications/${r.application_id}`)}
        emptyIcon={TbFileText} emptyTitle="No applications yet" emptyHint="Browse internships and apply to see them here."
        emptyAction={<Button variant="primary" icon={TbBriefcase} onClick={() => navigate('/student/internships')}>Browse internships</Button>}
      />
    </div>
  );
}
