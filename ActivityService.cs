using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using TaskMaestro.Data;
using TaskMaestro.DTOs;

namespace TaskMaestro.Services
{
    /// <summary>
    /// Service để query activity logs - MVP version với basic functionality
    /// </summary>
    public class ActivityService : IActivityService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<ActivityService> _logger;

        public ActivityService(ApplicationDbContext context, ILogger<ActivityService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<PagedResult<ActivityLogDto>> GetActivitiesAsync(PaginationDto pagination, Guid? currentUserId = null)
        {
            pagination.Validate();

            try
            {
                var query = _context.ActivityLogs
                    .Include(a => a.User)
                    .Include(a => a.Project)
                    .AsQueryable();

                // Basic authorization: only show activities from projects user is member of
                if (currentUserId.HasValue)
                {
                    var userProjectIds = await _context.ProjectMembers
                        .Where(pm => pm.UserId == currentUserId.Value && pm.RemovedAt == null)
                        .Select(pm => pm.ProjectId)
                        .ToListAsync();

                    query = query.Where(a => a.ProjectId == null || userProjectIds.Contains(a.ProjectId.Value));
                }

                // Order by CreatedAt DESC (most recent first)
                query = query.OrderByDescending(a => a.CreatedAt);

                // Get total count
                var totalCount = await query.CountAsync();

                // Apply pagination
                var activities = await query
                    .Skip((pagination.Page - 1) * pagination.PageSize)
                    .Take(pagination.PageSize)
                    .ToListAsync();

                // Convert to DTOs
                var activityDtos = activities.Select(MapToDto).ToList();

                return PagedResult<ActivityLogDto>.Create(activityDtos, totalCount, pagination.Page, pagination.PageSize);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting activities for user {UserId}", currentUserId);
                throw;
            }
        }
        public async Task<PagedResult<ActivityLogDto>> GetTaskActivitiesAsync(Guid taskId, PaginationDto pagination, Guid? currentUserId = null)
        {
            pagination.Validate();

            try
            {
                // Check if user has access to this task's project
                var task = await _context.Tasks.FindAsync(taskId);
                if (task == null)
                {
                    return PagedResult<ActivityLogDto>.Create(new List<ActivityLogDto>(), 0, pagination.Page, pagination.PageSize);
                }

                if (currentUserId.HasValue && !await HasProjectAccessAsync(task.ProjectId, currentUserId.Value))
                {
                    throw new UnauthorizedAccessException("User does not have access to this task's project");
                }

                var query = _context.ActivityLogs
                    .Include(a => a.User)
                    .Include(a => a.Project)
                    .Where(a => a.EntityType == "Task" && a.EntityId == taskId.ToString())
                    .OrderByDescending(a => a.CreatedAt);

                var totalCount = await query.CountAsync();

                var activities = await query
                    .Skip((pagination.Page - 1) * pagination.PageSize)
                    .Take(pagination.PageSize)
                    .ToListAsync();

                var activityDtos = activities.Select(MapToDto).ToList();

                return PagedResult<ActivityLogDto>.Create(activityDtos, totalCount, pagination.Page, pagination.PageSize);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting task activities for TaskId {TaskId}", taskId);
                throw;
            }
        }

        public async Task<PagedResult<ActivityLogDto>> GetProjectActivitiesAsync(Guid projectId, PaginationDto pagination, Guid? currentUserId = null)
        {
            pagination.Validate();

            try
            {
                // Check if user has access to this project
                if (currentUserId.HasValue && !await HasProjectAccessAsync(projectId, currentUserId.Value))
                {
                    throw new UnauthorizedAccessException("User does not have access to this project");
                }

                var query = _context.ActivityLogs
                    .Include(a => a.User)
                    .Include(a => a.Project)
                    .Where(a => a.ProjectId == projectId)
                    .OrderByDescending(a => a.CreatedAt);

                var totalCount = await query.CountAsync();

                var activities = await query
                    .Skip((pagination.Page - 1) * pagination.PageSize)
                    .Take(pagination.PageSize)
                    .ToListAsync();

                var activityDtos = activities.Select(MapToDto).ToList();

                return PagedResult<ActivityLogDto>.Create(activityDtos, totalCount, pagination.Page, pagination.PageSize);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting project activities for ProjectId {ProjectId}", projectId);
                throw;
            }
        }
        #region Private Helper Methods

        private async Task<bool> HasProjectAccessAsync(Guid projectId, Guid userId)
        {
            // Check if user is member of the project
            var isMember = await _context.ProjectMembers
                .AnyAsync(pm => pm.ProjectId == projectId && pm.UserId == userId && pm.RemovedAt == null);

            if (isMember) return true;

            // Check if user is admin
            var user = await _context.Users.FindAsync(userId);
            return user?.Role == "admin";
        }

        private ActivityLogDto MapToDto(Models.ActivityLog activity)
        {
            return new ActivityLogDto
            {
                ActivityLogId = activity.ActivityLogId,
                UserId = activity.UserId,
                UserName = activity.User?.DisplayName ?? activity.User?.FullName ?? "System",
                ActivityType = activity.ActivityType,
                EntityType = activity.EntityType,
                EntityId = activity.EntityId,
                EntityName = GetEntityName(activity),
                ProjectId = activity.ProjectId,
                ProjectName = activity.Project?.Name,
                Description = activity.Description,
                OldValues = ParseJsonValues(activity.OldValues),
                NewValues = ParseJsonValues(activity.NewValues),
                CreatedAt = activity.CreatedAt,
                RelativeTime = GetRelativeTime(activity.CreatedAt)
            };
        }

        private string GetEntityName(Models.ActivityLog activity)
        {
            // For MVP, return simple entity name
            // In full version, this would query the actual entity to get its name
            return activity.EntityType switch
            {
                "Task" => "Task", // Could query Tasks table to get actual title
                "Project" => activity.Project?.Name ?? "Project",
                "Comment" => "Comment",
                _ => activity.EntityType
            };
        }

        private Dictionary<string, object>? ParseJsonValues(string? jsonString)
        {
            if (string.IsNullOrEmpty(jsonString)) return null;

            try
            {
                return JsonSerializer.Deserialize<Dictionary<string, object>>(jsonString);
            }
            catch
            {
                return null;
            }
        }

        private string GetRelativeTime(DateTime createdAt)
        {
            var timeSpan = DateTime.UtcNow - createdAt;

            return timeSpan.TotalMinutes switch
            {
                < 1 => "vừa xong",
                < 60 => $"{(int)timeSpan.TotalMinutes} phút trước",
                < 1440 => $"{(int)timeSpan.TotalHours} giờ trước",
                < 43200 => $"{(int)timeSpan.TotalDays} ngày trước",
                _ => createdAt.ToString("dd/MM/yyyy")
            };
        }

        #endregion
    }
}