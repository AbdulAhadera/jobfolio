// AdminService.cs - Placement Officer tools: employer approvals (BR-7), user accounts, dashboard and report.
// Posting approvals live in InternshipService.ReviewAsync.
using backend.Common;
using backend.Data;
using backend.DTOs;
using backend.Hubs;
using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public class AdminService(AppDbContext db, CurrentUser currentUser, Notifier notifier)
{
    // ---------- Employers ----------

    // Pending first, then by company name
    public async Task<List<AdminEmployerResponse>> ListEmployersAsync() =>
        await db.EmployerProfiles.AsNoTracking()
            .OrderBy(e => e.Status == ApprovalStatus.Pending ? 0 : 1).ThenBy(e => e.CompanyName)
            .Select(e => new AdminEmployerResponse(e.UserId, e.CompanyName, e.Status, e.ReviewedBy, e.User.FullName, e.User.Email))
            .ToListAsync();

    public async Task ReviewEmployerAsync(Guid employerId, string status)
    {
        if (status != ApprovalStatus.Approved && status != ApprovalStatus.Rejected)
            throw new BusinessRuleException("Status must be Approved or Rejected.");

        var me = await currentUser.GetAsync();
        var employer = await db.EmployerProfiles.FirstOrDefaultAsync(e => e.UserId == employerId)
            ?? throw new NotFoundException("Employer not found.");

        employer.Status = status;
        employer.ReviewedBy = me.UserId;
        notifier.Add(employer.UserId, null, status == ApprovalStatus.Approved
            ? "Your company account was approved. You can now post internships."
            : "Your company account was rejected. Contact the placement office for details.");
        await db.SaveChangesAsync();
        await notifier.PushAsync();
    }

    // ---------- Users ----------

    public async Task<List<MeResponse>> ListUsersAsync() =>
        await db.Users.AsNoTracking()
            .OrderBy(u => u.RoleId).ThenBy(u => u.FullName)
            .Select(u => new MeResponse(u.UserId, u.Email, u.FullName, u.RoleId, u.Role.RoleName, u.IsActive, u.CreatedAt))
            .ToListAsync();

    // A deactivated user can still sign in to Supabase, but every API call returns 403 (see CurrentUser)
    public async Task SetActiveAsync(Guid userId, bool isActive)
    {
        var me = await currentUser.GetAsync();
        if (userId == me.UserId && !isActive) throw new BusinessRuleException("You cannot deactivate your own account.");

        var updated = await db.Users.Where(u => u.UserId == userId)
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.IsActive, isActive));
        if (updated == 0) throw new NotFoundException("User not found.");
    }

    // ---------- Dashboard + report ----------

    public async Task<OfficerStatsResponse> GetStatsAsync()
    {
        var students = await db.Users.CountAsync(u => u.Role.RoleName == RoleNames.Student);
        var employers = await db.EmployerProfiles.CountAsync();
        var pending = await db.EmployerProfiles.CountAsync(e => e.Status == ApprovalStatus.Pending)
                    + await db.Internships.CountAsync(i => i.Status == ApprovalStatus.Pending);
        var applications = await db.Applications.CountAsync();
        var selected = await db.Applications.CountAsync(a => a.Status == ApplicationStatus.Selected);

        // Funnel: how many applications ever REACHED each stage (from the status history, BR-4)
        (string Stage, string Status)[] stages =
        [
            ("Submitted", ApplicationStatus.Submitted),
            ("Shortlisted", ApplicationStatus.Shortlisted),
            ("Interview", ApplicationStatus.InterviewScheduled),
            ("Selected", ApplicationStatus.Selected),
        ];
        var funnel = new List<StageCount>();
        foreach (var (stage, status) in stages)
            funnel.Add(new StageCount(stage, await db.Applications.CountAsync(a => a.History.Any(h => h.NewStatus == status))));

        return new OfficerStatsResponse(students, employers, pending, applications, selected, funnel);
    }

    // One row per company
    public async Task<List<ReportRow>> GetReportAsync() =>
        await db.EmployerProfiles.AsNoTracking()
            .OrderBy(e => e.CompanyName)
            .Select(e => new ReportRow(
                e.UserId,
                e.CompanyName,
                e.Internships.Count,
                e.Internships.SelectMany(i => i.Applications).Count(),
                e.Internships.SelectMany(i => i.Applications).Count(a => a.Status == ApplicationStatus.Selected)))
            .ToListAsync();
}
