/**
 * interviewService.js - Interview lists (C# API: GET /api/interviews).
 * Role-aware on the server: Student -> own interviews | Employer -> interviews for own postings (BR-3).
 * Sorted soonest first by the API.
 */
import { api } from './apiClient.js';

export function listStudentInterviews(_student_id) {
  return api('/api/interviews');
}

export function listEmployerInterviews(_employer_id) {
  return api('/api/interviews');
}
