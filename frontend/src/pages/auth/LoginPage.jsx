/**
 * LoginPage.jsx - Email/password login through Supabase Auth, then GET /api/me for the role.
 * Links to /register. After registering, the new email arrives in location.state and is pre-filled.
 * Placement Officers are created by an admin in Supabase (they cannot register).
 */
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { TbAlertCircle, TbArrowRight } from 'react-icons/tb';
import { useApp } from '../../context/AppContext.jsx';
import { login } from '../../services/authService.js';
import { HOME } from '../../components/layout/navConfig.js';
import AuthLayout from '../../components/layout/AuthLayout.jsx';
import Button from '../../components/ui/Button.jsx';
import FormField, { Alert, inputClass } from '../../components/ui/FormField.jsx';
import PasswordInput from '../../components/ui/PasswordInput.jsx';
import { PageLoader } from '../../components/ui/Spinner.jsx';

export default function LoginPage() {
  const { user, setUser, authReady } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Wait for the saved-login check; logged-in users go straight to their home page
  if (!authReady) return <PageLoader />;
  if (user) return <Navigate to={HOME[user.role_name]} replace />;

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    login(email, password)
      .then((loggedIn) => {
        setUser(loggedIn);
        navigate(HOME[loggedIn.role_name]);
      })
      .catch((err) => setError(err.message))
      .finally(() => setBusy(false));
  }

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Welcome back. Use your university or company email."
      panelTitle="Your internship search, organised."
      panelText="Students apply and track progress. Employers review candidates. The Placement Office keeps it fair."
      panelLink="/register" panelLinkLabel="New here? Create an account"
    >
      <form onSubmit={handleSubmit} noValidate={false}>
        {error && <Alert tone="danger" icon={TbAlertCircle} className="mb-4">{error}</Alert>}
        <FormField label="Email address" htmlFor="email">
          <input id="email" type="email" className={inputClass} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" autoFocus={!email} />
        </FormField>
        <FormField label="Password" htmlFor="password">
          <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" autoFocus={Boolean(email)} />
        </FormField>
        <Button type="submit" variant="primary" loading={busy} className="mt-2 h-10 w-full">
          {busy ? 'Signing in' : 'Sign in'}
          {!busy && <TbArrowRight size={17} />}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted lg:hidden">
        New here? <Link to="/register" className="font-semibold text-accent hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
