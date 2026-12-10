// ApplicationStatusHistory.cs - APPLICATION_STATUS_HISTORY table. Audit trail: who changed what, and when (BR-4).
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("application_status_history")]
public class ApplicationStatusHistory
{
    [Key, Column("history_id")]
    public long HistoryId { get; set; }

    [Column("application_id")]
    public long ApplicationId { get; set; }

    // Null for the first entry (Submitted)
    [Column("old_status")]
    public string? OldStatus { get; set; }

    [Column("new_status")]
    public string NewStatus { get; set; } = string.Empty;

    [Column("changed_by")]
    public Guid ChangedBy { get; set; }

    [Column("changed_at")]
    public DateTime ChangedAt { get; set; }

    // Navigation
    public Application Application { get; set; } = null!;
    public User ChangedByUser { get; set; } = null!;
}