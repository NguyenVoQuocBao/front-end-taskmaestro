using TaskMaestro.DTOs;

namespace TaskMaestro.Services
{
    /// <summary>
    /// Interface cho Activity Service - MVP version với basic queries
    /// </summary>
    public interface IActivityService
    {
        /// <summary>
        /// Lấy danh sách activities với basic pagination
        /// </summary>
        Task<PagedResult<ActivityLogDto>> GetActivitiesAsync(PaginationDto pagination, Guid? currentUserId = null);

        /// <summary>
        /// Lấy activities của một task cụ thể
        /// </summary>
        Task<PagedResult<ActivityLogDto>> GetTaskActivitiesAsync(Guid taskId, PaginationDto pagination, Guid? currentUserId = null);

        /// <summary>
        /// Lấy activities của một project cụ thể
        /// </summary>
        Task<PagedResult<ActivityLogDto>> GetProjectActivitiesAsync(Guid projectId, PaginationDto pagination, Guid? currentUserId = null);
    }
}