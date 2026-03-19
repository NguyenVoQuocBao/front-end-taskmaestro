// Thêm vào TaskService hoặc TasksController để integrate activity logging

using TaskMaestro.Services;

namespace TaskMaestro.Services
{
    public class TaskService
    {
        private readonly ApplicationDbContext _context;
        private readonly IActivityCaptureService _activityCapture;
        private readonly ILogger<TaskService> _logger;

        public TaskService(
            ApplicationDbContext context, 
            IActivityCaptureService activityCapture,
            ILogger<TaskService> logger)
        {
            _context = context;
            _activityCapture = activityCapture;
            _logger = logger;
        }

        // Example: Task Creation với Activity Logging
        public async Task<Models.Task> CreateTaskAsync(CreateTaskRequest request, Guid userId)
        {
            var task = new Models.Task
            {
                TaskId = Guid.NewGuid(),
                ProjectId = request.ProjectId,
                Title = request.Title,
                Description = request.Description,
                Priority = request.Priority,
                Status = "Pending",
                DueDate = request.DueDate,
                EstimatedHours = request.EstimatedHours,
                IsLocked = false,
                CreatedBy = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            // Log activity AFTER successful task creation
            try
            {
                await _activityCapture.LogTaskCreatedAsync(task, userId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log task creation activity for TaskId: {TaskId}", task.TaskId);
                // Don't throw - primary operation succeeded
            }

            return task;
        }

        // Example: Task Update với Activity Logging
        public async Task<Models.Task> UpdateTaskAsync(Guid taskId, UpdateTaskRequest request, Guid userId)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null)
                throw new NotFoundException("Task not found");

            // Capture old values for activity logging
            var oldValues = new Dictionary<string, object>();
            var newValues = new Dictionary<string, object>();

            if (task.Title != request.Title)
            {
                oldValues["title"] = task.Title;
                newValues["title"] = request.Title;
                task.Title = request.Title;
            }

            if (task.Description != request.Description)
            {
                oldValues["description"] = task.Description ?? "";
                newValues["description"] = request.Description ?? "";
                task.Description = request.Description;
            }

            if (task.Priority != request.Priority)
            {
                oldValues["priority"] = task.Priority;
                newValues["priority"] = request.Priority;
                task.Priority = request.Priority;
            }

            if (task.DueDate != request.DueDate)
            {
                oldValues["dueDate"] = task.DueDate?.ToString("yyyy-MM-dd") ?? "";
                newValues["dueDate"] = request.DueDate?.ToString("yyyy-MM-dd") ?? "";
                task.DueDate = request.DueDate;
            }

            if (task.EstimatedHours != request.EstimatedHours)
            {
                oldValues["estimatedHours"] = task.EstimatedHours ?? 0;
                newValues["estimatedHours"] = request.EstimatedHours ?? 0;
                task.EstimatedHours = request.EstimatedHours;
            }

            task.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Log activity AFTER successful update (only if there were changes)
            if (oldValues.Any())
            {
                try
                {
                    await _activityCapture.LogTaskUpdatedAsync(task, oldValues, newValues, userId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to log task update activity for TaskId: {TaskId}", task.TaskId);
                }
            }

            return task;
        }

        // Example: Task Status Change với Activity Logging
        public async Task<Models.Task> ChangeTaskStatusAsync(Guid taskId, string newStatus, Guid userId)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null)
                throw new NotFoundException("Task not found");

            var oldStatus = task.Status;
            task.Status = newStatus;
            task.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Log status change activity
            try
            {
                await _activityCapture.LogTaskStatusChangedAsync(taskId, oldStatus, newStatus, userId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log task status change activity for TaskId: {TaskId}", taskId);
            }

            return task;
        }
    }
}