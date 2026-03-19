using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TaskMaestro.Models
{
    /// <summary>
    /// Entity model cho Activity Logs - theo dõi các hoạt động của user trong hệ thống
    /// </summary>
    public class ActivityLog
    {
        [Key]
        public long ActivityLogId { get; set; }

        /// <summary>
        /// User thực hiện hành động (nullable cho system actions)
        /// </summary>
        public Guid? UserId { get; set; }

        /// <summary>
        /// Loại hoạt động (task_created, task_updated, project_created, etc.)
        /// </summary>
        [Required]
        [MaxLength(50)]
        public string ActivityType { get; set; } = string.Empty;

        /// <summary>
        /// Loại entity bị ảnh hưởng (Task, Project, Comment, etc.)
        /// </summary>
        [Required]
        [MaxLength(50)]
        public string EntityType { get; set; } = string.Empty;

        /// <summary>
        /// ID của entity bị ảnh hưởng (stored as string for flexibility)
        /// </summary>
        [Required]
        [MaxLength(50)]
        public string EntityId { get; set; } = string.Empty;

        /// <summary>
        /// Project liên quan (for filtering and access control)
        /// </summary>
        public Guid? ProjectId { get; set; }

        /// <summary>
        /// Mô tả hoạt động bằng tiếng Việt
        /// </summary>
        [Required]
        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        /// <summary>
        /// Giá trị cũ (JSON format) cho update operations
        /// </summary>
        public string? OldValues { get; set; }

        /// <summary>
        /// Giá trị mới (JSON format) cho update operations
        /// </summary>
        public string? NewValues { get; set; }

        /// <summary>
        /// Thời gian tạo activity (UTC)
        /// </summary>
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        [ForeignKey("UserId")]
        public virtual User? User { get; set; }

        [ForeignKey("ProjectId")]
        public virtual Project? Project { get; set; }
    }
}