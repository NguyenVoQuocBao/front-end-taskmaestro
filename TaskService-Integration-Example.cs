// TaskService.cs - Integration Example
// Ví dụ cách tích hợp ActivityCaptureService vào TaskService hiện tại

using TaskMaestro.Services;
using TaskMaestro.Data;
using TaskMaestro.DTOs;
using TaskMaestro.Models;

namespace TaskMaestro.Services
{
    public class TaskService
    {
        private readonly ApplicationDbContext _context;
        private readonly IActivityCaptureService _activityCapture; // THÊM DÒNG NÀY

        public TaskService(ApplicationDbContext context, IActivityCaptureService activityCapture) // UPDATE CONSTRUCTOR
        {
            _context = context;
            _activityCapture = activityCapture; // THÊM DÒNG NÀY
        }

        // Ví dụ: CreateTaskAsync method
        public async Task<Models.Task> CreateTaskAsync(CreateTaskDto dto, Guid createdBy)
        {
            var task = new Models.Task
            {
                TaskId = Guid.NewGuid(),
                Title = dto.Title,
                Description = dto.Description,
                Priority = dto.Priority,
                Status = "Pending",
                ProjectId = dto.ProjectId,
                CreatedBy = createdBy,
                CreatedAt = DateTime.UtcNow
                // ... other properties
            };
            
            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();
            
            // THÊM DÒNG NÀY - Log activity
            await _activityCapture.LogTaskCreatedAsync(task, createdBy);
            
            return task;
        }

        // Ví dụ: UpdateTaskAsync method
        public async Task<Models.Task> UpdateTaskAsync(Guid taskId, UpdateTaskDto dto, Guid updatedBy)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null) throw new NotFoundException("Task not found");
            
            // THÊM - Capture old values
            var oldValues = new Dictionary<string, object>
            {
                { "title", task.Title },
                { "description", task.Description ?? "" },
                { "priority", task.Priority },
                { "status", task.Status }
            };
            
            // Update task
            task.Title = dto.Title;
            task.Description = dto.Description;
            task.Priority = dto.Priority;
            task.UpdatedAt = DateTime.UtcNow;
            task.UpdatedBy = updatedBy;
            
            await _context.SaveChangesAsync();
            
            // THÊM - Capture new values
            var newValues = new Dictionary<string, object>
            {
                { "title", task.Title },
                { "description", task.Description ?? "" },
                { "priority", task.Priority },
                { "status", task.Status }
            };
            
            // THÊM DÒNG NÀY - Log activity
            await _activityCapture.LogTaskUpdatedAsync(task, oldValues, newValues, updatedBy);
            
            return task;
        }

        // Ví dụ: UpdateTaskStatusAsync method
        public async Task<Models.Task> UpdateTaskStatusAsync(Guid taskId, string newStatus, Guid updatedBy)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null) throw new NotFoundException("Task not found");
            
            var oldStatus = task.Status; // THÊM - Capture old status
            
            task.Status = newStatus;
            task.UpdatedAt = DateTime.UtcNow;
            task.UpdatedBy = updatedBy;
            
            await _context.SaveChangesAsync();
            
            // THÊM DÒNG NÀY - Log status change
            await _activityCapture.LogTaskStatusChangedAsync(taskId, oldStatus, newStatus, updatedBy);
            
            return task;
        }

        // Ví dụ: DeleteTaskAsync method
        public async Task DeleteTaskAsync(Guid taskId, Guid deletedBy)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null) throw new NotFoundException("Task not found");
            
            var taskTitle = task.Title; // THÊM - Capture title before delete
            
            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();
            
            // THÊM DÒNG NÀY - Log deletion
            await _activityCapture.LogTaskDeletedAsync(taskId, taskTitle, deletedBy);
        }

        // Ví dụ: AcceptTaskAsync method (nếu có)
        public async Task<Models.Task> AcceptTaskAsync(Guid taskId, Guid acceptedBy)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null) throw new NotFoundException("Task not found");
            
            task.AcceptedAt = DateTime.UtcNow;
            task.AcceptedBy = acceptedBy;
            task.Status = "InProgress";
            
            await _context.SaveChangesAsync();
            
            // THÊM DÒNG NÀY - Log assignment acceptance
            await _activityCapture.LogAssignmentAcceptedAsync(taskId, acceptedBy);
            
            return task;
        }
    }
}