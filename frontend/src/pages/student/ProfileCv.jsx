/**
 * ProfileCv.jsx - Student profile page.
 *  - Header: identity (name, enrollment, department, email) + profile completeness checklist
 *  - Left:   editable details (name, department, CGPA, skills) with unsaved-changes bar
 *  - Right:  current CV, drag-and-drop upload (PDF/DOC/DOCX, 5 MB), older versions
 * CV upload sends the real file to the API (stored in Supabase Storage). Old versions are kept; any can be made current.
 * BR-6: editing the profile or CV never changes snapshots of applications already submitted.
 */
import { useEffect, useRef, useState } from 'react';
import {
  TbAt, TbCircleCheckFilled, TbCircleDashed, TbCloudUpload, TbFileText, TbId, TbInfoCircle, TbLock, TbRotate, TbSchool,
} from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import useAsync from '../../utils/useAsync.js';
import useRun from '../../utils/useRun.js';
import { getStudentProfile, updateStudentProfile } from '../../services/userService.js';
import { listCvs, uploadCv, setCurrentCv } from '../../services/cvService.js';
import { formatDate } from '../../utils/date.js';
import { splitSkills } from '../../utils/format.js';
import { DEPARTMENTS } from '../../utils/departments.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import FormField, { Alert, inputClass } from '../../components/ui/FormField.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Panel from '../../components/ui/Panel.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { ListSkeleton, Skeleton, SkeletonText } from '../../components/ui/Skeleton.jsx';
import OpenCvButton from '../../components/application/OpenCvButton.jsx';

// Largest CV file accepted (5 MB)
const MAX_CV_BYTES = 5 * 1024 * 1024;

// Profile form values from the API row (new students have no CGPA/skills yet, so use '')
const toForm = (p) => ({ full_name: p.full_name, department: p.department, cgpa: p.cgpa ?? '', skills: p.skills ?? '' });

