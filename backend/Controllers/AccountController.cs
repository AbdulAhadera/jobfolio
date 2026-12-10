// AccountController.cs - The logged-in user's own data (any role, unless marked).
// Thin layer: checks the role, then calls AccountService. PUT endpoints return 204 No Content.
using backend.Common;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api")]
[Authorize] // every endpoint here needs a valid Supabase token
public class AccountController(AccountService account) : ControllerBase
{
    // Who am I + my role (the frontend calls this right after Supabase login)
    [HttpGet("me")]
    public Task<MeResponse> Me() => account.GetMeAsync();

    // ---------- Student profile ----------

    [HttpGet("me/student-profile"), Authorize(Roles = RoleNames.Student)]
    public Task<StudentProfileResponse> GetStudentProfile() => account.GetStudentProfileAsync();

    [HttpPut("me/student-profile"), Authorize(Roles = RoleNames.Student)]
    public async Task<IActionResult> UpdateStudentProfile(UpdateStudentProfileRequest req)
    {
        await account.UpdateStudentProfileAsync(req);
        return NoContent();
    }

    // ---------- Employer profile ----------

    [HttpGet("me/employer-profile"), Authorize(Roles = RoleNames.Employer)]
    public Task<EmployerProfileResponse> GetEmployerProfile() => account.GetEmployerProfileAsync();

    // ---------- CVs ----------

    [HttpGet("me/cvs"), Authorize(Roles = RoleNames.Student)]
    public Task<List<CvResponse>> ListCvs() => account.ListCvsAsync();

    // multipart/form-data with a field named "file" (PDF/DOC/DOCX, max 5 MB)
    [HttpPost("me/cvs"), Authorize(Roles = RoleNames.Student)]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public async Task<ActionResult<CvCreatedResponse>> UploadCv(IFormFile? file) =>
        StatusCode(StatusCodes.Status201Created, await account.UploadCvAsync(file));

    [HttpPut("me/cvs/{cvId:long}/current"), Authorize(Roles = RoleNames.Student)]
    public async Task<IActionResult> SetCurrentCv(long cvId)
    {
        await account.SetCurrentCvAsync(cvId);
        return NoContent();
    }

    // Short-lived download link (student owner, employer who received it, officer)
    [HttpGet("cvs/{cvId:long}/url")]
    public Task<UrlResponse> GetCvUrl(long cvId) => account.GetCvUrlAsync(cvId);

    // ---------- Notifications ----------

    [HttpGet("me/notifications")]
    public Task<List<NotificationResponse>> ListNotifications() => account.ListNotificationsAsync();

    [HttpPut("me/notifications/{notificationId:long}/read")]
    public async Task<IActionResult> MarkRead(long notificationId, MarkReadRequest req)
    {
        await account.MarkReadAsync(notificationId, req.IsRead);
        return NoContent();
    }

    [HttpPut("me/notifications/read-all")]
    public async Task<IActionResult> MarkAllRead()
    {
        await account.MarkAllReadAsync();
        return NoContent();
    }

    // ---------- Dashboard numbers ----------

    [HttpGet("me/student-stats"), Authorize(Roles = RoleNames.Student)]
    public Task<StudentStatsResponse> StudentStats() => account.GetStudentStatsAsync();

    [HttpGet("me/employer-stats"), Authorize(Roles = RoleNames.Employer)]
    public Task<EmployerStatsResponse> EmployerStats() => account.GetEmployerStatsAsync();
}
