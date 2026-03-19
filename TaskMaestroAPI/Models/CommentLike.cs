using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TaskMaestroAPI.Models
{
    [Table("CommentLikes")]
    public class CommentLike
    {
        [Key]
        public Guid CommentLikeId { get; set; }

        [Required]
        public Guid CommentId { get; set; }

        [Required]
        public Guid UserId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        [ForeignKey("CommentId")]
        public virtual TaskComment Comment { get; set; } = null!;

        [ForeignKey("UserId")]
        public virtual User User { get; set; } = null!;
    }
}