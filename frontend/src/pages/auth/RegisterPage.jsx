/**
 * RegisterPage.jsx - Self-registration for Students and Employers.
 * Placement Officers cannot register here; an admin creates them in Supabase.
 * Student  : full name, email, password, enrollment no., department
 * Employer : full name, email, password, company name (account starts as Pending - BR-7)
 * After success the user is sent to /login with the email filled in.
 * register() in authService.js uses Supabase sign-up; the SQL trigger then creates the profile rows.
 */
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { TbAlertCircle, TbBuilding, TbCheck, TbSchool } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import { register } from '../../services/authService.js';
import { HOME } from '../../components/layout/navConfig.js';
import { DEPARTMENTS } from '../../utils/departments.js';
import AuthLayout from '../../components/layout/AuthLayout.jsx';
import Button from '../../components/ui/Button.jsx';
import FormField, { Alert, inputClass } from '../../components/ui/FormField.jsx';
import PasswordInput from '../../components/ui/PasswordInput.jsx';

// The two roles a user can pick
const ROLE_OPTIONS = [
  { role: 'Student', icon: TbSchool, text: 'Apply for internships' },
  { role: 'Employer', icon: TbBuilding, text: 'Post internships' },
];

// Enrollment format used by the university, e.g. 02-131242-110
const ENROLLMENT_PATTERN = '\\d{2}-\\d{6}-\\d{3}';

// Supabase Auth requires at least 6 characters by default
const MIN_PASSWORD = 6;

const EMPTY_FORM = {
  full_name: '', email: '', password: '', confirm: '',
  enrollment_no: '', department: DEPARTMENTS[0], company_name: '',
};

export default function RegisterPage() {
  const { user, toast } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState('Student');
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (user) return <Navigate to={HOME[user.role_name]} replace />;

  const setField = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password.length < MIN_PASSWORD) return setError(`Password must be at least ${MIN_PASSWORD} characters.`);
    if (form.password !== form.confirm) return setError('Passwords do not match.');

    setSaving(true);
    register({ ...form, role })
      .then(({ needsConfirmation }) => {
        const next = needsConfirmation ? 'Check your email to confirm the account, then sign in.' : 'You can sign in now.';
        const extra = role === 'Employer' ? ' Posting opens after the Placement Officer approves your company.' : '';
        toast(`Account created. ${next}${extra}`, 'success');
        navigate('/login', { state: { email: form.email.trim() } });
      })
      .catch((err) => setError(err.message))
      .finally(() => setSaving(false));
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Takes less than a minute. Placement Officers are added by the university."
      panelTitle="Start where internships start."
      panelText="One place for applications, interviews and offers, with every step recorded."
      panelLink="/login" panelLinkLabel="Already have an account? Sign in"
    >
      <form onSubmit={handleSubmit}>
        {/* Role picker */}
        <p className="mb-1.5 text-[13px] font-semibold">I am a</p>
        <div className="mb-5 grid grid-cols-2 gap-2" role="group" aria-label="Account type">
          {ROLE_OPTIONS.map(({ role: option, icon: Icon, text }) => {
            const on = role === option;
            return (
              <button
                key={option} type="button" aria-pressed={on}
                onClick={() => { setRole(option); setError(''); }}
                className={`relative flex items-center gap-3 rounded-sm border p-3 text-left transition-colors ${
                  on ? 'border-accent bg-accent-soft' : 'border-line-strong hover:border-subtle'
                }`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-sm ${on ? 'bg-accent text-white' : 'bg-surface-alt text-muted'}`}>
                  <Icon size={19} />
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-bold ${on ? 'text-accent' : ''}`}>{option}</span>
                  <span className="block truncate text-xs text-muted">{text}</span>
                </span>
                {on && <TbCheck size={16} className="absolute right-2 top-2 text-accent" />}
              </button>
            );
          })}
        </div>

        {error && <Alert tone="danger" icon={TbAlertCircle} className="mb-4">{error}</Alert>}

        <div className="grid gap-x-4 sm:grid-cols-2">
          <FormField label="Full name" htmlFor="full_name" required>
            <input id="full_name" className={inputClass} value={form.full_name} onChange={setField('full_name')} required autoComplete="name" />
          </FormField>
          <FormField label="Email" htmlFor="email" required>
            <input id="email" type="email" className={inputClass} value={form.email} onChange={setField('email')} required autoComplete="email" />
          </FormField>

          {role === 'Student' && (
            <>
              <FormField label="Enrollment no." htmlFor="enrollment_no" required hint="e.g. 02-131242-110">
                <input
                  id="enrollment_no" className={inputClass} value={form.enrollment_no} onChange={setField('enrollment_no')}
                  required pattern={ENROLLMENT_PATTERN} title="Use the format 02-131242-110" placeholder="02-131242-110"
                />
              </FormField>
              <FormField label="Department" htmlFor="department" required>
                <select id="department" className={inputClass} value={form.department} onChange={setField('department')} required>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </FormField>
            </>
          )}

          {role === 'Employer' && (
            <FormField label="Company name" htmlFor="company_name" required hint="Reviewed by the Placement Officer before you can post." className="sm:col-span-2">
              <input id="company_name" className={inputClass} value={form.company_name} onChange={setField('company_name')} required autoComplete="organization" />
            </FormField>
          )}

          <FormField label="Password" htmlFor="password" required hint={`At least ${MIN_PASSWORD} characters`}>
            <PasswordInput id="password" value={form.password} onChange={setField('password')} required minLength={MIN_PASSWORD} autoComplete="new-password" />
          </FormField>
          <FormField label="Confirm password" htmlFor="confirm" required>
            <PasswordInput id="confirm" value={form.confirm} onChange={setField('confirm')} required autoComplete="new-password" />
          </FormField>
        </div>

        <Button type="submit" variant="primary" loading={saving} className="mt-1 h-10 w-full">
          {saving ? 'Creating account' : `Create ${role.toLowerCase()} account`}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted lg:hidden">
        Already have an account? <Link to="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
