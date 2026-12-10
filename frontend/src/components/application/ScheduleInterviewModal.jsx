/**
 * ScheduleInterviewModal.jsx - Employer: schedule (or reschedule) an interview for an application.
 * onSubmit receives { scheduled_at, mode, location_or_link } and should return a promise (button spinner).
 */
import { useState } from 'react';
import { TbBuilding, TbVideo } from 'react-icons/tb';
import { toInputDateTime } from '../../utils/date.js';
import Button from '../ui/Button.jsx';
import FormField, { inputClass } from '../ui/FormField.jsx';
import Modal from '../ui/Modal.jsx';

const MODES = [
  { value: 'Onsite', icon: TbBuilding, placeholder: 'Office address, floor, room' },
  { value: 'Online', icon: TbVideo, placeholder: 'Meeting link (Zoom, Meet, Teams)' },
];

export default function ScheduleInterviewModal({ existing, studentName, onClose, onSubmit }) {
  const [form, setForm] = useState({
    scheduled_at: toInputDateTime(existing?.scheduled_at),
    mode: existing?.mode || 'Onsite',
    location_or_link: existing?.location_or_link || '',
  });
  const setField = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const valid = form.scheduled_at && form.location_or_link.trim();
  const mode = MODES.find((m) => m.value === form.mode);

  return (
    <Modal
      title={existing ? 'Reschedule interview' : 'Schedule interview'}
      description={studentName ? `With ${studentName}. The student is notified right away.` : undefined}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!valid} onClick={() => onSubmit(form)}>
            {existing ? 'Save new time' : 'Schedule interview'}
          </Button>
        </>
      }
    >
      <FormField label="Date and time" htmlFor="iv_at" required>
        <input id="iv_at" type="datetime-local" className={inputClass} value={form.scheduled_at} onChange={setField('scheduled_at')} />
      </FormField>
      <p className="mb-1.5 text-[13px] font-semibold">Mode</p>
      <div className="mb-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Mode">
        {MODES.map(({ value, icon: Icon }) => {
          const on = form.mode === value;
          return (
            <button
              key={value} type="button" role="radio" aria-checked={on} onClick={() => setForm({ ...form, mode: value })}
              className={`flex h-10 items-center justify-center gap-2 rounded-sm border text-sm font-semibold ${
                on ? 'border-accent bg-accent-soft text-accent' : 'border-line-strong text-muted hover:border-subtle'
              }`}
            >
              <Icon size={17} /> {value}
            </button>
          );
        })}
      </div>
      <FormField label={form.mode === 'Online' ? 'Meeting link' : 'Location'} htmlFor="iv_loc" required>
        <input id="iv_loc" className={inputClass} value={form.location_or_link} onChange={setField('location_or_link')} placeholder={mode.placeholder} />
      </FormField>
    </Modal>
  );
}
