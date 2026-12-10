/**
 * format.js - Small display helpers shared by many screens.
 */

// "Abdul Ahad" -> "AA"
export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

// "C#, React , SQL" -> ["C#", "React", "SQL"]
export function splitSkills(skills) {
  return (skills || '').split(',').map((s) => s.trim()).filter(Boolean);
}

// Whole days from now until the date (negative = past)
export function daysUntil(iso) {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}

// "Closes in 3 days" / "Closes today" / "Closed"
export function closingLabel(iso) {
  const d = daysUntil(iso);
  if (new Date(iso).getTime() < Date.now()) return 'Closed';
  if (d <= 1) return 'Closes today';
  return `Closes in ${d} days`;
}

// "1.2 MB"
export function fileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
