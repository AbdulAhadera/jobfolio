/**
 * notificationService.js - The logged-in user's notifications (C# API: AccountController).
 * New notifications also arrive live through SignalR (see realtime.js).
 */
import { api } from './apiClient.js';

// Newest first
export function listNotifications(_user_id) {
  return api('/api/me/notifications');
}

// Mark one notification read (true) or unread (false)
export function markRead(notification_id, is_read = true) {
  return api(`/api/me/notifications/${notification_id}/read`, { method: 'PUT', body: { is_read } });
}

export function markAllRead(_user_id) {
  return api('/api/me/notifications/read-all', { method: 'PUT' });
}
