using TaskMaestro.Models;

namespace TaskMaestro.Services
{
    /// <summary>
    /// Interface cho Activity Capture Service - MVP version với core methods
    /// </summary>
    public interface IActivityCaptureService
    {
        // Task Activities
        Task LogTaskCreatedAsync(Models.Task task, Guid userId);
        Task LogTaskUpdatedAsync(Models.Task task, Dictionary<string, object> oldValues, 
            Dictionary<string, object> newValues, Guid userId);
        Task LogTaskDeletedAsync(Guid taskId, string taskTitle, Guid userId);
        Task LogTaskStatusChangedAsync(Guid taskId, string oldStatus, string newStatus, Guid userId);

        // Project Activities  
        Task LogProjectCreatedAsync(Project project, Guid userId);
        Task LogProjectUpdatedAsync(Project project, Dictionary<string, object> oldValues,
            Dictionary<string, object> newValues, Guid userId);
        Task LogProjectArchivedAsync(Guid projectId, string projectName, Guid userId);
        Task LogProjectUnarchivedAsync(Guid projectId, string projectName, Guid userId);

        // Assignment Activities
        Task LogAssignmentCreatedAsync(Guid taskId, Guid assigneeId, Guid assignedBy);
        Task LogAssignmentAcceptedAsync(Guid taskId, Guid assigneeId);
        Task LogAssignmentRemovedAsync(Guid taskId, Guid assigneeId, Guid removedBy);

        // Comment Activities
        Task LogCommentAddedAsync(Guid commentId, Guid taskId, Guid userId);
        Task LogCommentEditedAsync(Guid commentId, Guid taskId, Guid userId);
        Task LogCommentDeletedAsync(Guid commentId, Guid taskId, Guid userId);
    }
}