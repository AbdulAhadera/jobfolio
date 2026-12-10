// Interview.cs - INTERVIEWS table. Created by the employer for a Shortlisted application.
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("interviews")]
public class Interview
{
    [Key, Column("interview_id")]
    public long InterviewId { get; set; }

    [Column("application_id")]
    public long ApplicationId { get; set; }

    // Always UTC (timestamptz)
    [Column("scheduled_at")]
    public DateTime ScheduledAt { get; set; }

    // Onsite / Online
    [Column("mode")]
    public string Mode { get; set; } = "Onsite";

    [Column("location_or_link")]
    public string LocationOrLink { get; set; } = string.Empty;

    [Column("scheduled_by")]
    public Guid ScheduledBy { get; set; }

    // Navigation
    public Application Application { get; set; } = null!;
}