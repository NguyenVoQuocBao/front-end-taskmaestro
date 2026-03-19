using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using TaskMaestro.Data;
using TaskMaestro.Models;

namespace TaskMaestro.Services
{
    /// <summary>
    /// Service để capture các activity logs - MVP version với direct database write
    /// </summary>
    public class ActivityCaptureService : IActivityCaptureService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<ActivityCaptureService> _logger;

        // Vietnamese description templates
        private static readonly Dictionary<string, string> DescriptionTemplates = new()
        {
            // Task activities
            { "task_created", "đã tạo nhiệm vụ" },
            { "task_updated", "đã cập nhật nhiệm vụ" },
            { "task_deleted", "đã xóa nhiệm vụ" },
            { "task_status_changed", "đã thay đổi trạng thái từ {oldValue} sang {newValue}" },
            
            // Project activities
            { "project_created", "đã tạo dự án" },
            { "project_updated", "đã cập nhật dự án" },
            { "project_archived", "đã lưu trữ dự án" },
            { "project_unarchived", "đã khôi phục dự án" },
            
            // Assignment activities
            { "assignment_created", "đã gán nhiệm vụ cho {assigneeName}" },
            { "assignment_accepted", "đã chấp nhận nhiệm vụ" },
            { "assignment_removed", "đã hủy gán nhiệm vụ" },
            
            // Comment activities
            { "comment_added", "đã thêm bình luận" },
            { "comment_edited", "đã chỉnh sửa bình luận" },
            { "comment_deleted", "đã xóa bình luận" }
        };

        public ActivityCaptureService(ApplicationDbContext context, ILogger<ActivityCaptureService> logger)
        {
            _context = context;
            _logger = logger;
        }

        #region Task Activities

        public async Task LogTaskCreatedAsync(Models.Task task, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "task_created",
                    entityType: "Task",
                    entityId: task.TaskId.ToString(),
                    projectId: task.ProjectId,
                    description: DescriptionTemplates["task_created"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log task created activity for TaskId: {TaskId}", task.TaskId);
                // Don't throw - activity logging failures should not impact primary operations
            }
        }

