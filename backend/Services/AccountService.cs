// AccountService.cs - The logged-in user's own data: profile, CVs, notifications, dashboard numbers.
// Also contains CvStorage: uploads CV files to Supabase Storage and creates short-lived download links.
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using backend.Common;
using backend.Data;
using backend.DTOs;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public class AccountService(AppDbContext db, CurrentUser currentUser, CvStorage storage)
{
    // CV upload rules (BR-2: a CV is required information when applying)
    private const long MaxCvBytes = 5 * 1024 * 1024;
    private static readonly string[] AllowedCvExtensions = [".pdf", ".doc", ".docx"];

    // ---------- Me ----------

    public async Task<MeResponse> GetMeAsync()
    {
        var u = await currentUser.GetAsync();
        return new MeResponse(u.UserId, u.Email, u.FullName, u.RoleId, u.Role.RoleName, u.IsActive, u.CreatedAt);
    }

    // ---------- Student profile ----------

    public async Task<StudentProfileResponse> GetStudentProfileAsync()
    {
        var u = await currentUser.GetAsync();
        var p = await StudentProfileAsync(u.UserId);
        return new StudentProfileResponse(u.UserId, u.FullName, u.Email, p.EnrollmentNo, p.Department, p.Cgpa, p.Skills, p.CurrentCvId);
    }

    // BR-6: existing applications keep their snapshot; only the live profile changes
    public async Task UpdateStudentProfileAsync(UpdateStudentProfileRequest req)
    {
        var u = await currentUser.GetAsync();
        var p = await StudentProfileAsync(u.UserId);

        u.FullName = req.FullName.Trim();
        p.Department = req.Department.Trim();
        p.Cgpa = req.Cgpa;
        p.Skills = string.IsNullOrWhiteSpace(req.Skills) ? null : req.Skills.Trim();
        await db.SaveChangesAsync();
    }

    // ---------- Employer profile ----------

    public async Task<EmployerProfileResponse> GetEmployerProfileAsync()
    {
        var u = await currentUser.GetAsync();
        var p = await db.EmployerProfiles.AsNoTracking().FirstOrDefaultAsync(e => e.UserId == u.UserId)
            ?? throw new NotFoundException("Employer profile not found.");
        return new EmployerProfileResponse(u.UserId, u.FullName, u.Email, p.CompanyName, p.Status, p.ReviewedBy);
    }

    // ---------- CVs ----------

    public async Task<List<CvResponse>> ListCvsAsync()
    {
        var u = await currentUser.GetAsync();
        var current = (await StudentProfileAsync(u.UserId)).CurrentCvId;
        return await db.CvDocuments.AsNoTracking()
            .Where(c => c.StudentId == u.UserId)
            .OrderByDescending(c => c.CvId)
            .Select(c => new CvResponse(c.CvId, c.StudentId, c.FileName, c.StoragePath, c.UploadedAt, c.CvId == current))
            .ToListAsync();
    }

    // Stores the file in Supabase Storage, adds a CV_DOCUMENTS row and makes it the current CV
    public async Task<CvCreatedResponse> UploadCvAsync(IFormFile? file)
    {
        if (file is null || file.Length == 0) throw new BusinessRuleException("Choose a file to upload.");
        if (file.Length > MaxCvBytes) throw new BusinessRuleException("The file is larger than 5 MB.");
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedCvExtensions.Contains(extension)) throw new BusinessRuleException("Only PDF, DOC or DOCX files are allowed.");

        var u = await currentUser.GetAsync();
        var profile = await StudentProfileAsync(u.UserId);

        // Unique path per upload; old versions are never overwritten or deleted
        var path = $"{u.UserId}/{Guid.NewGuid():N}{extension}";
        await using (var stream = file.OpenReadStream())
            await storage.UploadAsync(path, stream, file.ContentType);

        var fileName = Path.GetFileName(file.FileName);
        var cv = new CvDocument
        {
            StudentId = u.UserId,
            FileName = fileName.Length > 200 ? fileName[..200] : fileName,
            StoragePath = path,
        };
        db.CvDocuments.Add(cv);
        await db.SaveChangesAsync();

        profile.CurrentCvId = cv.CvId;
        await db.SaveChangesAsync();
        return new CvCreatedResponse(cv.CvId);
    }

    public async Task SetCurrentCvAsync(long cvId)
    {
        var u = await currentUser.GetAsync();
        if (!await db.CvDocuments.AnyAsync(c => c.CvId == cvId && c.StudentId == u.UserId))
            throw new NotFoundException("CV not found.");
        var profile = await StudentProfileAsync(u.UserId);
        profile.CurrentCvId = cvId;
        await db.SaveChangesAsync();
    }

    // Who may open a CV: the student who owns it, an employer it was sent to, or a placement officer
    public async Task<UrlResponse> GetCvUrlAsync(long cvId)
    {
        var u = await currentUser.GetAsync();
        var cv = await db.CvDocuments.AsNoTracking().FirstOrDefaultAsync(c => c.CvId == cvId)
            ?? throw new NotFoundException("CV not found.");

        var allowed = u.Role.RoleName switch
        {
            RoleNames.Student => cv.StudentId == u.UserId,
            RoleNames.Employer => await db.Applications.AnyAsync(a => a.CvId == cvId && a.Internship.EmployerId == u.UserId),
            RoleNames.Officer => true,
            _ => false,
        };
        if (!allowed) throw new NotFoundException("CV not found.");

        return new UrlResponse(await storage.CreateSignedUrlAsync(cv.StoragePath));
    }

    // ---------- Notifications ----------

    public async Task<List<NotificationResponse>> ListNotificationsAsync()
    {
        var userId = currentUser.Id;
        return await db.Notifications.AsNoTracking()
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .Take(100)
            .Select(n => new NotificationResponse(n.NotificationId, n.UserId, n.ApplicationId, n.Message, n.IsRead, n.CreatedAt))
            .ToListAsync();
    }

    public async Task MarkReadAsync(long notificationId, bool isRead)
    {
        var userId = currentUser.Id;
        var updated = await db.Notifications
            .Where(n => n.NotificationId == notificationId && n.UserId == userId)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, isRead));
        if (updated == 0) throw new NotFoundException("Notification not found.");
    }

    public async Task MarkAllReadAsync()
    {
        var userId = currentUser.Id;
        await db.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true));
    }

    // ---------- Dashboard numbers ----------

    public async Task<StudentStatsResponse> GetStudentStatsAsync()
    {
        var userId = currentUser.Id;
        var counts = await db.Applications.Where(a => a.StudentId == userId)
            .GroupBy(a => a.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Status, x => x.Count);

        int Count(string s) => counts.GetValueOrDefault(s);
        return new StudentStatsResponse(counts.Values.Sum(), Count(ApplicationStatus.Shortlisted),
                                        Count(ApplicationStatus.InterviewScheduled), Count(ApplicationStatus.Selected));
    }

    public async Task<EmployerStatsResponse> GetEmployerStatsAsync()
    {
        var userId = currentUser.Id;
        var now = DateTime.UtcNow;

        var activePostings = await db.Internships.CountAsync(i =>
            i.EmployerId == userId && i.Status == ApprovalStatus.Approved && i.ClosingDate > now);

        var counts = await db.Applications.Where(a => a.Internship.EmployerId == userId)
            .GroupBy(a => a.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Status, x => x.Count);

        int Count(string s) => counts.GetValueOrDefault(s);
        var byStatus = ApplicationStatus.Transitions.Keys.Select(s => new StatusCount(s, Count(s))).ToList();

        return new EmployerStatsResponse(
            activePostings,
            counts.Values.Sum(),
            Count(ApplicationStatus.Submitted) + Count(ApplicationStatus.UnderReview),
            Count(ApplicationStatus.Selected),
            byStatus);
    }

    // ---------- Helpers ----------

    private async Task<StudentProfile> StudentProfileAsync(Guid userId) =>
        await db.StudentProfiles.FirstOrDefaultAsync(p => p.UserId == userId)
        ?? throw new NotFoundException("Student profile not found.");
}

