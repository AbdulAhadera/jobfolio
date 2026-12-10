// ApplicationStatus.cs - Role names, approval statuses and the application status workflow (BR-4).
// If a business rule about statuses changes, edit ONLY this file.
namespace backend.Common;

// Role names exactly as stored in the ROLES table
public static class RoleNames
{
    public const string Student = "Student";
    public const string Employer = "Employer";
    public const string Officer = "Placement Officer";
}

// Used by employer_profiles.status and internships.status (BR-7)
public static class ApprovalStatus
{
    public const string Pending = "Pending";
    public const string Approved = "Approved";
    public const string Rejected = "Rejected";
}

public static class ApplicationStatus
{
    public const string Submitted = "Submitted";
    public const string UnderReview = "Under Review";
    public const string Shortlisted = "Shortlisted";
    public const string InterviewScheduled = "Interview Scheduled";
    public const string Selected = "Selected";
    public const string Rejected = "Rejected";
    public const string Withdrawn = "Withdrawn";

    // BR-4: allowed next statuses. Empty list = final status.
    public static readonly IReadOnlyDictionary<string, string[]> Transitions = new Dictionary<string, string[]>
    {
        [Submitted] = [UnderReview, Rejected, Withdrawn],
        [UnderReview] = [Shortlisted, Rejected, Withdrawn],
        [Shortlisted] = [InterviewScheduled, Rejected, Withdrawn],
        [InterviewScheduled] = [Selected, Rejected, Withdrawn],
        [Selected] = [],
        [Rejected] = [],
        [Withdrawn] = [],
    };

    public static bool IsFinal(string status) => Transitions[status].Length == 0;

    // Students may only withdraw; employers may make every other change.
    public static bool CanChange(string from, string to, string role)
    {
        if (!Transitions.TryGetValue(from, out var next) || !next.Contains(to)) return false;
        return role == RoleNames.Student ? to == Withdrawn
             : role == RoleNames.Employer && to != Withdrawn;
    }
}   