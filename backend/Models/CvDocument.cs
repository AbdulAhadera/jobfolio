// CvDocument.cs - CV_DOCUMENTS table. Every upload is a new row; old versions are kept (BR-6).
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

[Table("cv_documents")]
public class CvDocument
{
    [Key, Column("cv_id")]
    public long CvId { get; set; }

    [Column("student_id")]
    public Guid StudentId { get; set; }

    [Column("file_name")]
    public string FileName { get; set; } = string.Empty;

    // Path inside Supabase Storage
    [Column("storage_path")]
    public string StoragePath { get; set; } = string.Empty;

    [Column("uploaded_at")]
    public DateTime UploadedAt { get; set; }

    // Navigation
    public StudentProfile Student { get; set; } = null!;
}