using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskMaestro.DTOs;
using TaskMaestro.Services;

namespace TaskMaestro.Controllers
{
    /// <summary>
    /// API Controller cho Activity Logs - MVP version với core endpoints
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ActivityController : ControllerBase
    {
        private readonly IActivityService _activityService;
        private readonly ILogger<ActivityController> _logger;

        public ActivityController(IActivityService activityService, ILogger<ActivityController> logger)
        {
            _activityService = activityService;
            _logger = logger;
        }

        /// <summary>
        /// Lấy danh sách activities với basic pagination
        /// GET /api/activity?page=1&pageSize=50
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<PagedResult<ActivityLogDto>>> GetActivities(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 50)
        {
            try
            {
                var currentUserId = GetCurrentUserId();
                var pagination = new PaginationDto { Page = page, PageSize = pageSize };

                var result = await _activityService.GetActivitiesAsync(pagination, currentUserId);
                return Ok(result);
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid("Bạn không có quyền truy cập activities này");
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting activities for user {UserId}", GetCurrentUserId());
                return StatusCode(500, "Đã xảy ra lỗi khi lấy danh sách activities");
            }
        }

        /// <summary>
        /// Lấy activities của một task cụ thể
        /// GET /api/activity/task/{taskId}?page=1&pageSize=50
        /// </summary>
        [HttpGet("task/{taskId}")]
        public async Task<ActionResult<PagedResult<ActivityLogDto>>> GetTaskActivities(
            Guid taskId,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 50)
        {
            try
            {
                if (taskId == Guid.Empty)
                {
                    return BadRequest("TaskId không hợp lệ");
                }

                var currentUserId = GetCurrentUserId();
                var pagination = new PaginationDto { Page = page, PageSize = pageSize };

                var result = await _activityService.GetTaskActivitiesAsync(taskId, pagination, currentUserId);
                return Ok(result);
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid("Bạn không có quyền truy cập task này");
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting task activities for TaskId {TaskId}", taskId);
                return StatusCode(500, "Đã xảy ra lỗi khi lấy activities của task");
            }
        }
        /// <summary>
        /// Lấy activities của một project cụ thể
        /// GET /api/activity/project/{projectId}?page=1&pageSize=50
        /// </summary>
        [HttpGet("project/{projectId}")]
        public async Task<ActionResult<PagedResult<ActivityLogDto>>> GetProjectActivities(
            Guid projectId,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 50)
        {
            try
            {
                if (projectId == Guid.Empty)
                {
                    return BadRequest("ProjectId không hợp lệ");
                }

                var currentUserId = GetCurrentUserId();
                var pagination = new PaginationDto { Page = page, PageSize = pageSize };

                var result = await _activityService.GetProjectActivitiesAsync(projectId, pagination, currentUserId);
                return Ok(result);
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid("Bạn không có quyền truy cập project này");
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting project activities for ProjectId {ProjectId}", projectId);
                return StatusCode(500, "Đã xảy ra lỗi khi lấy activities của project");
            }
        }

        #region Private Helper Methods

        private Guid GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                throw new UnauthorizedAccessException("User ID không hợp lệ");
            }
            return userId;
        }

        #endregion
    }
}