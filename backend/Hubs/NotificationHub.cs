// NotificationHub.cs - Real-time notifications (SignalR).
//  1. NotificationHub   - the endpoint browsers connect to: /hubs/notifications (login required)
//  2. SubUserIdProvider - tells SignalR that a connection belongs to the user in the token's "sub" claim
//  3. Notifier          - used by services: saves a NOTIFICATIONS row and, after saving, pushes it live
using backend.Data;
using backend.DTOs;
using backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace backend.Hubs;

// 1. Browsers only listen; the server sends "notification" messages
[Authorize]
public class NotificationHub : Hub
{
}

// 2. Lets us send to one user: Clients.User(userId)
public class SubUserIdProvider : IUserIdProvider
{
    public string? GetUserId(HubConnectionContext connection) => connection.User?.FindFirst("sub")?.Value;
}

// 3. Usage in a service:
//      notifier.Add(studentId, applicationId, "Your application is now Shortlisted.");
//      await db.SaveChangesAsync();      // saves the row together with the other changes
//      await notifier.PushAsync();       // then sends it live to connected browsers
public class Notifier(AppDbContext db, IHubContext<NotificationHub> hub, ILogger<Notifier> logger)
{
    private readonly List<Notification> _pending = new();

    public void Add(Guid userId, long? applicationId, string message)
    {
        var notification = new Notification { UserId = userId, ApplicationId = applicationId, Message = message };
        db.Notifications.Add(notification);
        _pending.Add(notification);
    }

    // Call only after SaveChangesAsync (so ids and created_at are filled in)
    public async Task PushAsync()
    {
        foreach (var n in _pending)
        {
            try
            {
                var message = new NotificationResponse(n.NotificationId, n.UserId, n.ApplicationId, n.Message, n.IsRead, n.CreatedAt);
                await hub.Clients.User(n.UserId.ToString()).SendAsync("notification", message);
            }
            catch (Exception ex)
            {
                // The notification is already saved; a failed live push must not fail the request
                logger.LogWarning(ex, "Could not push notification {Id}", n.NotificationId);
            }
        }
        _pending.Clear();
    }
}
