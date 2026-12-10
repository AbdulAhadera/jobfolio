/**
 * date.js - Date formatting helpers (all UI dates go through here).
 * Change the locale / options here to change date style everywhere.
 */
const LOCALE = 'en-GB';

// "06 Dec 2026"
export function formatDate(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString(LOCALE, { day: '2-digit', month: 'short', year: 'numeric' });
}

// "06 Dec 2026, 10:00"
export function formatDateTime(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString(LOCALE, {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  });
}

// True when the given ISO date is in the past (BR-2)
export function isPast(iso) {
  return new Date(iso).getTime() < Date.now();
}

// Converts ISO to the value format of <input type="datetime-local">
export function toInputDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
