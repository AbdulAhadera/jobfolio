// InternshipsController.cs - Internship postings.
//   GET  /api/internships              student: approved + open | employer: own (BR-3) | officer: all
//   POST /api/internships              employer (approved company only) -> Pending
//   PUT  /api/internships/{id}         employer, own posting -> back to Pending
//   PUT  /api/internships/{id}/review  officer: { status: "Approved" | "Rejected" } (BR-7)
using backend.Common;
using backend.DTOs;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/internships")]
[Authorize]
public class InternshipsController(InternshipService internships) : ControllerBase
{
    [HttpGet]
    public Task<List<InternshipResponse>> List() => internships.ListAsync();

    [HttpPost, Authorize(Roles = RoleNames.Employer)]
    public async Task<ActionResult<InternshipResponse>> Create(SaveInternshipRequest req) =>
        StatusCode(StatusCodes.Status201Created, await internships.CreateAsync(req));

    [HttpPut("{internshipId:long}"), Authorize(Roles = RoleNames.Employer)]
    public Task<InternshipResponse> Update(long internshipId, SaveInternshipRequest req) =>
        internships.UpdateAsync(internshipId, req);

    [HttpPut("{internshipId:long}/review"), Authorize(Roles = RoleNames.Officer)]
    public async Task<IActionResult> Review(long internshipId, ReviewRequest req)
    {
        await internships.ReviewAsync(internshipId, req.Status);
        return NoContent();
    }
}
