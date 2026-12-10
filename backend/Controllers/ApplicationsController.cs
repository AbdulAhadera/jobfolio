// ApplicationsController.cs - Applications, status changes and interviews.
//   GET  /api/applications?internship_id=   role-aware list
//   GET  /api/applications/{id}             detail: posting, history, interview, CV
//   POST /api/applications                  student applies (BR-1, BR-2, BR-6, BR-7)
//   PUT  /api/applications/{id}/status      employer moves it / student withdraws (BR-4, BR-5)
//   PUT  /api/applications/{id}/interview   employer schedules or reschedules
//   GET  /api/interviews                    student: own | employer: own postings
using backend.Common;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api")]
[Authorize]
public class ApplicationsController(ApplicationService applications) : ControllerBase
{
    [HttpGet("applications")]
    public Task<List<ApplicationResponse>> List([FromQuery(Name = "internship_id")] long? internshipId) =>
        applications.ListAsync(internshipId);

    [HttpGet("applications/{applicationId:long}")]
    public Task<ApplicationDetailResponse> Get(long applicationId) => applications.GetAsync(applicationId);

    [HttpPost("applications"), Authorize(Roles = RoleNames.Student)]
    public async Task<ActionResult<ApplicationResponse>> Apply(ApplyRequest req) =>
        StatusCode(StatusCodes.Status201Created, await applications.ApplyAsync(req));

    [HttpPut("applications/{applicationId:long}/status"), Authorize(Roles = $"{RoleNames.Student},{RoleNames.Employer}")]
    public async Task<IActionResult> ChangeStatus(long applicationId, ChangeStatusRequest req)
    {
        await applications.ChangeStatusAsync(applicationId, req.Status);
        return NoContent();
    }

    [HttpPut("applications/{applicationId:long}/interview"), Authorize(Roles = RoleNames.Employer)]
    public async Task<IActionResult> ScheduleInterview(long applicationId, ScheduleInterviewRequest req)
    {
        await applications.ScheduleInterviewAsync(applicationId, req);
        return NoContent();
    }

    [HttpGet("interviews"), Authorize(Roles = $"{RoleNames.Student},{RoleNames.Employer}")]
    public Task<List<InterviewListItem>> Interviews() => applications.ListInterviewsAsync();
}
