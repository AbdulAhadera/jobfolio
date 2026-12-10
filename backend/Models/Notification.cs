// Notification.cs - NOTIFICATIONS table. In-app alerts (also pushed live through SignalR).
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("notifications")]
public class Notification
{
    [Key, Column("notification_id")]
    public long NotificationId { get; set; }

    [Column("user_id")]
    public Guid UserId { get; set; }

    [Column("application_id")]
    public long? ApplicationId { get; set; }

    [Column("message")]
    public string Message { get; set; } = string.Empty;

    [Column("is_read")]
    public bool IsRead { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public Application? Application { get; set; }
}