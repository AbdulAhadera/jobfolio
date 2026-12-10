// EmployerProfile.cs - EMPLOYER_PROFILES table (1:1 with USERS). Status: Pending / Approved / Rejected (BR-7).
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("employer_profiles")]
public class EmployerProfile
{
    [Key, Column("user_id"), DatabaseGenerated(DatabaseGeneratedOption.None)]
    public Guid UserId { get; set; }

    [Column("company_name")]
    public string CompanyName { get; set; } = string.Empty;

    [Column("status")]
    public string Status { get; set; } = "Pending";

    // Placement officer who approved/rejected (null until reviewed)
    [Column("reviewed_by")]
    public Guid? ReviewedBy { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public List<Internship> Internships { get; set; } = new();
}