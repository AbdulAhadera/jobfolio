// InternshipDtos.cs - Shapes used by InternshipsController.
using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

// One posting as the frontend shows it (company_name joined in)
public record InternshipResponse(
    long InternshipId,
    Guid EmployerId,
    string CompanyName,
    string Title,
    string? Description,
    string? Location,
    string Mode,
    int Positions,
    int PositionsFilled,
    DateTime ClosingDate,
    string Status,
    Guid? ReviewedBy,
    DateTime CreatedAt);

// POST /api/internships and PUT /api/internships/{id}
public record SaveInternshipRequest(
    [Required, StringLength(150, MinimumLength = 3)] string Title,
    [StringLength(4000)] string? Description,
    [StringLength(200)] string? Location,
    [Required] string Mode,
    [Range(1, 1000, ErrorMessage = "Positions must be between 1 and 1000.")] int Positions,
    DateTime ClosingDate);

// PUT .../review (postings and employers): "Approved" or "Rejected"
public record ReviewRequest([Required] string Status);
