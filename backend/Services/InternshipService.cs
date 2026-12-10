// InternshipService.cs - Internship postings: list (role-aware), create, edit, approve/reject.
// BR-7: only approved employers can post; students only see approved postings.
using backend.Common;
using backend.Data;
using backend.DTOs;
using backend.Hubs;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public class InternshipService(AppDbContext db, CurrentUser currentUser, Notifier notifier)
{
    public static readonly string[] Modes = ["Onsite", "Remote", "Hybrid"];

    // Student: approved postings | Employer: own postings | Officer: all postings
    public async Task<List<InternshipResponse>> ListAsync()
    {
        var me = await currentUser.GetAsync();
        var query = db.Internships.AsNoTracking().Include(i => i.Employer).AsQueryable();

        query = me.Role.RoleName switch
        {
            RoleNames.Student => query.Where(i => i.Status == ApprovalStatus.Approved),
            RoleNames.Employer => query.Where(i => i.EmployerId == me.UserId),
            _ => query,
        };

        var rows = await query.OrderByDescending(i => i.CreatedAt).ToListAsync();
        return rows.Select(ToResponse).ToList();
    }

    // Employer creates a posting; it waits for the officer's approval
    public async Task<InternshipResponse> CreateAsync(SaveInternshipRequest req)
    {
        var me = await currentUser.GetAsync();
        var employer = await db.EmployerProfiles.FirstOrDefaultAsync(e => e.UserId == me.UserId)
            ?? throw new NotFoundException("Employer profile not found.");
        if (employer.Status != ApprovalStatus.Approved)
            throw new BusinessRuleException("Your company is not approved yet. You cannot create postings.");

        Validate(req);
        var internship = new Internship
        {
            EmployerId = me.UserId,
            Title = req.Title.Trim(),
            Description = Clean(req.Description),
            Location = Clean(req.Location),
            Mode = req.Mode,
            Positions = req.Positions,
            ClosingDate = ToUtc(req.ClosingDate),
            Status = ApprovalStatus.Pending,
        };
        db.Internships.Add(internship);
        await db.SaveChangesAsync();

        internship.Employer = employer;
        return ToResponse(internship);
    }

    // Employer edits own posting; it goes back to Pending for re-approval
    public async Task<InternshipResponse> UpdateAsync(long internshipId, SaveInternshipRequest req)
    {
        var me = await currentUser.GetAsync();
        var internship = await db.Internships.Include(i => i.Employer)
            .FirstOrDefaultAsync(i => i.InternshipId == internshipId && i.EmployerId == me.UserId)
            ?? throw new NotFoundException("Posting not found.");

        Validate(req);
        // BR-5: cannot go below the number of applicants already selected
        if (req.Positions < internship.PositionsFilled)
            throw new BusinessRuleException($"Positions cannot be less than the {internship.PositionsFilled} applicant(s) already selected.");

        internship.Title = req.Title.Trim();
        internship.Description = Clean(req.Description);
        internship.Location = Clean(req.Location);
        internship.Mode = req.Mode;
        internship.Positions = req.Positions;
        internship.ClosingDate = ToUtc(req.ClosingDate);
        internship.Status = ApprovalStatus.Pending;
        internship.ReviewedBy = null;
        await db.SaveChangesAsync();
        return ToResponse(internship);
    }

    // Officer approves or rejects a posting; the employer is notified
    public async Task ReviewAsync(long internshipId, string status)
    {
        if (status != ApprovalStatus.Approved && status != ApprovalStatus.Rejected)
            throw new BusinessRuleException("Status must be Approved or Rejected.");

        var me = await currentUser.GetAsync();
        var internship = await db.Internships.FirstOrDefaultAsync(i => i.InternshipId == internshipId)
            ?? throw new NotFoundException("Posting not found.");

        internship.Status = status;
        internship.ReviewedBy = me.UserId;
        notifier.Add(internship.EmployerId, null, $"Your posting \"{internship.Title}\" was {status.ToLowerInvariant()}.");
        await db.SaveChangesAsync();
        await notifier.PushAsync();
    }

    // ---------- Helpers ----------

    private static void Validate(SaveInternshipRequest req)
    {
        if (!Modes.Contains(req.Mode)) throw new BusinessRuleException("Mode must be Onsite, Remote or Hybrid.");
        if (ToUtc(req.ClosingDate) <= DateTime.UtcNow) throw new BusinessRuleException("The closing date must be in the future.");
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    // PostgreSQL timestamptz needs UTC
    public static DateTime ToUtc(DateTime value) => value.Kind switch
    {
        DateTimeKind.Utc => value,
        DateTimeKind.Local => value.ToUniversalTime(),
        _ => DateTime.SpecifyKind(value, DateTimeKind.Utc),
    };

    public static InternshipResponse ToResponse(Internship i) => new(
        i.InternshipId, i.EmployerId, i.Employer.CompanyName, i.Title, i.Description, i.Location, i.Mode,
        i.Positions, i.PositionsFilled, i.ClosingDate, i.Status, i.ReviewedBy, i.CreatedAt);
}
