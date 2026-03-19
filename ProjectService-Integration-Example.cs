// ProjectService.cs - Integration Example
// Ví dụ cách tích hợp ActivityCaptureService vào ProjectService hiện tại

using TaskMaestro.Services;
using TaskMaestro.Data;
using TaskMaestro.DTOs;
using TaskMaestro.Models;

namespace TaskMaestro.Services
{
    public class ProjectService
    {
        private readonly ApplicationDbContext _context;
        private readonly IActivityCaptureService _activityCapture; // THÊM DÒNG NÀY

        public ProjectService(ApplicationDbContext context, IActivityCaptureService activityCapture) // UPDATE CONSTRUCTOR
        {
            _context = context;
            _activityCapture = activityCapture; // THÊM DÒNG NÀY
        }

        // Ví dụ: CreateProjectAsync method
        public async Task<Project> CreateProjectAsync(CreateProjectDto dto, Guid createdBy)
        {
            var project = new Project
            {
                ProjectId = Guid.NewGuid(),
                Name = dto.Name,
                Description = dto.Description,
                Code = dto.Code,
                CreatedBy = createdBy,
                CreatedAt = DateTime.UtcNow
                // ... other properties
            };
            
            _context.Projects.Add(project);
            await _context.SaveChangesAsync();
            
            // THÊM DÒNG NÀY - Log activity
            await _activityCapture.LogProjectCreatedAsync(project, createdBy);
            
            return project;
        }

        // Ví dụ: UpdateProjectAsync method
        public async Task<Project> UpdateProjectAsync(Guid projectId, UpdateProjectDto dto, Guid updatedBy)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null) throw new NotFoundException("Project not found");
            
            // THÊM - Capture old values
            var oldValues = new Dictionary<string, object>
            {
                { "name", project.Name },
                { "description", project.Description ?? "" },
                { "code", project.Code }
            };
            
            // Update project
            project.Name = dto.Name;
            project.Description = dto.Description;
            project.Code = dto.Code;
            project.UpdatedAt = DateTime.UtcNow;
            project.UpdatedBy = updatedBy;
            
            await _context.SaveChangesAsync();
            
            // THÊM - Capture new values
            var newValues = new Dictionary<string, object>
            {
                { "name", project.Name },
                { "description", project.Description ?? "" },
                { "code", project.Code }
            };
            
            // THÊM DÒNG NÀY - Log activity
            await _activityCapture.LogProjectUpdatedAsync(project, oldValues, newValues, updatedBy);
            
            return project;
        }

        // Ví dụ: ArchiveProjectAsync method
        public async Task<Project> ArchiveProjectAsync(Guid projectId, Guid archivedBy)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null) throw new NotFoundException("Project not found");
            
            project.IsArchived = true;
            project.ArchivedAt = DateTime.UtcNow;
            project.ArchivedBy = archivedBy;
            
            await _context.SaveChangesAsync();
            
            // THÊM DÒNG NÀY - Log archival
            await _activityCapture.LogProjectArchivedAsync(projectId, project.Name, archivedBy);
            
            return project;
        }

        // Ví dụ: UnarchiveProjectAsync method
        public async Task<Project> UnarchiveProjectAsync(Guid projectId, Guid unarchivedBy)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null) throw new NotFoundException("Project not found");
            
            project.IsArchived = false;
            project.ArchivedAt = null;
            project.ArchivedBy = null;
            
            await _context.SaveChangesAsync();
            
            // THÊM DÒNG NÀY - Log unarchival
            await _activityCapture.LogProjectUnarchivedAsync(projectId, project.Name, unarchivedBy);
            
            return project;
        }

        // Ví dụ: AddProjectMemberAsync method
        public async Task<ProjectMember> AddProjectMemberAsync(Guid projectId, Guid userId, string role, Guid addedBy)
        {
            var member = new ProjectMember
            {
                ProjectId = projectId,
                UserId = userId,
                Role = role,
                AddedAt = DateTime.UtcNow,
                AddedBy = addedBy
            };
            
            _context.ProjectMembers.Add(member);
            await _context.SaveChangesAsync();
            
            // THÊM DÒNG NÀY - Log member addition (có thể tạo method mới trong IActivityCaptureService)
            // await _activityCapture.LogProjectMemberAddedAsync(projectId, userId, role, addedBy);
            
            return member;
        }
    }
}