        public async Task LogTaskUpdatedAsync(Models.Task task, Dictionary<string, object> oldValues, 
            Dictionary<string, object> newValues, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "task_updated",
                    entityType: "Task",
                    entityId: task.TaskId.ToString(),
                    projectId: task.ProjectId,
                    description: DescriptionTemplates["task_updated"],
                    oldValues: oldValues,
                    newValues: newValues
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log task updated activity for TaskId: {TaskId}", task.TaskId);
            }
        }

        public async Task LogTaskDeletedAsync(Guid taskId, string taskTitle, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "task_deleted",
                    entityType: "Task",
                    entityId: taskId.ToString(),
                    projectId: null, // Will be resolved from task if needed
                    description: DescriptionTemplates["task_deleted"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log task deleted activity for TaskId: {TaskId}", taskId);
            }
        }

        public async Task LogTaskStatusChangedAsync(Guid taskId, string oldStatus, string newStatus, Guid userId)
        {
            try
            {
                var description = DescriptionTemplates["task_status_changed"]
                    .Replace("{oldValue}", oldStatus)
                    .Replace("{newValue}", newStatus);

                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "task_status_changed",
                    entityType: "Task",
                    entityId: taskId.ToString(),
                    projectId: null,
                    description: description,
                    oldValues: new Dictionary<string, object> { { "status", oldStatus } },
                    newValues: new Dictionary<string, object> { { "status", newStatus } }
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log task status changed activity for TaskId: {TaskId}", taskId);
            }
        }

        #endregion

        #region Project Activities

        public async Task LogProjectCreatedAsync(Project project, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "project_created",
                    entityType: "Project",
                    entityId: project.ProjectId.ToString(),
                    projectId: project.ProjectId,
                    description: DescriptionTemplates["project_created"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log project created activity for ProjectId: {ProjectId}", project.ProjectId);
            }
        }

        public async Task LogProjectUpdatedAsync(Project project, Dictionary<string, object> oldValues,
            Dictionary<string, object> newValues, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "project_updated",
                    entityType: "Project",
                    entityId: project.ProjectId.ToString(),
                    projectId: project.ProjectId,
                    description: DescriptionTemplates["project_updated"],
                    oldValues: oldValues,
                    newValues: newValues
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log project updated activity for ProjectId: {ProjectId}", project.ProjectId);
            }
        }

        public async Task LogProjectArchivedAsync(Guid projectId, string projectName, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "project_archived",
                    entityType: "Project",
                    entityId: projectId.ToString(),
                    projectId: projectId,
                    description: DescriptionTemplates["project_archived"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log project archived activity for ProjectId: {ProjectId}", projectId);
            }
        }

        public async Task LogProjectUnarchivedAsync(Guid projectId, string projectName, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "project_unarchived",
                    entityType: "Project",
                    entityId: projectId.ToString(),
                    projectId: projectId,
                    description: DescriptionTemplates["project_unarchived"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log project unarchived activity for ProjectId: {ProjectId}", projectId);
            }
        }

        #endregion

        #region Assignment Activities

        public async Task LogAssignmentCreatedAsync(Guid taskId, Guid assigneeId, Guid assignedBy)
        {
            try
            {
                // Get assignee name for description
                var assignee = await _context.Users.FindAsync(assigneeId);
                var assigneeName = assignee?.DisplayName ?? assignee?.FullName ?? "Unknown User";
                
                var description = DescriptionTemplates["assignment_created"]
                    .Replace("{assigneeName}", assigneeName);

                await CreateActivityLogAsync(
                    userId: assignedBy,
                    activityType: "assignment_created",
                    entityType: "Task",
                    entityId: taskId.ToString(),
                    projectId: null,
                    description: description
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log assignment created activity for TaskId: {TaskId}", taskId);
            }
        }

        public async Task LogAssignmentAcceptedAsync(Guid taskId, Guid assigneeId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: assigneeId,
                    activityType: "assignment_accepted",
                    entityType: "Task",
                    entityId: taskId.ToString(),
                    projectId: null,
                    description: DescriptionTemplates["assignment_accepted"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log assignment accepted activity for TaskId: {TaskId}", taskId);
            }
        }

        public async Task LogAssignmentRemovedAsync(Guid taskId, Guid assigneeId, Guid removedBy)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: removedBy,
                    activityType: "assignment_removed",
                    entityType: "Task",
                    entityId: taskId.ToString(),
                    projectId: null,
                    description: DescriptionTemplates["assignment_removed"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log assignment removed activity for TaskId: {TaskId}", taskId);
            }
        }

        #endregion

        #region Comment Activities

        public async Task LogCommentAddedAsync(Guid commentId, Guid taskId, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "comment_added",
                    entityType: "Comment",
                    entityId: commentId.ToString(),
                    projectId: null,
                    description: DescriptionTemplates["comment_added"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log comment added activity for CommentId: {CommentId}", commentId);
            }
        }

        public async Task LogCommentEditedAsync(Guid commentId, Guid taskId, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "comment_edited",
                    entityType: "Comment",
                    entityId: commentId.ToString(),
                    projectId: null,
                    description: DescriptionTemplates["comment_edited"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log comment edited activity for CommentId: {CommentId}", commentId);
            }
        }

        public async Task LogCommentDeletedAsync(Guid commentId, Guid taskId, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(
                    userId: userId,
                    activityType: "comment_deleted",
                    entityType: "Comment",
                    entityId: commentId.ToString(),
                    projectId: null,
                    description: DescriptionTemplates["comment_deleted"]
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log comment deleted activity for CommentId: {CommentId}", commentId);
            }
        }

        #endregion

        #region Private Helper Methods

        private async Task CreateActivityLogAsync(
            Guid userId,
            string activityType,
            string entityType,
            string entityId,
            Guid? projectId,
            string description,
            Dictionary<string, object>? oldValues = null,
            Dictionary<string, object>? newValues = null)
        {
            var activityLog = new ActivityLog
            {
                UserId = userId,
                ActivityType = activityType,
                EntityType = entityType,
                EntityId = entityId,
                ProjectId = projectId,
                Description = description,
                OldValues = oldValues != null ? JsonSerializer.Serialize(oldValues) : null,
                NewValues = newValues != null ? JsonSerializer.Serialize(newValues) : null,
                CreatedAt = DateTime.UtcNow
            };

            _context.ActivityLogs.Add(activityLog);
            await _context.SaveChangesAsync();
        }

        #endregion
    }
}