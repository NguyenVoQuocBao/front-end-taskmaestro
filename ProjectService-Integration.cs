// Thêm vào ProjectService hoặc ProjectsController để integrate activity logging

using TaskMaestro.Services;

namespace TaskMaestro.Services
{
    public class ProjectService
    {
        private readonly ApplicationDbContext _context;
        private readonly IActivityCaptureService _activityCapture;
        private readonly ILogger<ProjectService> _logger;

        public ProjectService(
            ApplicationDbContext context, 
            IActivityCaptureService activityCapture,
            ILogger<ProjectService> logger)
        {
            _context = context;
            _activityCapture = activityCapture;
            _logger = logger;
        }

        // Example: Project Creation với Activity Logging
        public async Task<Project> CreateProjectAsync(CreateProjectRequest request, Guid userId)
        {
            var project = new Project
            {
                ProjectId = Guid.NewGuid(),
                Code = request.Code,
                Name = request.Name,
                Description = request.Description,
                CreatedBy = userId,
                ManagerUserId = request.ManagerUserId ?? userId,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                IsArchived = false,
                CreatedAt = DateTime.UtcNow
            };

            _context.Projects.Add(project);
            await _context.SaveChangesAsync();

            // Log activity AFTER successful project creation
            try
            {
                await _activityCapture.LogProjectCreatedAsync(project, userId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log project creation activity for ProjectId: {ProjectId}", project.ProjectId);
            }

            return project;
        }

        // Example: Project Update với Activity Logging
        public async Task<Project> UpdateProjectAsync(Guid projectId, UpdateProjectRequest request, Guid userId)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null)
                throw new NotFoundException("Project not found");

            // Capture old values for activity logging
            var oldValues = new Dictionary<string, object>();
            var newValues = new Dictionary<string, object>();

            if (project.Name != request.Name)
            {
                oldValues["name"] = project.Name;
                newValues["name"] = request.Name;
                project.Name = request.Name;
            }

            if (project.Description != request.Description)
            {
                oldValues["description"] = project.Description ?? "";
                newValues["description"] = request.Description ?? "";
                project.Description = request.Description;
            }

            if (project.ManagerUserId != request.ManagerUserId)
            {
                oldValues["managerId"] = project.ManagerUserId?.ToString() ?? "";
                newValues["managerId"] = request.ManagerUserId?.ToString() ?? "";
                project.ManagerUserId = request.ManagerUserId;
            }

            if (project.StartDate != request.StartDate)
            {
                oldValues["startDate"] = project.StartDate?.ToString("yyyy-MM-dd") ?? "";
                newValues["startDate"] = request.StartDate?.ToString("yyyy-MM-dd") ?? "";
                project.StartDate = request.StartDate;
            }

            if (project.EndDate != request.EndDate)
            {
                oldValues["endDate"] = project.EndDate?.ToString("yyyy-MM-dd") ?? "";
                newValues["endDate"] = request.EndDate?.ToString("yyyy-MM-dd") ?? "";
                project.EndDate = request.EndDate;
            }

            project.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Log activity AFTER successful update (only if there were changes)
            if (oldValues.Any())
            {
                try
                {
                    await _activityCapture.LogProjectUpdatedAsync(project, oldValues, newValues, userId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to log project update activity for ProjectId: {ProjectId}", project.ProjectId);
                }
            }

            return project;
        }

        // Example: Project Archive với Activity Logging
        public async Task<Project> ArchiveProjectAsync(Guid projectId, Guid userId)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null)
                throw new NotFoundException("Project not found");

            project.IsArchived = true;
            project.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Log archive activity
            try
            {
                await _activityCapture.LogProjectArchivedAsync(projectId, project.Name, userId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log project archive activity for ProjectId: {ProjectId}", projectId);
            }

            return project;
        }

        // Example: Project Unarchive với Activity Logging
        public async Task<Project> UnarchiveProjectAsync(Guid projectId, Guid userId)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null)
                throw new NotFoundException("Project not found");

            project.IsArchived = false;
            project.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Log unarchive activity
            try
            {
                await _activityCapture.LogProjectUnarchivedAsync(projectId, project.Name, userId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to log project unarchive activity for ProjectId: {ProjectId}", projectId);
            }

            return project;
        }
    }
}