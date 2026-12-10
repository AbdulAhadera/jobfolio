/**
 * EmployerApprovals.jsx - Officer: companies grouped by approval status with Approve / Reject.
 * Approved companies can post internships (BR-7).
 */
import { useState } from 'react';
import { TbBuilding, TbCheck, TbX } from 'react-icons/tb';
import useAsync from '../../utils/useAsync.js';
import useRun from '../../utils/useRun.js';
import { useApp } from '../../context/AppContext.jsx';
import { listEmployers, reviewEmployer } from '../../services/employerService.js';
import { statusTone } from '../../utils/status.js';
import { downloadCsv } from '../../utils/csv.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';

export default function EmployerApprovals() {
  const { user } = useApp();
  const run = useRun();
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useAsync(() => listEmployers());
  const rows = (data || []).filter((r) => `${r.company_name} ${r.full_name} ${r.email}`.toLowerCase().includes(search.toLowerCase()));
  const pending = (data || []).filter((r) => r.status === 'Pending').length;

  const review = (row, status) =>
    run(() => reviewEmployer(row.user_id, status, user.user_id), `${row.company_name} ${status.toLowerCase()}.`);

  const columns = [
    {
      key: 'company_name', header: 'Company',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.company_name} size="sm" tone="navy" />
          <span className="font-bold">{r.company_name}</span>
        </div>
      ),
    },
    { key: 'full_name', header: 'Contact', render: (r) => <div className="leading-tight"><p>{r.full_name}</p><p className="text-xs text-muted">{r.email}</p></div> },
    { key: 'status', header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    {
      key: 'action', header: '', align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          {r.status !== 'Rejected' && <Button size="sm" variant="danger" icon={TbX} onClick={() => review(r, 'Rejected')}>Reject</Button>}
          {r.status !== 'Approved' && <Button size="sm" variant="primary" icon={TbCheck} onClick={() => review(r, 'Approved')}>Approve</Button>}
        </div>
      ),
    },
  ];

  function exportCsv() {
    downloadCsv('employers.csv', [
      { header: 'Company', value: (r) => r.company_name }, { header: 'Contact', value: (r) => r.full_name },
      { header: 'Email', value: (r) => r.email }, { header: 'Status', value: (r) => r.status },
    ], rows);
  }

  return (
    <div>
      <PageHeader title="Employer approvals" subtitle={pending ? `${pending} ${pending === 1 ? 'company is' : 'companies are'} waiting for a decision.` : 'No companies waiting. New sign-ups appear under Pending.'} />
      <GridToolbar search={search} onSearch={setSearch} searchPlaceholder="Search company or contact" onRefresh={reload} onExport={exportCsv} />
      <DataGrid
        columns={columns} rows={rows} rowKey="user_id" loading={loading}
        groupBy={(r) => r.status} groupOrder={['Pending', 'Approved', 'Rejected']}
        emptyIcon={TbBuilding} emptyTitle="No employers" emptyHint="Companies appear here after they register."
      />
    </div>
  );
}
