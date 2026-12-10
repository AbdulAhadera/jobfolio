/**
 * MyPostings.jsx - Employer: own postings + create/edit form (modal).
 * BR-7: New posting is blocked for unapproved employers (banner shown). New/edited postings start as Pending approval.
 * Positions cannot go below the number already filled (BR-5, also checked by the API).
 */
import { useState } from 'react';
import { TbAlertTriangle, TbBriefcase, TbInfoCircle, TbPencil, TbPlus } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import useRun from '../../utils/useRun.js';
import { listEmployerInternships, createInternship, updateInternship } from '../../services/internshipService.js';
import { getEmployerProfile } from '../../services/employerService.js';
import { formatDate, isPast, toInputDateTime } from '../../utils/date.js';
import { statusTone } from '../../utils/status.js';
import { closingLabel } from '../../utils/format.js';
import { downloadCsv } from '../../utils/csv.js';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DataGrid from '../../components/ui/DataGrid.jsx';
import FormField, { Alert, filterClass, inputClass, textareaClass } from '../../components/ui/FormField.jsx';
import GridToolbar from '../../components/ui/GridToolbar.jsx';
import Modal from '../../components/ui/Modal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';

const EMPTY_FORM = { title: '', description: '', location: '', mode: 'Onsite', positions: 1, closing_date: '' };

