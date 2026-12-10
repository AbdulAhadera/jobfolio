/**
 * OpenCvButton.jsx - Opens a CV file in a new tab (spinner while the link is created).
 * The API returns a short-lived signed link from Supabase Storage (GET /api/cvs/{cv_id}/url).
 * The tab is opened first (synchronously) so pop-up blockers allow it, then pointed at the link.
 */
import { TbExternalLink } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import { getCvUrl } from '../../services/cvService.js';
import Button from '../ui/Button.jsx';

export default function OpenCvButton({ cv_id, label = 'Open CV', size = 'md', variant = 'default' }) {
  const { toast } = useApp();

  function open() {
    const tab = window.open('', '_blank');
    return getCvUrl(cv_id)
      .then(({ url }) => {
        if (tab) tab.location.href = url;
        else window.location.href = url;
      })
      .catch((err) => {
        if (tab) tab.close();
        toast(err.message, 'danger');
      });
  }

  return <Button icon={TbExternalLink} size={size} variant={variant} onClick={open} disabled={!cv_id}>{label}</Button>;
}
