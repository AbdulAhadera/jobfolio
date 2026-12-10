/**
 * StudentInterviews.jsx - Student: scheduled interviews, soonest first. Past ones are greyed.
 */
import { useNavigate } from 'react-router-dom';
import { TbCalendarEvent } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import { listStudentInterviews } from '../../services/interviewService.js';
import { downloadCsv } from '../../utils/csv.js';
import { formatDateTime } from '../../utils/date.js';
import DataGrid from '../../components/ui/DataGrid.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { interviewColumns } from '../employer/EmployerInterviews.jsx';

export default function StudentInterviews() {
  const { user } = useApp();
  const navigate = useNavigate();
  const { data, loading, reload } = useAsync(() => listStudentInterviews(user.user_id), [user.user_id]);
  const rows = data || [];
  const columns = interviewColumns('student');

  function exportCsv() {
    downloadCsv('interviews.csv', [
      { header: 'Date and time', value: (r) => formatDateTime(r.scheduled_at) }, { header: 'Internship', value: (r) => r.internship_title },
      { header: 'Company', value: (r) => r.company_name }, { header: 'Mode', value: (r) => r.mode }, { header: 'Location / link', value: (r) => r.location_or_link },
    ], rows);
  }

  return (
    <div>
      <PageHeader title="Interviews" subtitle="Soonest first. Online interviews have a join link." />
      <GridToolbar onRefresh={reload} onExport={exportCsv} />
      <DataGrid
        columns={columns} rows={rows} rowKey="interview_id" loading={loading}
        onRowClick={(r) => navigate(`/student/applications/${r.application_id}`)}
        emptyIcon={TbCalendarEvent} emptyTitle="No interviews scheduled" emptyHint="When an employer schedules an interview it appears here."
      />
    </div>
  );
}
