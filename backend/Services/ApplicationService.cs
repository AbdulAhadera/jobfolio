// ApplicationService.cs - Applications, status workflow and interviews. Most business rules live here:
//   BR-1 one application per student per internship    BR-2 apply before the closing date, CV required
//   BR-3 employers only touch their own postings         BR-4 only documented status changes, all logged
//   BR-5 never select more than the positions            BR-6 profile + CV frozen at apply time
// Concurrency: status changes and the capacity check are single atomic UPDATEs inside a transaction,
// so two people clicking at the same moment cannot overfill a posting or double-change a status.
using System.Text.Json;
using backend.Common;
using backend.Data;
using backend.DTOs;
using backend.Hubs;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public class ApplicationService(AppDbContext db, CurrentUser currentUser, Notifier notifier)
{
    public static readonly string[] InterviewModes = ["Onsite", "Online"];
    private static readonly JsonSerializerOptions SnakeCase = new() { PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower };

    // ---------- Lists ----------

    // Student: own | Employer: applications to own postings (BR-3) | Officer: all
    public async Task<List<ApplicationResponse>> ListAsync(long? internshipId)
    {
        var me = await currentUser.GetAsync();
        var query = VisibleTo(me, db.Applications.AsNoTracking().Include(a => a.Internship).ThenInclude(i => i.Employer));
        if (internshipId is not null) query = query.Where(a => a.InternshipId == internshipId);

        var rows = await query.OrderByDescending(a => a.AppliedAt).ToListAsync();
        return rows.Select(ToResponse).ToList();
    }

    public async Task<ApplicationDetailResponse> GetAsync(long applicationId)
    {
        var me = await currentUser.GetAsync();
        var a = await VisibleTo(me, db.Applications.AsNoTracking())
            .Include(x => x.Internship).ThenInclude(i => i.Employer)
            .Include(x => x.History).ThenInclude(h => h.ChangedByUser)
            .Include(x => x.Interviews)
            .Include(x => x.Cv)
            .AsSplitQuery()
            .FirstOrDefaultAsync(x => x.ApplicationId == applicationId)
            ?? throw new NotFoundException("Application not found.");

        var history = a.History.OrderBy(h => h.ChangedAt)
            .Select(h => new HistoryResponse(h.HistoryId, h.ApplicationId, h.OldStatus, h.NewStatus, h.ChangedBy, h.ChangedByUser.FullName, h.ChangedAt))
            .ToList();
        var interview = a.Interviews.OrderByDescending(i => i.InterviewId).Select(ToInterview).FirstOrDefault();

        return new ApplicationDetailResponse(
            a.ApplicationId, a.InternshipId, a.StudentId, a.CvId, a.Status, ParseSnapshot(a.ProfileSnapshot), a.CoverNote, a.AppliedAt,
            a.Internship.Title, a.Internship.Employer.CompanyName, a.Internship.EmployerId, StudentName(a),
            InternshipService.ToResponse(a.Internship), history, interview,
            new CvSummary(a.Cv.CvId, a.Cv.FileName, a.Cv.StoragePath, a.Cv.UploadedAt));
    }

    // Student: own interviews | Employer: interviews for own postings. Soonest first.
    public async Task<List<InterviewListItem>> ListInterviewsAsync()
    {
        var me = await currentUser.GetAsync();
        var query = db.Interviews.AsNoTracking();
        query = me.Role.RoleName == RoleNames.Student
            ? query.Where(i => i.Application.StudentId == me.UserId)
            : query.Where(i => i.Application.Internship.EmployerId == me.UserId);

        var rows = await query
            .Include(i => i.Application).ThenInclude(a => a.Internship).ThenInclude(x => x.Employer)
            .OrderBy(i => i.ScheduledAt)
            .ToListAsync();

        return rows.Select(i => new InterviewListItem(
            i.InterviewId, i.ApplicationId, i.ScheduledAt, i.Mode, i.LocationOrLink, i.ScheduledBy,
            i.Application.StudentId, i.Application.Internship.EmployerId, StudentName(i.Application),
            i.Application.Internship.Title, i.Application.Internship.Employer.CompanyName, i.Application.Status)).ToList();
    }

    // ---------- Apply ----------

    public async Task<ApplicationResponse> ApplyAsync(ApplyRequest req)
    {
        var me = await currentUser.GetAsync();

        var internship = await db.Internships.AsNoTracking().Include(i => i.Employer)
            .FirstOrDefaultAsync(i => i.InternshipId == req.InternshipId)
            ?? throw new NotFoundException("Internship not found.");

        // BR-7 + BR-2
        if (internship.Status != ApprovalStatus.Approved) throw new BusinessRuleException("This posting is not open for applications.");
        if (internship.ClosingDate <= DateTime.UtcNow) throw new BusinessRuleException("Closed: the closing date has passed.");

        // BR-1 (the unique index in the database is the final safety net for simultaneous clicks)
        if (await db.Applications.AnyAsync(a => a.InternshipId == req.InternshipId && a.StudentId == me.UserId))
            throw new ConflictException("Already applied to this internship.");

        var profile = await db.StudentProfiles.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == me.UserId)
            ?? throw new NotFoundException("Student profile not found.");
        var cv = await db.CvDocuments.AsNoTracking().FirstOrDefaultAsync(c => c.CvId == req.CvId && c.StudentId == me.UserId)
            ?? throw new BusinessRuleException("Choose one of your uploaded CVs.");

        // BR-6: frozen copy of the profile and CV at this moment
        var snapshot = new ProfileSnapshot(me.FullName, me.Email, profile.EnrollmentNo, profile.Department,
                                           profile.Cgpa, profile.Skills, cv.FileName, DateTime.UtcNow);

        await using var tx = await db.Database.BeginTransactionAsync();

        var application = new Application
        {
            InternshipId = internship.InternshipId,
            StudentId = me.UserId,
            CvId = cv.CvId,
            Status = ApplicationStatus.Submitted,
            ProfileSnapshot = JsonSerializer.Serialize(snapshot, SnakeCase),
            CoverNote = string.IsNullOrWhiteSpace(req.CoverNote) ? null : req.CoverNote.Trim(),
        };
        // BR-4: the first history entry
        application.History.Add(new ApplicationStatusHistory { NewStatus = ApplicationStatus.Submitted, ChangedBy = me.UserId });
        db.Applications.Add(application);
        await db.SaveChangesAsync();

        notifier.Add(internship.EmployerId, application.ApplicationId, $"New application from {me.FullName} for {internship.Title}.");
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        await notifier.PushAsync();

        application.Internship = internship;
        return ToResponse(application);
    }

    // ---------- Status changes ----------

    // Employer moves the application forward / rejects it; student withdraws
    public async Task ChangeStatusAsync(long applicationId, string newStatus)
    {
        var me = await currentUser.GetAsync();
        var application = await LoadForChangeAsync(applicationId, me);

        await using var tx = await db.Database.BeginTransactionAsync();
        await ApplyStatusChangeAsync(application, newStatus, me);
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        await notifier.PushAsync();
    }

    // Employer schedules (Shortlisted -> Interview Scheduled) or reschedules the interview
    public async Task ScheduleInterviewAsync(long applicationId, ScheduleInterviewRequest req)
    {
        if (!InterviewModes.Contains(req.Mode)) throw new BusinessRuleException("Mode must be Onsite or Online.");
        var scheduledAt = InternshipService.ToUtc(req.ScheduledAt);
        if (scheduledAt <= DateTime.UtcNow) throw new BusinessRuleException("The interview time must be in the future.");

        var me = await currentUser.GetAsync();
        var application = await LoadForChangeAsync(applicationId, me);

        await using var tx = await db.Database.BeginTransactionAsync();

        if (application.Status == ApplicationStatus.Shortlisted)
            await ApplyStatusChangeAsync(application, ApplicationStatus.InterviewScheduled, me, notifyStudent: false);
        else if (application.Status != ApplicationStatus.InterviewScheduled)
            throw new BusinessRuleException("An interview can only be scheduled for Shortlisted applicants.");

        var interview = await db.Interviews.Where(i => i.ApplicationId == applicationId)
            .OrderByDescending(i => i.InterviewId).FirstOrDefaultAsync();
        if (interview is null)
        {
            interview = new Interview { ApplicationId = applicationId, ScheduledBy = me.UserId };
            db.Interviews.Add(interview);
        }
        interview.ScheduledAt = scheduledAt;
        interview.Mode = req.Mode;
        interview.LocationOrLink = req.LocationOrLink.Trim();

        notifier.Add(application.StudentId, applicationId,
            $"Interview scheduled for {application.Internship.Title} on {scheduledAt:dd MMM yyyy, HH:mm} UTC ({req.Mode}).");
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        await notifier.PushAsync();
    }

    // ---------- Helpers ----------

    // Loads an application the caller is allowed to change (BR-3). Not tracked: changes are atomic UPDATEs.
    private async Task<Application> LoadForChangeAsync(long applicationId, User me)
    {
        var application = await db.Applications.AsNoTracking().Include(a => a.Internship)
            .FirstOrDefaultAsync(a => a.ApplicationId == applicationId)
            ?? throw new NotFoundException("Application not found.");

        var allowed = me.Role.RoleName switch
        {
            RoleNames.Student => application.StudentId == me.UserId,
            RoleNames.Employer => application.Internship.EmployerId == me.UserId,
            _ => false,
        };
        if (!allowed) throw new NotFoundException("Application not found.");
        return application;
    }

    // The heart of BR-4 and BR-5. Must run inside a transaction (the caller commits).
    private async Task ApplyStatusChangeAsync(Application application, string newStatus, User me, bool notifyStudent = true)
    {
        var oldStatus = application.Status;
        if (!ApplicationStatus.CanChange(oldStatus, newStatus, me.Role.RoleName))
            throw new BusinessRuleException($"Change not allowed: {oldStatus} -> {newStatus}.");

        // BR-5: reserve a position atomically. Two simultaneous "Select" clicks: only one row matches.
        if (newStatus == ApplicationStatus.Selected)
        {
            var reserved = await db.Internships
                .Where(i => i.InternshipId == application.InternshipId && i.PositionsFilled < i.Positions)
                .ExecuteUpdateAsync(s => s.SetProperty(i => i.PositionsFilled, i => i.PositionsFilled + 1));
            if (reserved == 0)
                throw new BusinessRuleException($"All {application.Internship.Positions} position(s) are already filled. Cannot select more applicants.");
        }

        // Change only if nobody changed it since we read it
        var changed = await db.Applications
            .Where(a => a.ApplicationId == application.ApplicationId && a.Status == oldStatus)
            .ExecuteUpdateAsync(s => s.SetProperty(a => a.Status, newStatus));
        if (changed == 0)
            throw new ConflictException("This application was just changed by someone else. Refresh and try again.");

        application.Status = newStatus;
        db.ApplicationStatusHistory.Add(new ApplicationStatusHistory
        {
            ApplicationId = application.ApplicationId,
            OldStatus = oldStatus,
            NewStatus = newStatus,
            ChangedBy = me.UserId,
        });

        if (me.Role.RoleName == RoleNames.Student)
            notifier.Add(application.Internship.EmployerId, application.ApplicationId,
                $"{StudentName(application)} withdrew the application for {application.Internship.Title}.");
        else if (notifyStudent)
            notifier.Add(application.StudentId, application.ApplicationId,
                $"Your application for {application.Internship.Title} is now: {newStatus}.");
    }

    private static IQueryable<Application> VisibleTo(User me, IQueryable<Application> query) => me.Role.RoleName switch
    {
        RoleNames.Student => query.Where(a => a.StudentId == me.UserId),
        RoleNames.Employer => query.Where(a => a.Internship.EmployerId == me.UserId),
        RoleNames.Officer => query,
        _ => query.Where(a => false),
    };

    private static ApplicationResponse ToResponse(Application a) => new(
        a.ApplicationId, a.InternshipId, a.StudentId, a.CvId, a.Status, ParseSnapshot(a.ProfileSnapshot), a.CoverNote, a.AppliedAt,
        a.Internship.Title, a.Internship.Employer.CompanyName, a.Internship.EmployerId, StudentName(a));

    private static InterviewResponse ToInterview(Interview i) =>
        new(i.InterviewId, i.ApplicationId, i.ScheduledAt, i.Mode, i.LocationOrLink, i.ScheduledBy);

    private static JsonElement ParseSnapshot(string json)
    {
        using var doc = JsonDocument.Parse(string.IsNullOrWhiteSpace(json) ? "{}" : json);
        return doc.RootElement.Clone();
    }

    // The name frozen in the snapshot (what the employer saw when the student applied)
    private static string StudentName(Application a)
    {
        var snapshot = ParseSnapshot(a.ProfileSnapshot);
        return snapshot.TryGetProperty("full_name", out var name) ? name.GetString() ?? "-" : "-";
    }
}
