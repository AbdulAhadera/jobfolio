/**
 * ApplicantDetail.jsx - Employer: applicant detail, change status, schedule interview.
 * Only transitions allowed by BR-4 are offered. Selecting beyond the positions is blocked by the API (BR-5)
 * and the message is shown as a red toast. Reject asks for confirmation.
 */
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { TbCalendarEvent, TbCheck, TbX } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useRun from '../../utils/useRun.js';
import { changeStatus, scheduleInterview } from '../../services/applicationService.js';
import { allowedNextStatuses } from '../../utils/status.js';
import ApplicationDetail from '../../components/application/ApplicationDetail.jsx';
import ScheduleInterviewModal from '../../components/application/ScheduleInterviewModal.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';

// Button text per next status
const LABELS = { 'Under Review': 'Start review', Shortlisted: 'Shortlist', Selected: 'Select' };

export default function ApplicantDetail() {
  const { id } = useParams();
  const { user } = useApp();
  const run = useRun();
  const [scheduling, setScheduling] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  const move = (app, status, done) =>
    run(() => changeStatus(app.application_id, status, user), `Status changed to ${status}.`, done);

  function renderActions(app) {
    const next = allowedNextStatuses(app.status, user.role_name).filter((s) => s !== 'Interview Scheduled' && s !== 'Rejected');
    const canReject = allowedNextStatuses(app.status, user.role_name).includes('Rejected');
    const canSchedule = app.status === 'Shortlisted' || app.status === 'Interview Scheduled';
    return (
      <>
        {canReject && <Button variant="danger" icon={TbX} onClick={() => setRejecting(app)}>Reject</Button>}
        {canSchedule && (
          <Button variant={app.status === 'Shortlisted' ? 'primary' : 'default'} icon={TbCalendarEvent} onClick={() => setScheduling(app)}>
            {app.status === 'Shortlisted' ? 'Schedule interview' : 'Reschedule'}
          </Button>
        )}
        {next.map((s) => (
          <Button key={s} variant="primary" icon={s === 'Selected' ? TbCheck : undefined} onClick={() => move(app, s)}>
            {LABELS[s] || `Mark ${s}`}
          </Button>
        ))}

        {scheduling && (
          <ScheduleInterviewModal
            existing={app.interview} studentName={app.student_name} onClose={() => setScheduling(null)}
            onSubmit={(form) => run(() => scheduleInterview(app.application_id, form, user), 'Interview scheduled.', () => setScheduling(null))}
          />
        )}
        {rejecting && (
          <Modal
            title="Reject this applicant?" description={`${app.student_name} · ${app.internship_title}`} onClose={() => setRejecting(null)}
            footer={
              <>
                <Button onClick={() => setRejecting(null)}>Cancel</Button>
                <Button variant="destructive" onClick={() => move(app, 'Rejected', () => setRejecting(null))}>Reject</Button>
              </>
            }
          >
            <p className="text-sm">The student is notified. Rejected is a final status and cannot be changed later.</p>
          </Modal>
        )}
      </>
    );
  }

  return <ApplicationDetail application_id={id} backTo="/employer/applicants" actions={renderActions} />;
}
