// AdminController.cs - Placement Officer only.
//   GET /api/admin/employers                 PUT /api/admin/employers/{user_id}/review  { status }
//   GET /api/admin/users                     PUT /api/admin/users/{user_id}/active      { is_active }
//   GET /api/admin/stats                     GET /api/admin/report
using backend.Common;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = RoleNames.Officer)]
public class AdminController(AdminService admin) : ControllerBase
{
    [HttpGet("employers")]
    public Task<List<AdminEmployerResponse>> Employers() => admin.ListEmployersAsync();

    [HttpPut("employers/{userId:guid}/review")]
    public async Task<IActionResult> ReviewEmployer(Guid userId, ReviewRequest req)
    {
        await admin.ReviewEmployerAsync(userId, req.Status);
        return NoContent();
    }

    [HttpGet("users")]
    public Task<List<MeResponse>> Users() => admin.ListUsersAsync();

    [HttpPut("users/{userId:guid}/active")]
    public async Task<IActionResult> SetActive(Guid userId, SetActiveRequest req)
    {
        await admin.SetActiveAsync(userId, req.IsActive);
        return NoContent();
    }

    [HttpGet("stats")]
    public Task<OfficerStatsResponse> Stats() => admin.GetStatsAsync();

    [HttpGet("report")]
    public Task<List<ReportRow>> Report() => admin.GetReportAsync();
}
