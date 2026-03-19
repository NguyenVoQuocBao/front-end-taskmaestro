// Services/ActivityService.cs
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using TaskMaestro.Data;
using TaskMaestro.DTOs;

namespace TaskMaestro.Services
{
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
                var query = _context.ActivityLogs.Include(a => a.User).Include(a => a.Project).AsQueryable();

                if (currentUserId.HasValue)
                {
                    var userProjectIds = await _context.ProjectMembers
                        .Where(pm => pm.UserId == currentUserId.Value && pm.RemovedAt == null)
                        .Select(pm => pm.ProjectId).ToListAsync();
                    query = query.Where(a => a.ProjectId == null || userProjectIds.Contains(a.ProjectId.Value));
                }

                query = query.OrderByDescending(a => a.CreatedAt);
                var totalCount = await query.CountAsync();
                var activities = await query.Skip((pagination.Page - 1) * pagination.PageSize)
                    .Take(pagination.PageSize).ToListAsync();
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
                var task = await _context.Tasks.FindAsync(taskId);
                if (task == null)
                    return PagedResult<ActivityLogDto>.Create(new List<ActivityLogDto>(), 0, pagination.Page, pagination.PageSize);

                if (currentUserId.HasValue && !await HasProjectAccessAsync(task.ProjectId, currentUserId.Value))
                    throw new UnauthorizedAccessException("User does not have access to this task's project");

                var query = _context.ActivityLogs.Include(a => a.User).Include(a => a.Project)
                    .Where(a => a.EntityType == "Task" && a.EntityId == taskId.ToString())
                    .OrderByDescending(a => a.CreatedAt);

                var totalCount = await query.CountAsync();
                var activities = await query.Skip((pagination.Page - 1) * pagination.PageSize)
                    .Take(pagination.PageSize).ToListAsync();
                var activityDtos = activities.Select(MapToDto).ToList();

                return PagedResult<ActivityLogDto>.Create(activityDtos, totalCount, pagination.Page, pagination.PageSize);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting task activities for TaskId {TaskId}", taskId);
                throw;
            }
        }