using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TaskMaestroAPI.Models
{
    [Table("ActivityLogs")]
    public class ActivityLog
    {
        [Key]
        public long ActivityLogId { get; set; }

        public Guid? UserId { get; set; }

        [StringLength(100)]
        public string? UserName { get; set; }

        [Required]
        [StringLength(50)]
        public string ActivityType { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string EntityType { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string EntityId { get; set; } = string.Empty;

        [StringLength(200)]
        public string? EntityName { get; set; }

        public Guid? ProjectId { get; set; }

        [StringLength(200)]
        public string? ProjectName { get; set; }

        [Required]
        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        [Column(TypeName = "nvarchar(max)")]
        public string? OldValues { get; set; }

        [Column(TypeName = "nvarchar(max)")]
        public string? NewValues { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        [ForeignKey("UserId")]
        public virtual User? User { get; set; }

        [ForeignKey("ProjectId")]
        public virtual Project? Project { get; set; }
    }
}