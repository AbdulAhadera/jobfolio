/**
 * internshipService.js - Internship postings (C# API: InternshipsController).
 * GET /api/internships is role-aware on the server:
 *   Student -> APPROVED postings only (BR-7) | Employer -> own postings | Placement Officer -> all postings
 * The user is identified by the login token, so the id arguments below are not sent
 * (they stay in the signatures so the pages did not need to change).
 */
import { api } from './apiClient.js';

// Student: browse approved postings
export function listApprovedInternships() {
  return api('/api/internships');
}

// Employer: own postings
export function listEmployerInternships(_employer_id) {
  return api('/api/internships');
}

// Officer: all postings
export function listAllInternships() {
  return api('/api/internships');
}

// Employer: create a posting (starts as Pending). The API blocks unapproved employers (BR-7).
export function createInternship(_employer_id, data) {
  return api('/api/internships', { method: 'POST', body: toPostingBody(data) });
}

// Employer: edit own posting (goes back to Pending for re-approval)
export function updateInternship(internship_id, data) {
  return api(`/api/internships/${internship_id}`, { method: 'PUT', body: toPostingBody(data) });
}

// Officer: approve or reject a posting. status = 'Approved' | 'Rejected'
export function reviewInternship(internship_id, status, _officer_id) {
  return api(`/api/internships/${internship_id}/review`, { method: 'PUT', body: { status } });
}

// Only the editable fields are sent
function toPostingBody(data) {
  return {
    title: data.title,
    description: data.description || null,
    location: data.location || null,
    mode: data.mode,
    positions: Number(data.positions),
    closing_date: data.closing_date,
  };
}
