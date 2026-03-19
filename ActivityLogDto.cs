namespace TaskMaestro.DTOs
{
    /// <summary>
    /// DTO cho Activity Log responses - simplified version cho MVP
    /// </summary>
    public class ActivityLogDto
    {
        public long ActivityLogId { get; set; }
        public Guid? UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string ActivityType { get; set; } = string.Empty;
        public string EntityType { get; set; } = string.Empty;
        public string EntityId { get; set; } = string.Empty;
        public string EntityName { get; set; } = string.Empty; // Task title, project name, etc.
        public Guid? ProjectId { get; set; }
        public string? ProjectName { get; set; }
        public string Description { get; set; } = string.Empty;
        public Dictionary<string, object>? OldValues { get; set; }
        public Dictionary<string, object>? NewValues { get; set; }
        public DateTime CreatedAt { get; set; }
        public string RelativeTime { get; set; } = string.Empty; // "2 giờ trước"
    }

    /// <summary>
    /// DTO cho pagination parameters
    /// </summary>
    public class PaginationDto
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 50;

        // Validation
        public void Validate()
        {
            if (Page < 1) Page = 1;
            if (PageSize < 1) PageSize = 50;
            if (PageSize > 100) PageSize = 100; // Limit max page size
        }
    }

    /// <summary>
    /// Generic paginated result wrapper
    /// </summary>
    public class PagedResult<T>
    {
        public List<T> Items { get; set; } = new();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages { get; set; }
        public bool HasNextPage { get; set; }
        public bool HasPreviousPage { get; set; }

        public static PagedResult<T> Create(List<T> items, int totalCount, int page, int pageSize)
        {
            var totalPages = (int)Math.Ceiling((double)totalCount / pageSize);
            
            return new PagedResult<T>
            {
                Items = items,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize,
                TotalPages = totalPages,
                HasNextPage = page < totalPages,
                HasPreviousPage = page > 1
            };
        }
    }
}