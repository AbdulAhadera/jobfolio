/**
 * PlacementReport.jsx - Officer: one row per company (postings, applicants, selected, selection rate) + totals. Export CSV.
 */
import { TbReport } from 'react-icons/tb';
import useAsync from '../../utils/useAsync.js';
import { placementReport } from '../../services/reportService.js';
import { downloadCsv } from '../../utils/csv.js';
import { useApp } from '../../context/AppContext.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';

const rate = (r) => (r.applicants ? Math.round((r.selected / r.applicants) * 100) : 0);

export default function PlacementReport() {
  const { toast } = useApp();
  const { data, loading, reload } = useAsync(() => placementReport());
  const rows = data || [];
  const total = rows.reduce((t, r) => ({ postings: t.postings + r.postings, applicants: t.applicants + r.applicants, selected: t.selected + r.selected }), { postings: 0, applicants: 0, selected: 0 });

  const columns = [
    { key: 'company_name', header: 'Company', render: (r) => <span className="font-bold">{r.company_name}</span> },
    { key: 'postings', header: 'Postings', align: 'right', render: (r) => <span className="tabular">{r.postings}</span> },
    { key: 'applicants', header: 'Applicants', align: 'right', render: (r) => <span className="tabular">{r.applicants}</span> },
    { key: 'selected', header: 'Selected', align: 'right', render: (r) => <span className="tabular font-bold">{r.selected}</span> },
    {
      key: 'rate', header: 'Selection rate',
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-24 overflow-hidden rounded-sm bg-line"><div className="h-full bg-accent" style={{ width: `${rate(r)}%` }} /></div>
          <span className="tabular text-xs font-semibold">{rate(r)}%</span>
        </div>
      ),
    },
  ];

  function exportCsv() {
    downloadCsv('placement-report.csv', [
      { header: 'Company', value: (r) => r.company_name }, { header: 'Postings', value: (r) => r.postings },
      { header: 'Applicants', value: (r) => r.applicants }, { header: 'Selected', value: (r) => r.selected },
      { header: 'Selection rate %', value: (r) => rate(r) },
    ], rows);
    toast('Placement report exported.', 'success');
  }

  return (
    <div>
      <PageHeader title="Placement report" subtitle="Results per company. Export to CSV for the department record." />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCard label="Postings" value={loading ? null : total.postings} loading={loading} />
        <StatCard label="Applicants" value={loading ? null : total.applicants} loading={loading} />
        <StatCard label="Selected" value={loading ? null : total.selected} tone="success" loading={loading} hint={total.applicants ? `${Math.round((total.selected / total.applicants) * 100)}% of applicants` : undefined} />
      </div>
      <GridToolbar onRefresh={reload} onExport={exportCsv} />
      <DataGrid columns={columns} rows={rows} rowKey="employer_id" loading={loading} emptyIcon={TbReport} emptyTitle="No data yet" emptyHint="The report fills in as companies post and select students." />
    </div>
  );
}
