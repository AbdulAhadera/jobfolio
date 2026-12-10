/**
 * status.js - Application status list, allowed transitions (BR-4) and badge tones.
 * If the business rules change, edit TRANSITIONS only.
 */

// All application statuses
export const STATUSES = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
  'Withdrawn',
];

// BR-4: allowed next statuses. Selected / Rejected / Withdrawn are final (empty list).
export const TRANSITIONS = {
  Submitted: ['Under Review', 'Rejected', 'Withdrawn'],
  'Under Review': ['Shortlisted', 'Rejected', 'Withdrawn'],
  Shortlisted: ['Interview Scheduled', 'Rejected', 'Withdrawn'],
  'Interview Scheduled': ['Selected', 'Rejected', 'Withdrawn'],
  Selected: [],
  Rejected: [],
  Withdrawn: [],
};

// True when no further change is possible
export function isFinal(status) {
  return TRANSITIONS[status].length === 0;
}

// Statuses a given role may move to. Withdrawn = student only; everything else = employer only.
export function allowedNextStatuses(status, roleName) {
  return TRANSITIONS[status].filter((next) =>
    roleName === 'Student' ? next === 'Withdrawn' : roleName === 'Employer' && next !== 'Withdrawn'
  );
}

// Badge tone per status (tones are defined in index.css)
const STATUS_TONES = {
  Submitted: 'neutral',
  'Under Review': 'info',
  Shortlisted: 'info',
  'Interview Scheduled': 'warning',
  Selected: 'success',
  Rejected: 'danger',
  Withdrawn: 'neutral',
  Approved: 'success',
  Pending: 'warning',
  Active: 'success',
  Inactive: 'neutral',
};

export function statusTone(status) {
  return STATUS_TONES[status] || 'neutral';
}