export default function MyPostings() {
  const { user } = useApp();
  const run = useRun();
  const { data, loading, reload } = useAsync(() => listEmployerInternships(user.user_id), [user.user_id]);
  const { data: company } = useAsync(() => getEmployerProfile(user.user_id), [user.user_id]);
  const [editing, setEditing] = useState(null); // null | 'new' | posting
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const approved = company?.status === 'Approved';

  const rows = (data || []).filter((p) => (!status || p.status === status) && p.title.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    {
      key: 'title', header: 'Posting',
      render: (r) => (
        <div className="leading-tight">
          <p className="font-bold">{r.title}</p>
          <p className="text-xs text-muted">{r.location || '-'} · {r.mode}</p>
        </div>
      ),
    },
    {
      key: 'positions', header: 'Seats filled',
      render: (r) => {
        const pct = Math.round((r.positions_filled / r.positions) * 100);
        return (
          <div className="w-28">
            <p className="tabular text-xs font-semibold">{r.positions_filled} / {r.positions}</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-sm bg-line">
              <div className={`h-full ${pct >= 100 ? 'bg-success-fg' : 'bg-accent'}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      },
    },
    {
      key: 'closing_date', header: 'Closing',
      render: (r) => (
        <div className="leading-tight">
          <p className="tabular">{formatDate(r.closing_date)}</p>
          <p className={`text-xs ${isPast(r.closing_date) ? 'text-subtle' : 'text-muted'}`}>{closingLabel(r.closing_date)}</p>
        </div>
      ),
    },
    { key: 'status', header: 'Approval', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    {
      key: 'action', header: '', align: 'right',
      render: (r) => <Button size="sm" variant="ghost" icon={TbPencil} onClick={(e) => { e.stopPropagation(); setEditing(r); }}>Edit</Button>,
    },
  ];

  function exportCsv() {
    downloadCsv('my-postings.csv', [
      { header: 'Title', value: (r) => r.title }, { header: 'Location', value: (r) => r.location },
      { header: 'Mode', value: (r) => r.mode }, { header: 'Filled', value: (r) => r.positions_filled },
      { header: 'Positions', value: (r) => r.positions }, { header: 'Status', value: (r) => r.status },
    ], rows);
  }

  function save(form) {
    const payload = { ...form, positions: Number(form.positions), closing_date: new Date(form.closing_date).toISOString() };
    const action = editing === 'new'
      ? () => createInternship(user.user_id, payload)
      : () => updateInternship(editing.internship_id, payload);
    return run(action, editing === 'new' ? 'Posting created and sent for approval.' : 'Posting updated and sent for re-approval.', () => setEditing(null));
  }

  return (
    <div>
      <PageHeader
        title="My postings" subtitle="New and edited postings go to the Placement Officer for approval before students see them."
        actions={<Button variant="primary" icon={TbPlus} disabled={!approved} onClick={() => setEditing('new')}>New posting</Button>}
      />
      {company && !approved && (
        <Alert tone="warning" icon={TbAlertTriangle} title={`Company status: ${company.status}`} className="mb-3">
          You can create postings once the Placement Officer approves your company.
        </Alert>
      )}
      <GridToolbar search={search} onSearch={setSearch} searchPlaceholder="Search postings" onRefresh={reload} onExport={exportCsv}>
        <select className={filterClass} aria-label="Approval filter" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All approvals</option>
          <option>Pending</option><option>Approved</option><option>Rejected</option>
        </select>
      </GridToolbar>
      <DataGrid
        columns={columns} rows={rows} rowKey="internship_id" loading={loading} onRowClick={setEditing}
        emptyIcon={TbBriefcase} emptyTitle="No postings yet" emptyHint={approved ? 'Create your first internship posting.' : 'Postings open after your company is approved.'}
        emptyAction={approved && <Button variant="primary" icon={TbPlus} onClick={() => setEditing('new')}>New posting</Button>}
      />
      {editing && <PostingForm initial={editing} onClose={() => setEditing(null)} onSave={save} />}
    </div>
  );
}

// Create / edit form
function PostingForm({ initial, onClose, onSave }) {
  const isNew = initial === 'new';
  const [form, setForm] = useState(isNew ? EMPTY_FORM : { ...initial, description: initial.description || '', location: initial.location || '', closing_date: toInputDateTime(initial.closing_date) });
  const setField = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const minPositions = isNew ? 1 : Math.max(1, initial.positions_filled);
  const valid = form.title.trim().length >= 3 && form.location.trim() && form.closing_date && Number(form.positions) >= minPositions;

  return (
    <Modal
      size="lg" title={isNew ? 'New posting' : 'Edit posting'}
      description={isNew ? 'Sent to the Placement Officer for approval.' : 'Saving sends the posting back for approval.'}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!valid} onClick={() => onSave(form)}>{isNew ? 'Create posting' : 'Save changes'}</Button>
        </>
      }
    >
      {!isNew && initial.status === 'Approved' && (
        <Alert tone="info" icon={TbInfoCircle} className="mb-4">Students won't see this posting again until it is re-approved.</Alert>
      )}
      <FormField label="Title" htmlFor="p_title" required>
        <input id="p_title" className={inputClass} value={form.title} onChange={setField('title')} maxLength={150} placeholder="e.g. Backend Developer Intern" />
      </FormField>
      <FormField label="Description" htmlFor="p_desc" hint="Responsibilities, requirements, stipend">
        <textarea id="p_desc" rows={4} className={textareaClass} value={form.description} onChange={setField('description')} maxLength={4000} />
      </FormField>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <FormField label="Location" htmlFor="p_loc" required>
          <input id="p_loc" className={inputClass} value={form.location} onChange={setField('location')} placeholder="e.g. Clifton, Karachi" />
        </FormField>
        <FormField label="Mode" htmlFor="p_mode">
          <select id="p_mode" className={inputClass} value={form.mode} onChange={setField('mode')}>
            <option>Onsite</option><option>Remote</option><option>Hybrid</option>
          </select>
        </FormField>
        <FormField label="Positions" htmlFor="p_pos" required hint={!isNew && initial.positions_filled > 0 ? `At least ${minPositions} (already filled)` : undefined}>
          <input id="p_pos" type="number" min={minPositions} max="1000" className={inputClass} value={form.positions} onChange={setField('positions')} />
        </FormField>
        <FormField label="Closing date and time" htmlFor="p_close" required>
          <input id="p_close" type="datetime-local" className={inputClass} value={form.closing_date} onChange={setField('closing_date')} />
        </FormField>
      </div>
    </Modal>
  );
}
