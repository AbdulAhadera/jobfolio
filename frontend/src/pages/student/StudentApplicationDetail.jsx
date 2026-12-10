/**
 * StudentApplicationDetail.jsx - Student's application detail with a Withdraw button.
 * The button only appears while the application is still active (not Selected / Rejected / Withdrawn).
 */
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { TbArrowBackUp } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useRun from '../../utils/useRun.js';
import { changeStatus } from '../../services/applicationService.js';
import { isFinal } from '../../utils/status.js';
import ApplicationDetail from '../../components/application/ApplicationDetail.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';

export default function StudentApplicationDetail() {
  const { id } = useParams();
  const { user } = useApp();
  const run = useRun();
  const [confirming, setConfirming] = useState(false);

  // BR-4: Withdrawn is a student-only change
  const withdraw = (app) =>
    run(() => changeStatus(app.application_id, 'Withdrawn', user), 'Application withdrawn.', () => setConfirming(false));

  return (
    <ApplicationDetail
      application_id={id} backTo="/student/applications"
      actions={(app) =>
        !isFinal(app.status) && (
          <>
            <Button variant="danger" icon={TbArrowBackUp} onClick={() => setConfirming(true)}>Withdraw</Button>
            {confirming && (
              <Modal
                title="Withdraw this application?" description={`${app.internship_title} at ${app.company_name}`}
                onClose={() => setConfirming(false)}
                footer={
                  <>
                    <Button onClick={() => setConfirming(false)}>Keep application</Button>
                    <Button variant="destructive" onClick={() => withdraw(app)}>Withdraw</Button>
                  </>
                }
              >
                <p className="text-sm">The employer is notified and you cannot apply to this posting again. This cannot be undone.</p>
              </Modal>
            )}
          </>
        )
      }
    />
  );
}
