/**
 * cvService.js - CV versions (C# API: AccountController + Supabase Storage on the server).
 * Upload sends the real file to the API (multipart/form-data); the API stores it in Supabase Storage.
 * Old versions are never deleted (BR-6).
 */
import { api } from './apiClient.js';

// All CV versions of the logged-in student, newest first, with is_current
export function listCvs(_student_id) {
  return api('/api/me/cvs');
}

// Upload a new CV file (PDF/DOC/DOCX). It becomes the current CV.
export function uploadCv(_student_id, file) {
  const form = new FormData();
  form.append('file', file);
  return api('/api/me/cvs', { method: 'POST', formData: form });
}

// Mark an older version as the current one
export function setCurrentCv(_student_id, cv_id) {
  return api(`/api/me/cvs/${cv_id}/current`, { method: 'PUT' });
}

// Short-lived download link for a CV (student: own CVs, employer: applicants to own postings, officer: all)
export function getCvUrl(cv_id) {
  return api(`/api/cvs/${cv_id}/url`);
}
