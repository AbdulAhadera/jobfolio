/**
 * reportService.js - Dashboard numbers and the placement report (computed by the API with SQL).
 */
import { api } from './apiClient.js';

// Student dashboard: { applied, shortlisted, interviews, selected }
export function studentStats(_student_id) {
  return api('/api/me/student-stats');
}

// Employer dashboard: { active_postings, total_applicants, pending_review, selected, by_status: [{ status, count }] }
export function employerStats(_employer_id) {
  return api('/api/me/employer-stats');
}

// Officer dashboard: { students, employers, pending_approvals, applications, selected, funnel: [{ stage, count }] }
export function officerStats() {
  return api('/api/admin/stats');
}

// Officer report: one row per company { employer_id, company_name, postings, applicants, selected }
export function placementReport() {
  return api('/api/admin/report');
}
