// Internship.cs - INTERNSHIPS table. BR-5: positions_filled can never exceed positions (DB CHECK).
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("internships")]
public class Internship
{
    [Key, Column("internship_id")]
    public long InternshipId { get; set; }

    [Column("employer_id")]
    public Guid EmployerId { get; set; }

    [Column("title")]
    public string Title { get; set; } = string.Empty;

    [Column("description")]
    public string? Description { get; set; }

    [Column("location")]
    public string? Location { get; set; }

    // Onsite / Remote / Hybrid
    [Column("mode")]
    public string Mode { get; set; } = "Onsite";

    [Column("positions")]
    public int Positions { get; set; }

    [Column("positions_filled")]
    public int PositionsFilled { get; set; }

    // Always UTC (timestamptz)
    [Column("closing_date")]
    public DateTime ClosingDate { get; set; }

    // Pending / Approved / Rejected (BR-7)
    [Column("status")]
    public string Status { get; set; } = "Pending";

    [Column("reviewed_by")]
    public Guid? ReviewedBy { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; }

    // Navigation
    public EmployerProfile Employer { get; set; } = null!;
    public List<Application> Applications { get; set; } = new();
}