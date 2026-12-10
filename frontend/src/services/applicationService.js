/**
 * applicationService.js - Applications, status changes and interviews (C# API: ApplicationsController).
 * All business rules (BR-1 .. BR-6) are enforced by the API; error messages come back
 * as { message } and are shown in a toast by the pages.
 * GET /api/applications is role-aware: Student -> own | Employer -> own postings (BR-3) | Officer -> all.
 */
import { api } from './apiClient.js';

// Student: own applications
export function listStudentApplications(_student_id) {
  return api('/api/applications');
}

// Employer: applications to own postings, optionally for one posting
export function listEmployerApplications(_employer_id, internship_id = null) {
  return api(internship_id ? `/api/applications?internship_id=${internship_id}` : '/api/applications');
}

// One application with internship, status history, latest interview and CV
export function getApplication(application_id) {
  return api(`/api/applications/${application_id}`);
}

// Student applies (API checks BR-1 duplicate, BR-2 deadline, BR-7 approved posting, saves the BR-6 snapshot)
export function applyToInternship({ internship_id, cv_id, cover_note }) {
  return api('/api/applications', { method: 'POST', body: { internship_id, cv_id, cover_note: cover_note || null } });
}

// Employer changes status, or student withdraws (API checks BR-4 transitions and BR-5 capacity)
export function changeStatus(application_id, new_status, _actor) {
  return api(`/api/applications/${application_id}/status`, { method: 'PUT', body: { status: new_status } });
}

// Employer schedules or reschedules the interview. Shortlisted -> Interview Scheduled automatically.
// scheduled_at comes from <input type="datetime-local"> (local time) and is sent as UTC.
export function scheduleInterview(application_id, { scheduled_at, mode, location_or_link }, _actor) {
  return api(`/api/applications/${application_id}/interview`, {
    method: 'PUT',
    body: { scheduled_at: new Date(scheduled_at).toISOString(), mode, location_or_link },
  });
}
