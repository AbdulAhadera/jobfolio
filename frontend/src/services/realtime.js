/**
 * realtime.js - Live notifications through SignalR (C# API hub: /hubs/notifications).
 * When an employer changes an application status, the API sends "notification" to that student
 * immediately, so the bell and the open page update without a refresh.
 * Message from the server: { notification_id, user_id, application_id, message, is_read, created_at }
 */
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { API_URL, getAccessToken } from './apiClient.js';

/**
 * Opens the connection and calls onNotification(message) for every new notification.
 * Returns a function that closes the connection (call it on logout).
 */
export function connectNotifications(onNotification) {
  const connection = new HubConnectionBuilder()
    .withUrl(`${API_URL}/hubs/notifications`, {
      // The token is sent on connect so the API knows which user this connection belongs to
      accessTokenFactory: async () => (await getAccessToken()) || '',
    })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build();

  connection.on('notification', onNotification);

  // If the API is not running, the app still works; only the live updates are missing
  connection.start().catch(() => {});

  return () => {
    connection.stop().catch(() => {});
  };
}
