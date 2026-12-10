/**
 * BrowseInternships.jsx - Student: search + filters, table of APPROVED postings, details drawer, Apply modal.
 * Business rules shown here: BR-1 (Already applied), BR-2 (Closed / CV required), BR-7 (only approved postings come from the API).
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TbAlertTriangle, TbBriefcase, TbCalendar, TbCheck, TbMapPin, TbUsers } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import useRun from '../../utils/useRun.js';
import { listApprovedInternships } from '../../services/internshipService.js';
import { listStudentApplications, applyToInternship } from '../../services/applicationService.js';
import { listCvs } from '../../services/cvService.js';
import { formatDate, formatDateTime, isPast } from '../../utils/date.js';
import { closingLabel, daysUntil } from '../../utils/format.js';
import { downloadCsv } from '../../utils/csv.js';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import DetailList from '../../components/ui/DetailList.jsx';
import Drawer from '../../components/ui/Drawer.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import FormField, { Alert, filterClass, inputClass, textareaClass } from '../../components/ui/FormField.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';

// BR-1, BR-2 and BR-5: decides what the Apply button shows (no point applying when every seat is filled)
function applyState(internship, appliedIds) {
  if (appliedIds.includes(internship.internship_id)) return { label: 'Applied', disabled: true, applied: true };
  if (isPast(internship.closing_date)) return { label: 'Closed', disabled: true };
  if (internship.positions_filled >= internship.positions) return { label: 'Full', disabled: true };
  return { label: 'Apply', disabled: false };
}

// Red when closing within 3 days
function ClosingCell({ iso }) {
  const closed = isPast(iso);
  const soon = !closed && daysUntil(iso) <= 3;
  return (
    <div className="leading-tight">
      <p className="tabular">{formatDate(iso)}</p>
      <p className={`text-xs ${closed ? 'text-subtle' : soon ? 'font-semibold text-danger-fg' : 'text-muted'}`}>{closingLabel(iso)}</p>
    </div>
  );
}

export default function BrowseInternships() {
  const { user } = useApp();
  const run = useRun();
  const { data: internships, loading, reload } = useAsync(() => listApprovedInternships());
  const { data: myApps } = useAsync(() => listStudentApplications(user.user_id), [user.user_id]);

  const [search, setSearch] = useState('');
  const [mode, setMode] = useState('');
  const [location, setLocation] = useState('');
  const [openOnly, setOpenOnly] = useState(true);
  const [selected, setSelected] = useState(null);
  const [applyFor, setApplyFor] = useState(null);

  const appliedIds = (myApps || []).map((a) => a.internship_id);
  const locations = [...new Set((internships || []).map((i) => i.location).filter(Boolean))];

  const rows = (internships || []).filter((i) => {
    const text = `${i.title} ${i.company_name}`.toLowerCase();
    return (
      text.includes(search.toLowerCase()) &&
      (!mode || i.mode === mode) &&
      (!location || i.location === location) &&
      (!openOnly || !isPast(i.closing_date))
    );
  });

  const columns = [
    {
      key: 'title', header: 'Internship',
      render: (r) => (
        <div className="min-w-48 leading-tight">
          <p className="font-bold text-fg">{r.title}</p>
          <p className="text-xs text-muted">{r.company_name}</p>
        </div>
      ),
    },
    { key: 'location', header: 'Location', render: (r) => <span className="inline-flex items-center gap-1"><TbMapPin size={14} className="text-subtle" />{r.location || '-'}</span> },
    { key: 'mode', header: 'Mode', render: (r) => <Badge tone="neutral" dot={false}>{r.mode}</Badge> },
    { key: 'positions', header: 'Open seats', render: (r) => {
        const open = r.positions - r.positions_filled;
        return <span className={`tabular font-semibold ${open <= 0 ? 'text-danger-fg' : ''}`}>{open <= 0 ? 'Full' : open} <span className="font-normal text-muted">of {r.positions}</span></span>;
      },
    },
    { key: 'closing_date', header: 'Closing', render: (r) => <ClosingCell iso={r.closing_date} /> },
    {
      key: 'action', header: '', align: 'right',
      render: (r) => {
        const state = applyState(r, appliedIds);
        return (
          <Button
            size="sm" variant={state.disabled ? 'ghost' : 'primary'} disabled={state.disabled} icon={state.applied ? TbCheck : undefined}
            onClick={(e) => { e.stopPropagation(); setApplyFor(r); }}
          >
            {state.label}
          </Button>
        );
      },
    },
  ];

  function exportCsv() {
    downloadCsv('internships.csv', [
      { header: 'Title', value: (r) => r.title }, { header: 'Company', value: (r) => r.company_name },
      { header: 'Location', value: (r) => r.location }, { header: 'Mode', value: (r) => r.mode },
      { header: 'Closing date', value: (r) => formatDate(r.closing_date) },
    ], rows);
  }

  return (
    <div>
      <PageHeader title="Browse internships" subtitle="Approved postings from verified companies. Click a row for details." />
      <GridToolbar search={search} onSearch={setSearch} searchPlaceholder="Search title or company" onRefresh={reload} onExport={exportCsv}>
        <select className={filterClass} aria-label="Mode" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="">All modes</option>
          <option>Onsite</option><option>Remote</option><option>Hybrid</option>
        </select>
        <select className={filterClass} aria-label="Location" value={location} onChange={(e) => setLocation(e.target.value)}>
          <option value="">All locations</option>
          {locations.map((l) => <option key={l}>{l}</option>)}
        </select>
        <label className="flex h-9 cursor-pointer items-center gap-2 rounded-sm px-2 text-sm font-medium text-muted">
          <input type="checkbox" className="size-4 accent-accent" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
          Open only
        </label>
      </GridToolbar>

      <DataGrid
        columns={columns} rows={rows} rowKey="internship_id" loading={loading} onRowClick={setSelected}
        emptyIcon={TbBriefcase} emptyTitle="No internships found" emptyHint="Try another search, or clear the filters."
      />

      {selected && (
        <Drawer
          title={selected.title} subtitle={selected.company_name} onClose={() => setSelected(null)}
          footer={
            <>
              <Button onClick={() => setSelected(null)}>Close</Button>
              <Button
                variant="primary" disabled={applyState(selected, appliedIds).disabled}
                onClick={() => { setApplyFor(selected); setSelected(null); }}
              >
                {applyState(selected, appliedIds).label}
              </Button>
            </>
          }
        >
          <div className="mb-4 flex flex-wrap gap-2">
            {isPast(selected.closing_date) ? <Badge tone="danger">Closed</Badge> : <Badge tone="success">Open</Badge>}
            <Badge tone="neutral" dot={false}>{selected.mode}</Badge>
            {appliedIds.includes(selected.internship_id) && <Badge tone="info">You applied</Badge>}
          </div>
          {selected.description && <p className="mb-4 whitespace-pre-line text-sm leading-relaxed">{selected.description}</p>}
          <DetailList items={[
            { label: 'Location', value: selected.location, icon: TbMapPin },
            { label: 'Seats', value: `${selected.positions - selected.positions_filled} open of ${selected.positions}`, icon: TbUsers },
            { label: 'Closing', value: `${formatDateTime(selected.closing_date)} (${closingLabel(selected.closing_date)})`, icon: TbCalendar },
          ]} />
        </Drawer>
      )}

      {applyFor && (
        <ApplyModal
          internship={applyFor} student_id={user.user_id} onClose={() => setApplyFor(null)}
          onSubmit={(payload) => run(() => applyToInternship(payload), 'Application submitted.', () => setApplyFor(null))}
        />
      )}
    </div>
  );
}

// Apply modal: choose a CV version and write an optional cover note
function ApplyModal({ internship, student_id, onClose, onSubmit }) {
  const { data: cvs, loading } = useAsync(() => listCvs(student_id), [student_id]);
  const [cvId, setCvId] = useState('');
  const [note, setNote] = useState('');
  const current = (cvs || []).find((c) => c.is_current);
  const chosen = cvId || current?.cv_id || '';

  return (
    <Modal
      title={`Apply to ${internship.title}`} description={`${internship.company_name} · closes ${formatDate(internship.closing_date)}`} onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary" disabled={!chosen}
            onClick={() => onSubmit({ internship_id: internship.internship_id, student_id, cv_id: Number(chosen), cover_note: note })}
          >
            Submit application
          </Button>
        </>
      }
    >
      <FormField label="CV to send" htmlFor="cv" required>
        {loading ? (
          <Skeleton className="h-9" />
        ) : cvs && cvs.length === 0 ? (
          <Alert tone="warning" icon={TbAlertTriangle} title="No CV uploaded yet">
            Upload one in <Link to="/student/profile" className="font-semibold underline">Profile &amp; CV</Link> before applying.
          </Alert>
        ) : (
          <select id="cv" className={inputClass} value={chosen} onChange={(e) => setCvId(e.target.value)}>
            {(cvs || []).map((c) => (
              <option key={c.cv_id} value={c.cv_id}>{c.file_name}{c.is_current ? ' (current)' : ''}</option>
            ))}
          </select>
        )}
      </FormField>
      <FormField label="Cover note" htmlFor="note" hint={`Optional · ${note.length}/2000`}>
        <textarea id="note" rows={5} maxLength={2000} className={textareaClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why are you a good fit? Two or three lines is enough." />
      </FormField>
      <p className="text-xs text-muted">A snapshot of your profile and the selected CV is saved with the application.</p>
    </Modal>
  );
}
