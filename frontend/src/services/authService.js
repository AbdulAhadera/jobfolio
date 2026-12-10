/**
 * authService.js - Login, sign-up, logout and "who is logged in".
 *  - Supabase Auth checks the email + password and keeps the session (survives refresh).
 *  - GET /api/me (C# API) returns the user's profile and role from our USERS table.
 *  - On sign-up, the SQL trigger "handle_new_user" creates the USERS + profile rows.
 *
 * The user object used everywhere in the app:
 *   { user_id, email, full_name, role_id, role_name, is_active, created_at }
 */
import { supabase } from './supabaseClient.js';
import { api } from './apiClient.js';

// Asks the C# API for the logged-in user's profile and role
function fetchMe() {
  return api('/api/me');
}

// Turns Supabase's error messages into friendly ones
function friendlyAuthError(error) {
  const text = error?.message || '';
  if (/failed to fetch|network/i.test(text)) return 'Cannot reach Supabase. Check your internet connection.';
  if (/invalid login credentials/i.test(text)) return 'Invalid email or password.';
  if (/email not confirmed/i.test(text)) return 'Please confirm your email first (check your inbox).';
  if (/already registered/i.test(text)) return 'An account with this email already exists.';
  if (/password/i.test(text) && /least/i.test(text)) return 'Password is too short.';
  if (/database error/i.test(text)) {
    return 'Could not create the account. Check that all fields are filled in and the enrollment number is not already used.';
  }
  return text || 'Something went wrong. Please try again.';
}

// Called once when the app starts: the logged-in user, or null
export async function getCurrentUser() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  try {
    return await fetchMe();
  } catch {
    // Token no longer valid, account deactivated, no profile, or API down: start fresh
    await supabase.auth.signOut();
    return null;
  }
}

// Email + password login
export async function login(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(friendlyAuthError(error));
  try {
    return await fetchMe();
  } catch (err) {
    // e.g. "This account is deactivated." from the API: do not leave a half-logged-in session
    await supabase.auth.signOut();
    throw err;
  }
}

// Ends the session
export async function logout() {
  await supabase.auth.signOut();
}

/**
 * Self-registration for Students and Employers (Placement Officers are created by an admin).
 * data = { role, full_name, email, password, enrollment_no, department, company_name }
 * Returns { needsConfirmation } - true when Supabase must first confirm the email.
 */
export async function register(data) {
  const email = data.email.trim().toLowerCase();
  const full_name = data.full_name.trim();

  if (!['Student', 'Employer'].includes(data.role)) throw new Error('Only Student or Employer accounts can self-register.');
  if (!full_name) throw new Error('Full name is required.');

  // Extra fields travel as metadata; the SQL trigger reads them and creates the profile rows
  const metadata = data.role === 'Student'
    ? { role: 'Student', full_name, enrollment_no: data.enrollment_no.trim(), department: data.department }
    : { role: 'Employer', full_name, company_name: data.company_name.trim() };

  const { data: result, error } = await supabase.auth.signUp({
    email, password: data.password, options: { data: metadata },
  });
  if (error) throw new Error(friendlyAuthError(error));

  // Supabase returns a user with no identities (instead of an error) when the email is taken
  if (result.user && result.user.identities?.length === 0) {
    throw new Error('An account with this email already exists.');
  }

  // Keep the flow simple: after sign-up the user signs in on the login page
  if (result.session) await supabase.auth.signOut();
  return { needsConfirmation: !result.session };
}

// Tells the app when Supabase ends the session (logout in another tab, expired refresh token).
// Returns an unsubscribe function.
export function onSignedOut(callback) {
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') callback();
  });
  return () => data.subscription.unsubscribe();
}
