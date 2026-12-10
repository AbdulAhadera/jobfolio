// User.cs - USERS table. One row per Supabase Auth user (UserId = auth.users.id).
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("users")]
public class User
{
    [Key, Column("user_id"), DatabaseGenerated(DatabaseGeneratedOption.None)]
    public Guid UserId { get; set; }

    [Column("email")]
    public string Email { get; set; } = string.Empty;

    [Column("full_name")]
    public string FullName { get; set; } = string.Empty;

    [Column("role_id")]
    public short RoleId { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; }

    // Navigation
    public Role Role { get; set; } = null!;
    public StudentProfile? StudentProfile { get; set; }
    public EmployerProfile? EmployerProfile { get; set; }
}