/**
 * CompanyProfile.jsx - Employer: company identity, approval status with steps, and what it unlocks.
 * BR-7: an unapproved employer cannot create postings.
 */
import { useNavigate } from 'react-router-dom';
import { TbAt, TbBriefcase, TbCircleCheckFilled, TbCircleDashed, TbCircleXFilled, TbClock, TbUser } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import { getEmployerProfile } from '../../services/employerService.js';
import { listEmployerInternships } from '../../services/internshipService.js';
import { statusTone } from '../../utils/status.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DetailList from '../../components/ui/DetailList.jsx';
import { Alert } from '../../components/ui/FormField.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { Skeleton, SkeletonText } from '../../components/ui/Skeleton.jsx';

const MESSAGES = {
  Approved: { tone: 'success', title: 'Your company is approved', text: 'You can create internship postings. Each posting is also reviewed before students see it.' },
  Pending: { tone: 'warning', title: 'Waiting for approval', text: 'The Placement Officer is reviewing your company. You can create postings once it is approved.' },
  Rejected: { tone: 'danger', title: 'Your company was not approved', text: 'You cannot create postings. Please contact the Placement Office for details.' },
};

export default function CompanyProfile() {
  const { user } = useApp();
  const navigate = useNavigate();
  const { data } = useAsync(() => getEmployerProfile(user.user_id), [user.user_id]);
  const { data: postings } = useAsync(() => listEmployerInternships(user.user_id), [user.user_id]);

  if (!data) {
    return (
      <div aria-busy="true">
        <Skeleton className="mb-5 h-6 w-48" />
        <div className="mb-4 flex items-center gap-4 rounded-sm border border-line bg-surface p-5">
          <Skeleton className="size-16" />
          <div className="flex-1 space-y-2"><Skeleton className="h-5 w-56" /><Skeleton className="h-3 w-40" /></div>
        </div>
        <div className="rounded-sm border border-line bg-surface p-5"><SkeletonText lines={4} /></div>
      </div>
    );
  }

  const msg = MESSAGES[data.status];
  const steps = [
    { label: 'Account created', state: 'done' },
    { label: 'Reviewed by Placement Office', state: data.status === 'Pending' ? 'current' : data.status === 'Rejected' ? 'failed' : 'done' },
    { label: 'Post internships', state: data.status === 'Approved' ? 'done' : 'todo' },
  ];
  const live = (postings || []).filter((p) => p.status === 'Approved').length;

  return (
    <div className="max-w-5xl">
      <PageHeader title="Company profile" subtitle="How your company appears to the Placement Office and students." />

      <section className="mb-4 flex flex-wrap items-center gap-4 rounded-sm border border-line bg-surface p-5">
        <Avatar name={data.company_name} size="xl" tone="navy" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-extrabold tracking-tight">{data.company_name}</h2>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><TbUser size={16} className="text-subtle" />{data.full_name}</span>
            <span className="inline-flex items-center gap-1.5"><TbAt size={16} className="text-subtle" />{data.email}</span>
          </div>
        </div>
        <Badge tone={statusTone(data.status)}>{data.status}</Badge>
      </section>

      <Alert tone={msg.tone} title={msg.title} className="mb-4"
        action={data.status === 'Approved' && <Button size="sm" variant="primary" icon={TbBriefcase} onClick={() => navigate('/employer/postings')}>Go to postings</Button>}
      >
        {msg.text}
      </Alert>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Approval progress">
          <ol className="space-y-4">
            {steps.map((s) => (
              <li key={s.label} className="flex items-center gap-3">
                {s.state === 'done' && <TbCircleCheckFilled size={22} className="shrink-0 text-success-fg" />}
                {s.state === 'current' && <TbClock size={22} className="shrink-0 text-warning-fg" />}
                {s.state === 'failed' && <TbCircleXFilled size={22} className="shrink-0 text-danger-fg" />}
                {s.state === 'todo' && <TbCircleDashed size={22} className="shrink-0 text-subtle" />}
                <span className={`text-sm font-semibold ${s.state === 'todo' ? 'text-muted' : ''}`}>{s.label}</span>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel title="Company details">
          <DetailList items={[
            { label: 'Company name', value: data.company_name },
            { label: 'Contact person', value: data.full_name },
            { label: 'Email', value: data.email },
            { label: 'Live postings', value: <span className="tabular">{live} of {(postings || []).length}</span> },
          ]} />
        </Panel>
      </div>
    </div>
  );
}