export default function ProfileCv() {
  const { user, toast } = useApp();
  const run = useRun();
  const { data: profile } = useAsync(() => getStudentProfile(user.user_id), [user.user_id]);
  const { data: cvs, loading: cvsLoading } = useAsync(() => listCvs(user.user_id), [user.user_id]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const loadedRef = useRef(null);

  // Copy the loaded profile into the form. When the data reloads (e.g. after a CV upload),
  // keep the user's unsaved edits instead of overwriting them.
  useEffect(() => {
    if (!profile) return;
    const next = toForm(profile);
    setForm((f) => (!f || JSON.stringify(f) === JSON.stringify(loadedRef.current) ? next : f));
    loadedRef.current = next;
  }, [profile]);

  if (!form) return <ProfileSkeleton />;

  const setField = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const dirty = JSON.stringify(form) !== JSON.stringify(toForm(profile));
  const current = (cvs || []).find((c) => c.is_current);
  const skills = splitSkills(form.skills);

  // Completeness checklist (what employers look at first)
  const checks = [
    { label: 'Name and department', done: Boolean(profile.full_name && profile.department) },
    { label: 'CGPA', done: profile.cgpa != null },
    { label: 'Skills', done: Boolean(profile.skills) },
    { label: 'CV uploaded', done: Boolean(current) },
  ];
  const percent = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);

  function save(e) {
    e.preventDefault();
    if (form.cgpa !== '' && (Number(form.cgpa) < 0 || Number(form.cgpa) > 4)) return toast('CGPA must be between 0 and 4.', 'danger');
    setSaving(true);
    run(() => updateStudentProfile(user.user_id, form), 'Profile saved.').finally(() => setSaving(false));
  }

  return (
    <div>
      <PageHeader title="Profile & CV" subtitle="Employers see a frozen copy of this profile with every application you send." />

      {/* Identity + completeness */}
      <section className="mb-4 grid gap-5 rounded-sm border border-line bg-surface p-5 lg:grid-cols-3">
        <div className="flex min-w-0 items-center gap-4 lg:col-span-2">
          <Avatar name={profile.full_name} size="xl" />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-extrabold tracking-tight">{profile.full_name}</h2>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5"><TbId size={16} className="text-subtle" />{profile.enrollment_no}</span>
              <span className="inline-flex items-center gap-1.5"><TbSchool size={16} className="text-subtle" />{profile.department}</span>
              <span className="inline-flex min-w-0 items-center gap-1.5"><TbAt size={16} className="text-subtle" /><span className="truncate">{profile.email}</span></span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="info" dot={false}>CGPA {profile.cgpa != null ? Number(profile.cgpa).toFixed(2) : '-'}</Badge>
              <Badge tone={current ? 'success' : 'warning'}>{current ? 'CV ready' : 'No CV yet'}</Badge>
            </div>
          </div>
        </div>

        <div className="rounded-sm border border-line bg-surface-alt p-4">
          <div className="mb-2 flex items-baseline justify-between">
            <p className="text-sm font-bold">Profile strength</p>
            <p className="tabular text-sm font-extrabold text-accent">{percent}%</p>
          </div>
          <div className="mb-3 h-1.5 overflow-hidden rounded-sm bg-line" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-full ${percent === 100 ? 'bg-success-fg' : 'bg-accent'}`} style={{ width: `${percent}%` }} />
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            {checks.map((c) => (
              <li key={c.label} className={`flex items-center gap-1.5 text-xs font-medium ${c.done ? 'text-fg' : 'text-muted'}`}>
                {c.done ? <TbCircleCheckFilled size={15} className="shrink-0 text-success-fg" /> : <TbCircleDashed size={15} className="shrink-0 text-subtle" />}
                {c.label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {/* Editable details */}
        <form onSubmit={save} className="rounded-sm border border-line bg-surface lg:col-span-2">
          <div className="border-b border-line px-5 py-3">
            <h2 className="text-sm font-bold">Personal details</h2>
            <p className="text-xs text-muted">Email and enrollment number come from registration and cannot be changed.</p>
          </div>

          <div className="p-5">
            <SectionLabel>Account</SectionLabel>
            <div className="grid gap-x-4 sm:grid-cols-2">
              <ReadOnly label="Email" value={profile.email} />
              <ReadOnly label="Enrollment no." value={profile.enrollment_no} />
            </div>

            <SectionLabel>Academic</SectionLabel>
            <div className="grid gap-x-4 sm:grid-cols-2">
              <FormField label="Full name" htmlFor="full_name" required className="sm:col-span-2">
                <input id="full_name" className={inputClass} value={form.full_name} onChange={setField('full_name')} required minLength={2} />
              </FormField>
              <FormField label="Department" htmlFor="department" required>
                <select id="department" className={inputClass} value={form.department} onChange={setField('department')}>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </FormField>
              <FormField label="CGPA" htmlFor="cgpa" hint="Out of 4.00">
                <div className="relative">
                  <input id="cgpa" type="number" step="0.01" min="0" max="4" placeholder="e.g. 3.45" className={`${inputClass} pr-14`} value={form.cgpa} onChange={setField('cgpa')} />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-subtle">/ 4.00</span>
                </div>
              </FormField>
            </div>

            <SectionLabel>Skills</SectionLabel>
            <FormField label="Skills" htmlFor="skills" hint="Separate with commas, e.g. C#, React, SQL">
              <input id="skills" className={inputClass} value={form.skills} onChange={setField('skills')} placeholder="C#, React, SQL" maxLength={500} />
            </FormField>
            <div className="-mt-2 flex min-h-7 flex-wrap gap-1.5">
              {skills.length === 0 && <p className="text-xs text-subtle">Your skills will appear here as tags.</p>}
              {skills.map((s) => (
                <span key={s} className="rounded-sm border border-accent-line bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">{s}</span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-alt px-5 py-3">
            <p className={`text-xs font-semibold ${dirty ? 'text-warning-fg' : 'text-subtle'}`}>
              {dirty ? 'You have unsaved changes' : 'All changes saved'}
            </p>
            <div className="flex gap-2">
              <Button icon={TbRotate} variant="ghost" disabled={!dirty || saving} onClick={() => setForm(toForm(profile))}>Reset</Button>
              <Button type="submit" variant="primary" disabled={!dirty} loading={saving}>{saving ? 'Saving' : 'Save changes'}</Button>
            </div>
          </div>
        </form>

        {/* CV */}
        <div className="space-y-4">
          <CvPanel cvs={cvs} loading={cvsLoading} current={current} user={user} run={run} toast={toast} />
          <Alert tone="info" icon={TbInfoCircle}>
            Applications you already sent keep the profile and CV they were sent with.
          </Alert>
        </div>
      </div>
    </div>
  );
}

// Current CV, upload box and older versions
function CvPanel({ cvs, loading, current, user, run, toast }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(null);
  const [dragging, setDragging] = useState(false);
  const older = (cvs || []).filter((c) => !c.is_current);

  // Check and upload the chosen file. The API checks again.
  function upload(file) {
    if (!file) return;
    if (!/\.(pdf|docx?)$/i.test(file.name)) return toast('Only PDF, DOC or DOCX files are allowed.', 'danger');
    if (file.size > MAX_CV_BYTES) return toast('The file is larger than 5 MB.', 'danger');
    setUploading(file.name);
    run(() => uploadCv(user.user_id, file), 'CV uploaded and set as current.').finally(() => setUploading(null));
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    upload(e.dataTransfer.files[0]);
  }

  return (
    <Panel title="CV" subtitle="The current CV is pre-selected when you apply" icon={TbFileText} flush>
      <div className="p-4">
        {loading ? (
          <ListSkeleton rows={1} />
        ) : current ? (
          <div className="flex items-center gap-3 rounded-sm border border-success-bg bg-success-bg/50 p-3">
            <FileIcon name={current.file_name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{current.file_name}</p>
              <p className="text-xs text-muted">Uploaded {formatDate(current.uploaded_at)}</p>
            </div>
            <OpenCvButton cv_id={current.cv_id} label="Open" size="sm" />
          </div>
        ) : (
          <Alert tone="warning" title="No CV yet">Upload one to start applying.</Alert>
        )}

        {/* Upload box (click or drag a file here) */}
        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => { upload(e.target.files[0]); e.target.value = ''; }} />
        <button
          type="button" disabled={Boolean(uploading)}
          onClick={() => fileRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`mt-3 flex w-full flex-col items-center gap-1 rounded-sm border border-dashed px-4 py-5 text-center transition-colors ${
            dragging ? 'border-accent bg-accent-soft' : 'border-line-strong hover:border-accent hover:bg-surface-alt'
          } disabled:cursor-wait`}
        >
          {uploading ? (
            <>
              <Spinner size={22} className="text-accent" />
              <span className="mt-1 max-w-full truncate text-sm font-semibold">Uploading {uploading}</span>
              <span className="text-xs text-muted">Please keep this page open</span>
            </>
          ) : (
            <>
              <TbCloudUpload size={24} className="text-accent" />
              <span className="mt-1 text-sm font-semibold"><span className="text-accent">Choose a file</span> or drag it here</span>
              <span className="text-xs text-muted">PDF, DOC or DOCX · max 5 MB</span>
            </>
          )}
        </button>
      </div>

      {older.length > 0 && (
        <div className="border-t border-line">
          <p className="px-4 pt-3 text-[11px] font-bold uppercase tracking-wider text-muted">Previous versions ({older.length})</p>
          <ul className="divide-y divide-line px-4">
            {older.map((cv) => (
              <li key={cv.cv_id} className="flex items-center gap-3 py-2.5">
                <FileIcon name={cv.file_name} small />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{cv.file_name}</p>
                  <p className="text-xs text-muted">{formatDate(cv.uploaded_at)}</p>
                </div>
                <OpenCvButton cv_id={cv.cv_id} label="Open" size="sm" variant="ghost" />
                <Button size="sm" variant="soft" onClick={() => run(() => setCurrentCv(user.user_id, cv.cv_id), 'CV marked as current.')}>
                  Use
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}

function FileIcon({ name = '', small = false }) {
  const ext = name.split('.').pop().toUpperCase();
  const tone = ext === 'PDF' ? 'bg-danger-bg text-danger-fg' : 'bg-info-bg text-info-fg';
  return (
    <span className={`grid shrink-0 place-items-center rounded-sm font-extrabold ${small ? 'size-8 text-[9px]' : 'size-10 text-[10px]'} ${tone}`}>
      {ext}
    </span>
  );
}

function SectionLabel({ children }) {
  return <p className="mb-3 mt-1 border-b border-line pb-1.5 text-[11px] font-bold uppercase tracking-wider text-muted first:mt-0">{children}</p>;
}

function ReadOnly({ label, value }) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-[13px] font-semibold">{label}</p>
      <div className="flex h-9 items-center gap-2 rounded-sm border border-line bg-surface-alt px-3 text-sm text-muted">
        <TbLock size={14} className="shrink-0 text-subtle" />
        <span className="truncate">{value}</span>
      </div>
    </div>
  );
}

// Same layout as the page, shown on first load
function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile">
      <Skeleton className="mb-2 h-6 w-40" />
      <Skeleton className="mb-5 h-3 w-80 max-w-full" />
      <div className="mb-4 grid gap-5 rounded-sm border border-line bg-surface p-5 lg:grid-cols-3">
        <div className="flex items-center gap-4 lg:col-span-2">
          <Skeleton className="size-16 shrink-0" />
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3 w-72 max-w-full" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        <Skeleton className="h-24" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 rounded-sm border border-line bg-surface p-5 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-9" /></div>
            ))}
          </div>
          <SkeletonText lines={2} />
        </div>
        <div className="rounded-sm border border-line bg-surface p-4">
          <ListSkeleton rows={1} />
          <Skeleton className="mt-3 h-24" />
        </div>
      </div>
    </div>
  );
}