// Talks to Supabase Storage over HTTP with the project's SECRET key (server only, never in the frontend).
// Settings: Supabase:Url (appsettings.json), Supabase:SecretKey (user-secrets), Supabase:CvBucket (default "cvs").
public class CvStorage(HttpClient http, IConfiguration config)
{
    private string BaseUrl => $"{config["Supabase:Url"]!.TrimEnd('/')}/storage/v1";
    private string Bucket => config["Supabase:CvBucket"] ?? "cvs";

    private string SecretKey => config["Supabase:SecretKey"] is { Length: > 0 } key
        ? key
        : throw new AppException(StatusCodes.Status500InternalServerError,
            "CV storage is not configured. Set Supabase:SecretKey with dotnet user-secrets.");

    // New "sb_secret_..." keys go in the apikey header only; legacy service_role keys also as Bearer
    private HttpRequestMessage NewRequest(HttpMethod method, string url)
    {
        var request = new HttpRequestMessage(method, url);
        request.Headers.Add("apikey", SecretKey);
        if (!SecretKey.StartsWith("sb_secret_"))
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", SecretKey);
        return request;
    }

    public async Task UploadAsync(string path, Stream content, string? contentType)
    {
        using var request = NewRequest(HttpMethod.Post, $"{BaseUrl}/object/{Bucket}/{path}");
        request.Headers.Add("x-upsert", "false");
        request.Content = new StreamContent(content);
        request.Content.Headers.ContentType = new MediaTypeHeaderValue(
            string.IsNullOrWhiteSpace(contentType) ? "application/octet-stream" : contentType);

        using var response = await http.SendAsync(request);
        if (!response.IsSuccessStatusCode)
            throw new AppException(StatusCodes.Status502BadGateway,
                $"Could not store the CV file (storage said {(int)response.StatusCode}). Check that the \"{Bucket}\" bucket exists.");
    }

    // Link valid for 5 minutes
    public async Task<string> CreateSignedUrlAsync(string path)
    {
        using var request = NewRequest(HttpMethod.Post, $"{BaseUrl}/object/sign/{Bucket}/{path}");
        request.Content = JsonContent.Create(new { expiresIn = 300 });

        using var response = await http.SendAsync(request);
        if (!response.IsSuccessStatusCode)
            throw new AppException(StatusCodes.Status502BadGateway, "Could not create a download link for this CV.");

        var body = await response.Content.ReadFromJsonAsync<SignedUrlBody>();
        if (string.IsNullOrEmpty(body?.SignedUrl))
            throw new AppException(StatusCodes.Status502BadGateway, "Could not create a download link for this CV.");
        return $"{BaseUrl}{body.SignedUrl}";
    }

    private record SignedUrlBody([property: JsonPropertyName("signedURL")] string? SignedUrl);
}
