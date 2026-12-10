/**
 * apiClient.js - Calls the C# API with the logged-in user's Supabase token.
 * Usage:  api('/api/me')                                        -> GET
 *         api('/api/internships', { method: 'POST', body: {...} })  -> JSON body
 *         api('/api/me/cvs', { method: 'POST', formData: form })     -> file upload
 * Errors from the API arrive as { "message": "..." } and are thrown as Error(message),
 * so pages can show them in a toast.
 * The API URL comes from .env (VITE_API_URL).
 */
import { supabase } from './supabaseClient.js';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5120').replace(/\/$/, '');

// Current access token (supabase-js refreshes it automatically before it expires)
export async function getAccessToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token || null;
}

export async function api(path, { method = 'GET', body, formData } = {}) {
  const token = await getAccessToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  // JSON body needs a Content-Type; FormData sets its own (with the file boundary)
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: formData ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }

  if (response.status === 204) return null;
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) throw new Error('Your session has expired. Please sign in again.');
    if (response.status === 403 && !payload?.message) throw new Error('You do not have permission to do this.');
    throw new Error(payload?.message || `Request failed (${response.status}).`);
  }
  return payload;
}
