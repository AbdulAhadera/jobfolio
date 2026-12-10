/**
 * PostingApprovals.jsx - Officer: postings grouped by status with Approve / Reject and a details drawer (row click).
 * Only Approved postings become visible to students (BR-7).
 */
import { useState } from 'react';
import { TbBriefcase, TbBuilding, TbCalendar, TbCheck, TbMapPin, TbUsers, TbX } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import useRun from '../../utils/useRun.js';
import { listAllInternships, reviewInternship } from '../../services/internshipService.js';
import { statusTone } from '../../utils/status.js';
import { formatDate, formatDateTime } from '../../utils/date.js';
import { closingLabel } from '../../utils/format.js';
import { downloadCsv } from '../../utils/csv.js';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import DetailList from '../../components/ui/DetailList.jsx';
import Drawer from '../../components/ui/Drawer.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';

export default function PostingApprovals() {
  const { user } = useApp();
  const run = useRun();
  const [search, setSearch] = useState('');
  const { data, loading, reload } = useAsync(() => listAllInternships());
  const [selected, setSelected] = useState(null);
  const rows = (data || []).filter((r) => `${r.title} ${r.company_name}`.toLowerCase().includes(search.toLowerCase()));
  const pending = (data || []).filter((r) => r.status === 'Pending').length;

  const review = (row, status) =>
    run(() => reviewInternship(row.internship_id, status, user.user_id), `Posting ${status.toLowerCase()}.`, () => setSelected(null));

  const columns = [
    { key: 'title', header: 'Posting', render: (r) => <div className="leading-tight"><p className="font-bold">{r.title}</p><p className="text-xs text-muted">{r.company_name}</p></div> },
    { key: 'mode', header: 'Mode', render: (r) => <span>{r.mode} <span className="text-muted">· {r.location || '-'}</span></span> },
    { key: 'positions', header: 'Seats', render: (r) => <span className="tabular">{r.positions}</span> },
    { key: 'closing_date', header: 'Closing', render: (r) => <div className="leading-tight"><p className="tabular">{formatDate(r.closing_date)}</p><p className="text-xs text-muted">{closingLabel(r.closing_date)}</p></div> },
    { key: 'status', header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    {
      key: 'action', header: '', align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          {r.status !== 'Rejected' && <Button size="sm" variant="danger" icon={TbX} onClick={(e) => { e.stopPropagation(); return review(r, 'Rejected'); }}>Reject</Button>}
          {r.status !== 'Approved' && <Button size="sm" variant="primary" icon={TbCheck} onClick={(e) => { e.stopPropagation(); return review(r, 'Approved'); }}>Approve</Button>}
        </div>
      ),
    },
  ];

  function exportCsv() {
    downloadCsv('postings.csv', [
      { header: 'Title', value: (r) => r.title }, { header: 'Company', value: (r) => r.company_name },
      { header: 'Mode', value: (r) => r.mode }, { header: 'Status', value: (r) => r.status },
    ], rows);
  }

  return (
    <div>
      <PageHeader title="Posting approvals" subtitle={pending ? `${pending} ${pending === 1 ? 'posting is' : 'postings are'} waiting. Students only see approved postings.` : 'Nothing waiting. Students only see approved postings.'} />
      <GridToolbar search={search} onSearch={setSearch} searchPlaceholder="Search title or company" onRefresh={reload} onExport={exportCsv} />
      <DataGrid
        columns={columns} rows={rows} rowKey="internship_id" loading={loading} onRowClick={setSelected}
        groupBy={(r) => r.status} groupOrder={['Pending', 'Approved', 'Rejected']}
        emptyIcon={TbBriefcase} emptyTitle="No postings" emptyHint="Postings appear here when employers create them."
      />
      {selected && (
        <Drawer
          title={selected.title} subtitle={selected.company_name} onClose={() => setSelected(null)}
          footer={
            <>
              <Button variant="danger" icon={TbX} disabled={selected.status === 'Rejected'} onClick={() => review(selected, 'Rejected')}>Reject</Button>
              <Button variant="primary" icon={TbCheck} disabled={selected.status === 'Approved'} onClick={() => review(selected, 'Approved')}>Approve</Button>
            </>
          }
        >
          <div className="mb-4"><Badge tone={statusTone(selected.status)}>{selected.status}</Badge></div>
          {selected.description ? <p className="mb-4 whitespace-pre-line text-sm leading-relaxed">{selected.description}</p> : <p className="mb-4 text-sm text-muted">No description provided.</p>}
          <DetailList items={[
            { label: 'Company', value: selected.company_name, icon: TbBuilding },
            { label: 'Location', value: `${selected.location || '-'} · ${selected.mode}`, icon: TbMapPin },
            { label: 'Seats', value: `${selected.positions_filled} filled of ${selected.positions}`, icon: TbUsers },
            { label: 'Closing', value: formatDateTime(selected.closing_date), icon: TbCalendar },
          ]} />
        </Drawer>
      )}
    </div>
  );
}
