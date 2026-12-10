/**
 * supabaseClient.js - The single Supabase client used for login, sign-up and the session.
 * Values come from .env (VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY).
 * The session is saved in localStorage, so a page refresh keeps the user logged in.
 */
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.');
}

export const supabase = createClient(url, key);
