// Services/ActivityCaptureService.cs
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using TaskMaestro.Data;
using TaskMaestro.Models;

namespace TaskMaestro.Services
{
    public class ActivityCaptureService : IActivityCaptureService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<ActivityCaptureService> _logger;

        private static readonly Dictionary<string, string> DescriptionTemplates = new()
        {
            { "task_created", "đã tạo nhiệm vụ" },
            { "task_updated", "đã cập nhật nhiệm vụ" },
            { "task_deleted", "đã xóa nhiệm vụ" },
            { "task_status_changed", "đã thay đổi trạng thái từ {oldValue} sang {newValue}" },
            { "project_created", "đã tạo dự án" },
            { "project_updated", "đã cập nhật dự án" },
            { "project_archived", "đã lưu trữ dự án" },
            { "project_unarchived", "đã khôi phục dự án" },
            { "assignment_created", "đã gán nhiệm vụ cho {assigneeName}" },
            { "assignment_accepted", "đã chấp nhận nhiệm vụ" },
            { "assignment_removed", "đã hủy gán nhiệm vụ" },
            { "comment_added", "đã thêm bình luận" },
            { "comment_edited", "đã chỉnh sửa bình luận" },
            { "comment_deleted", "đã xóa bình luận" }
        };

        public ActivityCaptureService(ApplicationDbContext context, ILogger<ActivityCaptureService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task LogTaskCreatedAsync(Models.Task task, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(userId, "task_created", "Task", task.TaskId.ToString(), 
                    task.ProjectId, DescriptionTemplates["task_created"]);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log task created activity for TaskId: {TaskId}", task.TaskId);
            }
        }

        public async Task LogTaskUpdatedAsync(Models.Task task, Dictionary<string, object> oldValues, 
            Dictionary<string, object> newValues, Guid userId)
        {
            try
            {
                await CreateActivityLogAsync(userId, "task_updated", "Task", task.TaskId.ToString(),
                    task.ProjectId, DescriptionTemplates["task_updated"], oldValues, newValues);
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
                await CreateActivityLogAsync(userId, "task_deleted", "Task", taskId.ToString(),
                    null, DescriptionTemplates["task_deleted"]);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log task deleted activity for TaskId: {TaskId}", taskId);
            }
        }