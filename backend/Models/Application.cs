// Application.cs - APPLICATIONS table.
// BR-1: unique (internship_id, student_id). BR-6: profile_snapshot is a frozen JSON copy taken at apply time.
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("applications")]
public class Application
{
    [Key, Column("application_id")]
    public long ApplicationId { get; set; }

    [Column("internship_id")]
    public long InternshipId { get; set; }

    [Column("student_id")]
    public Guid StudentId { get; set; }

    [Column("cv_id")]
    public long CvId { get; set; }

    // Submitted, Under Review, Shortlisted, Interview Scheduled, Selected, Rejected, Withdrawn
    [Column("status")]
    public string Status { get; set; } = "Submitted";

    // Raw JSON text stored in a jsonb column
    [Column("profile_snapshot")]
    public string ProfileSnapshot { get; set; } = "{}";

    [Column("cover_note")]
    public string? CoverNote { get; set; }

    [Column("applied_at")]
    public DateTime AppliedAt { get; set; }

    // Navigation
    public Internship Internship { get; set; } = null!;
    public StudentProfile Student { get; set; } = null!;
    public CvDocument Cv { get; set; } = null!;
    public List<ApplicationStatusHistory> History { get; set; } = new();
    public List<Interview> Interviews { get; set; } = new();
}