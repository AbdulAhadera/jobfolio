// StudentProfile.cs - STUDENT_PROFILES table (1:1 with USERS).
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("student_profiles")]
public class StudentProfile
{
    [Key, Column("user_id"), DatabaseGenerated(DatabaseGeneratedOption.None)]
    public Guid UserId { get; set; }

    [Column("enrollment_no")]
    public string EnrollmentNo { get; set; } = string.Empty;

    [Column("department")]
    public string Department { get; set; } = string.Empty;

    [Column("cgpa", TypeName = "numeric(3,2)")]
    public decimal? Cgpa { get; set; }

    [Column("skills")]
    public string? Skills { get; set; }

    [Column("current_cv_id")]
    public long? CurrentCvId { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public CvDocument? CurrentCv { get; set; }
    public List<CvDocument> CvDocuments { get; set; } = new();
    public List<Application> Applications { get; set; } = new();
}