/**
 * employerService.js - Employer profiles and approval.
 * Employer: GET /api/me/employer-profile (AccountController)
 * Officer : GET /api/admin/employers, PUT /api/admin/employers/{id}/review (AdminController)
 */
import { api } from './apiClient.js';

// The logged-in employer's own profile (company + approval status)
export function getEmployerProfile(_user_id) {
  return api('/api/me/employer-profile');
}

// Officer: all employers (with contact name and email)
export function listEmployers() {
  return api('/api/admin/employers');
}

// Officer: approve or reject an employer. status = 'Approved' | 'Rejected'
export function reviewEmployer(user_id, status, _officer_id) {
  return api(`/api/admin/employers/${user_id}/review`, { method: 'PUT', body: { status } });
}
