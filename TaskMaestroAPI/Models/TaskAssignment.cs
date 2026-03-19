using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TaskMaestroAPI.Models
{
    [Table("TaskAssignments")]
    public class TaskAssignment
    {
        [Key]
        public Guid TaskAssignmentId { get; set; }

        [Required]
        public Guid TaskId { get; set; }

        [Required]
        public Guid AssigneeUserId { get; set; }

        public Guid? AssignedBy { get; set; }

        public DateTime AssignedAt { get; set; } = DateTime.UtcNow;

        public DateTime? AcceptedAt { get; set; }

        public DateTime? ConfirmedAt { get; set; }

        public Guid? ConfirmedBy { get; set; }

        // Navigation properties
        [ForeignKey("TaskId")]
        public virtual Task Task { get; set; } = null!;

        [ForeignKey("AssigneeUserId")]
        public virtual User Assignee { get; set; } = null!;

        [ForeignKey("AssignedBy")]
        public virtual User? Assigner { get; set; }

        [ForeignKey("ConfirmedBy")]
        public virtual User? Confirmer { get; set; }
    }
}