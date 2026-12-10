// AccountDtos.cs - Shapes used by AccountController (the logged-in user's own data).
// JSON is sent in snake_case (user_id, full_name ...) to match the frontend; see Program.cs.
using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

// GET /api/me  (also used for the officer's user list)
public record MeResponse(
    Guid UserId,
    string Email,
    string FullName,
    short RoleId,
    string RoleName,
    bool IsActive,
    DateTime CreatedAt);

// GET /api/me/student-profile
public record StudentProfileResponse(
    Guid UserId,
    string FullName,
    string Email,
    string EnrollmentNo,
    string Department,
    decimal? Cgpa,
    string? Skills,
    long? CurrentCvId);

// PUT /api/me/student-profile
public record UpdateStudentProfileRequest(
    [Required, StringLength(120, MinimumLength = 2)] string FullName,
    [Required, StringLength(80)] string Department,
    [Range(0, 4, ErrorMessage = "CGPA must be between 0 and 4.")] decimal? Cgpa,
    [StringLength(500)] string? Skills);

// GET /api/me/employer-profile
public record EmployerProfileResponse(
    Guid UserId,
    string FullName,
    string Email,
    string CompanyName,
    string Status,
    Guid? ReviewedBy);

// GET /api/me/cvs
public record CvResponse(
    long CvId,
    Guid StudentId,
    string FileName,
    string StoragePath,
    DateTime UploadedAt,
    bool IsCurrent);

// POST /api/me/cvs
public record CvCreatedResponse(long CvId);

// GET /api/cvs/{id}/url
public record UrlResponse(string Url);

// GET /api/me/notifications (also the SignalR "notification" message)
public record NotificationResponse(
    long NotificationId,
    Guid UserId,
    long? ApplicationId,
    string Message,
    bool IsRead,
    DateTime CreatedAt);

// PUT /api/me/notifications/{id}/read
public record MarkReadRequest(bool IsRead);

// GET /api/me/student-stats
public record StudentStatsResponse(int Applied, int Shortlisted, int Interviews, int Selected);

// GET /api/me/employer-stats
public record EmployerStatsResponse(
    int ActivePostings,
    int TotalApplicants,
    int PendingReview,
    int Selected,
    List<StatusCount> ByStatus);

public record StatusCount(string Status, int Count);
