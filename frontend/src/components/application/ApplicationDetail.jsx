/**
 * ApplicationDetail.jsx - Shared application detail page used by Student AND Employer.
 *  - Header: posting, company, applicant, status badge, role actions + progress stepper
 *  - Left (tabs): Submitted snapshot (BR-6), Status history (BR-4), Posting details
 *  - Right: interview card, submitted CV, cover note
 * Props:
 *  - application_id
 *  - backTo: route of the list page
 *  - actions: (application) => node  -> role specific buttons (Withdraw, status changes ...)
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TbArrowLeft, TbBuilding, TbCalendarEvent, TbClock, TbFileText, TbLink, TbMapPin, TbMessage2, TbUser,
} from 'react-icons/tb';
import useAsync from '../../utils/useAsync.js';
import { getApplication } from '../../services/applicationService.js';
import { formatDate, formatDateTime } from '../../utils/date.js';
import { statusTone } from '../../utils/status.js';
import { splitSkills } from '../../utils/format.js';
import Badge from '../ui/Badge.jsx';
import DetailList from '../ui/DetailList.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import Panel from '../ui/Panel.jsx';
import Tabs from '../ui/Tabs.jsx';
import Timeline from '../ui/Timeline.jsx';
import { DetailSkeleton } from '../ui/Skeleton.jsx';
import OpenCvButton from './OpenCvButton.jsx';
import StatusStepper from './StatusStepper.jsx';

export default function ApplicationDetail({ application_id, backTo, actions }) {
  const [tab, setTab] = useState('snapshot');
  const { data: app, loading, error } = useAsync(() => getApplication(application_id), [application_id]);

  if (loading) return <DetailSkeleton />;
  if (error && !app) {
    return (
      <EmptyState
        title="Application not found" hint={error.message}
        action={<Link to={backTo} className="text-sm font-semibold text-accent hover:underline">Back to list</Link>}
      />
    );
  }

  const tabs = [
    { id: 'snapshot', label: 'Submitted profile' },
    { id: 'history', label: 'Status history', count: app.history.length },
    { id: 'posting', label: 'Posting' },
  ];

  return (
    <div className="space-y-4">
      <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-accent">
        <TbArrowLeft size={16} /> Back to list
      </Link>

      {/* Header */}
      <section className="rounded-sm border border-line bg-surface">
        <div className="flex flex-wrap items-start justify-between gap-4 p-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-subtle">
              Application #{app.application_id} · Applied {formatDate(app.applied_at)}
            </p>
            <h1 className="mt-1 text-[22px] font-extrabold leading-tight tracking-tight">{app.internship_title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5"><TbBuilding size={16} /> {app.company_name}</span>
              <span className="inline-flex items-center gap-1.5"><TbUser size={16} /> {app.student_name}</span>
              <span className="inline-flex items-center gap-1.5"><TbMapPin size={16} /> {app.internship.location || '-'} · {app.internship.mode}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={statusTone(app.status)}>{app.status}</Badge>
            {actions && actions(app)}
          </div>
        </div>
        <div className="border-t border-line px-5 py-4">
          <StatusStepper status={app.status} history={app.history} />
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {/* Left: tabs */}
        <section className="rounded-sm border border-line bg-surface lg:col-span-2">
          <div className="px-2">
            <Tabs tabs={tabs} active={tab} onChange={setTab} />
          </div>
          <div className="p-5">
            {tab === 'snapshot' && <SnapshotTab app={app} />}
            {tab === 'history' && <HistoryTab app={app} />}
            {tab === 'posting' && <PostingTab app={app} />}
          </div>
        </section>

        {/* Right: interview, CV, cover note */}
        <div className="space-y-4">
          <InterviewCard interview={app.interview} />
          <Panel title="Submitted CV" icon={TbFileText}>
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-danger-bg text-[11px] font-extrabold text-danger-fg">
                {(app.cv?.file_name || '').split('.').pop()?.toUpperCase() || 'CV'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{app.profile_snapshot.cv_file_name || app.cv?.file_name}</p>
                <p className="text-xs text-muted">Version sent with this application</p>
              </div>
            </div>
            <div className="mt-3">
              <OpenCvButton cv_id={app.cv_id} label="Open CV" variant="soft" />
            </div>
          </Panel>
          <Panel title="Cover note" icon={TbMessage2}>
            {app.cover_note ? (
              <p className="whitespace-pre-line text-sm leading-relaxed">{app.cover_note}</p>
            ) : (
              <p className="text-sm text-muted">No cover note was added.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

// BR-6: frozen copy of profile and CV at the time of applying (never changes)
function SnapshotTab({ app }) {
  const s = app.profile_snapshot;
  const skills = splitSkills(s.skills);
  return (
    <div>
      <p className="mb-3 text-xs text-muted">Frozen on {formatDateTime(s.captured_at)}. Later profile edits do not change it.</p>
      <DetailList
        columns={2}
        items={[
          { label: 'Full name', value: s.full_name },
          { label: 'Email', value: s.email },
          { label: 'Enrollment no.', value: s.enrollment_no },
          { label: 'Department', value: s.department },
          { label: 'CGPA', value: s.cgpa != null ? <span className="tabular font-bold">{Number(s.cgpa).toFixed(2)}</span> : 'Not provided' },
          { label: 'CV file', value: s.cv_file_name },
        ]}
      />
      <p className="mb-2 mt-4 text-[13px] font-semibold">Skills</p>
      {skills.length ? (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((sk) => <span key={sk} className="rounded-sm border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold">{sk}</span>)}
        </div>
      ) : (
        <p className="text-sm text-muted">No skills listed.</p>
      )}
    </div>
  );
}

// One entry per status change (who + when), newest first
function HistoryTab({ app }) {
  const items = [...app.history].reverse().map((h) => ({
    id: h.history_id,
    tone: statusTone(h.new_status),
    title: h.old_status ? `${h.old_status} → ${h.new_status}` : `${h.new_status}`,
    meta: `${h.changed_by_name} · ${formatDateTime(h.changed_at)}`,
  }));
  return <Timeline items={items} />;
}

function PostingTab({ app }) {
  const i = app.internship;
  return (
    <div>
      {i.description && <p className="mb-4 whitespace-pre-line text-sm leading-relaxed">{i.description}</p>}
      <DetailList
        columns={2}
        items={[
          { label: 'Company', value: i.company_name },
          { label: 'Location', value: i.location },
          { label: 'Mode', value: i.mode },
          { label: 'Positions', value: `${i.positions_filled} of ${i.positions} filled` },
          { label: 'Closing date', value: formatDateTime(i.closing_date) },
        ]}
      />
    </div>
  );
}

function InterviewCard({ interview }) {
  if (!interview) {
    return (
      <Panel title="Interview" icon={TbCalendarEvent}>
        <p className="text-sm text-muted">Not scheduled yet. Details appear here once the employer schedules it.</p>
      </Panel>
    );
  }
  const d = new Date(interview.scheduled_at);
  const isLink = /^https?:\/\//i.test(interview.location_or_link);
  return (
    <Panel title="Interview" icon={TbCalendarEvent}>
      <div className="flex gap-3">
        <div className="grid w-14 shrink-0 place-items-center rounded-sm bg-accent py-1.5 text-center text-white">
          <span className="text-[11px] font-bold uppercase">{d.toLocaleString('en-GB', { month: 'short' })}</span>
          <span className="text-xl font-extrabold leading-none">{d.getDate()}</span>
        </div>
        <div className="min-w-0 text-sm">
          <p className="flex items-center gap-1.5 font-semibold"><TbClock size={15} className="text-subtle" />{formatDateTime(interview.scheduled_at)}</p>
          <p className="mt-1 text-muted">{interview.mode}</p>
          <p className="mt-1 flex items-start gap-1.5 break-all">
            {isLink ? <TbLink size={15} className="mt-0.5 shrink-0 text-subtle" /> : <TbMapPin size={15} className="mt-0.5 shrink-0 text-subtle" />}
            {isLink ? (
              <a href={interview.location_or_link} target="_blank" rel="noreferrer" className="font-semibold text-accent hover:underline">Join meeting</a>
            ) : (
              interview.location_or_link
            )}
          </p>
        </div>
      </div>
    </Panel>
  );
}
