// AppDbContext.cs - EF Core gateway to the Supabase (PostgreSQL) database.
// Table/column names come from the [Table]/[Column] attributes in Models/.
// Here we only describe relationships, unique indexes and database defaults.
// The schema was created by our SQL script, so we do NOT use EF migrations.
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<User> Users => Set<User>();
    public DbSet<StudentProfile> StudentProfiles => Set<StudentProfile>();
    public DbSet<EmployerProfile> EmployerProfiles => Set<EmployerProfile>();
    public DbSet<Internship> Internships => Set<Internship>();
    public DbSet<CvDocument> CvDocuments => Set<CvDocument>();
    public DbSet<Application> Applications => Set<Application>();
    public DbSet<ApplicationStatusHistory> ApplicationStatusHistory => Set<ApplicationStatusHistory>();
    public DbSet<Interview> Interviews => Set<Interview>();
    public DbSet<Notification> Notifications => Set<Notification>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        // USERS
        b.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.HasOne(u => u.Role).WithMany().HasForeignKey(u => u.RoleId);
            e.Property(u => u.CreatedAt).HasDefaultValueSql("now()");
        });

        // STUDENT_PROFILES (1:1 with users; has many CVs; points to one current CV)
        b.Entity<StudentProfile>(e =>
        {
            e.HasOne(s => s.User).WithOne(u => u.StudentProfile).HasForeignKey<StudentProfile>(s => s.UserId);
            e.HasIndex(s => s.EnrollmentNo).IsUnique();
            e.HasMany(s => s.CvDocuments).WithOne(c => c.Student).HasForeignKey(c => c.StudentId);
            e.HasOne(s => s.CurrentCv).WithMany().HasForeignKey(s => s.CurrentCvId).OnDelete(DeleteBehavior.SetNull);
        });

        // EMPLOYER_PROFILES (1:1 with users; has many postings)
        b.Entity<EmployerProfile>(e =>
        {
            e.HasOne(p => p.User).WithOne(u => u.EmployerProfile).HasForeignKey<EmployerProfile>(p => p.UserId);
            e.HasMany(p => p.Internships).WithOne(i => i.Employer).HasForeignKey(i => i.EmployerId);
        });

        // CV_DOCUMENTS
        b.Entity<CvDocument>(e =>
        {
            e.HasIndex(c => c.StoragePath).IsUnique();
            e.Property(c => c.UploadedAt).HasDefaultValueSql("now()");
        });

        // INTERNSHIPS
        b.Entity<Internship>(e =>
        {
            e.Property(i => i.CreatedAt).HasDefaultValueSql("now()");
            e.HasMany(i => i.Applications).WithOne(a => a.Internship).HasForeignKey(a => a.InternshipId);
        });

        // APPLICATIONS (BR-1: one application per student per internship)
        b.Entity<Application>(e =>
        {
            e.HasIndex(a => new { a.InternshipId, a.StudentId }).IsUnique();
            e.HasOne(a => a.Student).WithMany(s => s.Applications).HasForeignKey(a => a.StudentId);
            e.HasOne(a => a.Cv).WithMany().HasForeignKey(a => a.CvId);
            e.Property(a => a.ProfileSnapshot).HasColumnType("jsonb");
            e.Property(a => a.AppliedAt).HasDefaultValueSql("now()");
            e.HasMany(a => a.History).WithOne(h => h.Application).HasForeignKey(h => h.ApplicationId);
            e.HasMany(a => a.Interviews).WithOne(i => i.Application).HasForeignKey(i => i.ApplicationId);
        });

        // APPLICATION_STATUS_HISTORY
        b.Entity<ApplicationStatusHistory>(e =>
        {
            e.HasOne(h => h.ChangedByUser).WithMany().HasForeignKey(h => h.ChangedBy);
            e.Property(h => h.ChangedAt).HasDefaultValueSql("now()");
        });

        // INTERVIEWS (scheduled_by -> users, no navigation needed)
        b.Entity<Interview>(e =>
        {
            e.HasOne<User>().WithMany().HasForeignKey(i => i.ScheduledBy);
        });

        // NOTIFICATIONS
        b.Entity<Notification>(e =>
        {
            e.HasOne(n => n.User).WithMany().HasForeignKey(n => n.UserId);
            e.HasOne(n => n.Application).WithMany().HasForeignKey(n => n.ApplicationId).OnDelete(DeleteBehavior.SetNull);
            e.Property(n => n.CreatedAt).HasDefaultValueSql("now()");
        });
    }
}