// AdminDtos.cs - Shapes used by AdminController (Placement Officer only).
namespace backend.DTOs;

// GET /api/admin/employers
public record AdminEmployerResponse(
    Guid UserId,
    string CompanyName,
    string Status,
    Guid? ReviewedBy,
    string FullName,
    string Email);

// PUT /api/admin/users/{id}/active
public record SetActiveRequest(bool IsActive);

// GET /api/admin/stats
public record OfficerStatsResponse(
    int Students,
    int Employers,
    int PendingApprovals,
    int Applications,
    int Selected,
    List<StageCount> Funnel);

public record StageCount(string Stage, int Count);

// GET /api/admin/report (one row per company)
public record ReportRow(Guid EmployerId, string CompanyName, int Postings, int Applicants, int Selected);
