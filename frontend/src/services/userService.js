/**
 * userService.js - Users (officer) and the student's own profile.
 * Officer : GET /api/admin/users, PUT /api/admin/users/{id}/active (AdminController)
 * Student : GET/PUT /api/me/student-profile (AccountController)
 */
import { api } from './apiClient.js';

// Officer: all users with role_name
export function listUsers() {
  return api('/api/admin/users');
}

// Officer: activate / deactivate a user
export function setUserActive(user_id, is_active) {
  return api(`/api/admin/users/${user_id}/active`, { method: 'PUT', body: { is_active } });
}

// Student: own profile joined with the user row
export function getStudentProfile(_user_id) {
  return api('/api/me/student-profile');
}

// Student: save profile edits. Existing applications keep their old snapshot (BR-6).
export function updateStudentProfile(_user_id, changes) {
  return api('/api/me/student-profile', {
    method: 'PUT',
    body: {
      full_name: changes.full_name,
      department: changes.department,
      cgpa: changes.cgpa === '' || changes.cgpa === null ? null : Number(changes.cgpa),
      skills: changes.skills || null,
    },
  });
}
