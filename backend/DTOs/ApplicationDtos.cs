// ApplicationDtos.cs - Shapes used by ApplicationsController (applications, history, interviews).
using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace backend.DTOs;

// One application in a list (posting + student info joined in)
public record ApplicationResponse(
    long ApplicationId,
    long InternshipId,
    Guid StudentId,
    long CvId,
    string Status,
    JsonElement ProfileSnapshot,   // sent as a JSON object, not a string
    string? CoverNote,
    DateTime AppliedAt,
    string InternshipTitle,
    string CompanyName,
    Guid EmployerId,
    string StudentName);

// GET /api/applications/{id}: the list fields + posting, history, latest interview and CV
public record ApplicationDetailResponse(
    long ApplicationId,
    long InternshipId,
    Guid StudentId,
    long CvId,
    string Status,
    JsonElement ProfileSnapshot,
    string? CoverNote,
    DateTime AppliedAt,
    string InternshipTitle,
    string CompanyName,
    Guid EmployerId,
    string StudentName,
    InternshipResponse Internship,
    List<HistoryResponse> History,
    InterviewResponse? Interview,
    CvSummary Cv);

public record HistoryResponse(
    long HistoryId,
    long ApplicationId,
    string? OldStatus,
    string NewStatus,
    Guid ChangedBy,
    string ChangedByName,
    DateTime ChangedAt);

public record InterviewResponse(
    long InterviewId,
    long ApplicationId,
    DateTime ScheduledAt,
    string Mode,
    string LocationOrLink,
    Guid ScheduledBy);

// GET /api/interviews: interview + who/what it is for
public record InterviewListItem(
    long InterviewId,
    long ApplicationId,
    DateTime ScheduledAt,
    string Mode,
    string LocationOrLink,
    Guid ScheduledBy,
    Guid StudentId,
    Guid EmployerId,
    string StudentName,
    string InternshipTitle,
    string CompanyName,
    string ApplicationStatus);

public record CvSummary(long CvId, string FileName, string StoragePath, DateTime UploadedAt);

// POST /api/applications
public record ApplyRequest(
    [Range(1, long.MaxValue, ErrorMessage = "Choose an internship.")] long InternshipId,
    [Range(1, long.MaxValue, ErrorMessage = "Choose a CV.")] long CvId,
    [StringLength(2000)] string? CoverNote);

// PUT /api/applications/{id}/status
public record ChangeStatusRequest([Required] string Status);

// PUT /api/applications/{id}/interview
public record ScheduleInterviewRequest(
    DateTime ScheduledAt,
    [Required] string Mode,
    [Required, StringLength(300)] string LocationOrLink);

// BR-6: what is frozen into applications.profile_snapshot (stored as snake_case JSON)
public record ProfileSnapshot(
    string FullName,
    string Email,
    string EnrollmentNo,
    string Department,
    decimal? Cgpa,
    string? Skills,
    string CvFileName,
    DateTime CapturedAt);
