# 🚀 Activity Logs MVP - Complete Backend Guide

## 📁 Files Cần Copy

### Models/ActivityLog.cs
```csharp
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TaskMaestro.Models
{
    public class ActivityLog
    {
        [Key]
        public long ActivityLogId { get; set; }
        public Guid? UserId { get; set; }
        [Required, MaxLength(50)]
        public string ActivityType { get; set; } = string.Empty;
        [Required, MaxLength(50)]
        public string EntityType { get; set; } = string.Empty;
        [Required, MaxLength(50)]
        public string EntityId { get; set; } = string.Empty;
        public Guid? ProjectId { get; set; }
        [Required, MaxLength(500)]
        public string Description { get; set; } = string.Empty;
        public string? OldValues { get; set; }
        public string? NewValues { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [ForeignKey("UserId")]
        public virtual User? User { get; set; }
        [ForeignKey("ProjectId")]
        public virtual Project? Project { get; set; }
    }
}
```

### DTOs/ActivityLogDto.cs
```csharp
namespace TaskMaestro.DTOs
{
    public class ActivityLogDto
    {
        public long ActivityLogId { get; set; }
        public Guid? UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string ActivityType { get; set; } = string.Empty;
        public string EntityType { get; set; } = string.Empty;
        public string EntityId { get; set; } = string.Empty;
        public string EntityName { get; set; } = string.Empty;
        public Guid? ProjectId { get; set; }
        public string? ProjectName { get; set; }
        public string Description { get; set; } = string.Empty;
        public Dictionary<string, object>? OldValues { get; set; }
        public Dictionary<string, object>? NewValues { get; set; }
        public DateTime CreatedAt { get; set; }
        public string RelativeTime { get; set; } = string.Empty;
    }

    public class PaginationDto
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 50;
        public void Validate()
        {
            if (Page < 1) Page = 1;
            if (PageSize < 1) PageSize = 50;
            if (PageSize > 100) PageSize = 100;
        }
    }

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
                Items = items, TotalCount = totalCount, Page = page, PageSize = pageSize,
                TotalPages = totalPages, HasNextPage = page < totalPages, HasPreviousPage = page > 1
            };
        }
    }
}
```
### Services/IActivityCaptureService.cs
```csharp
using TaskMaestro.Models;

namespace TaskMaestro.Services
{
    public interface IActivityCaptureService
    {
        Task LogTaskCreatedAsync(Models.Task task, Guid userId);
        Task LogTaskUpdatedAsync(Models.Task task, Dictionary<string, object> oldValues, 
            Dictionary<string, object> newValues, Guid userId);
        Task LogTaskDeletedAsync(Guid taskId, string taskTitle, Guid userId);
        Task LogTaskStatusChangedAsync(Guid taskId, string oldStatus, string newStatus, Guid userId);
        Task LogProjectCreatedAsync(Project project, Guid userId);
        Task LogProjectUpdatedAsync(Project project, Dictionary<string, object> oldValues,
            Dictionary<string, object> newValues, Guid userId);
        Task LogProjectArchivedAsync(Guid projectId, string projectName, Guid userId);
        Task LogProjectUnarchivedAsync(Guid projectId, string projectName, Guid userId);
        Task LogAssignmentCreatedAsync(Guid taskId, Guid assigneeId, Guid assignedBy);
        Task LogAssignmentAcceptedAsync(Guid taskId, Guid assigneeId);
        Task LogAssignmentRemovedAsync(Guid taskId, Guid assigneeId, Guid removedBy);
        Task LogCommentAddedAsync(Guid commentId, Guid taskId, Guid userId);
        Task LogCommentEditedAsync(Guid commentId, Guid taskId, Guid userId);
        Task LogCommentDeletedAsync(Guid commentId, Guid taskId, Guid userId);
    }
}
```

### Services/IActivityService.cs
```csharp
using TaskMaestro.DTOs;

namespace TaskMaestro.Services
{
    public interface IActivityService
    {
        Task<PagedResult<ActivityLogDto>> GetActivitiesAsync(PaginationDto pagination, Guid? currentUserId = null);
        Task<PagedResult<ActivityLogDto>> GetTaskActivitiesAsync(Guid taskId, PaginationDto pagination, Guid? currentUserId = null);
        Task<PagedResult<ActivityLogDto>> GetProjectActivitiesAsync(Guid projectId, PaginationDto pagination, Guid? currentUserId = null);
    }
}
```
## ⚙️ Configuration Updates

### ApplicationDbContext.cs - Thêm vào OnModelCreating
```csharp
// Thêm DbSet
public DbSet<ActivityLog> ActivityLogs { get; set; }

// Thêm vào OnModelCreating method
modelBuilder.Entity<ActivityLog>(entity =>
{
    entity.HasKey(e => e.ActivityLogId);
    entity.Property(e => e.ActivityType).IsRequired().HasMaxLength(50);
    entity.Property(e => e.EntityType).IsRequired().HasMaxLength(50);
    entity.Property(e => e.EntityId).IsRequired().HasMaxLength(50);
    entity.Property(e => e.Description).IsRequired().HasMaxLength(500);
    entity.Property(e => e.CreatedAt).HasDefaultValueSql("sysutcdatetime()");
    
    entity.HasOne(e => e.User).WithMany().HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.SetNull);
    entity.HasOne(e => e.Project).WithMany().HasForeignKey(e => e.ProjectId).OnDelete(DeleteBehavior.SetNull);
});
```

### Program.cs - Thêm Services
```csharp
// Activity Logs services
builder.Services.AddScoped<IActivityCaptureService, ActivityCaptureService>();
builder.Services.AddScoped<IActivityService, ActivityService>();
```

## 🧪 Test Commands

### Build & Run
```bash
cd TaskMaestro.API
dotnet build
dotnet run
```

### Test API
```bash
# Get activities
curl -X GET "http://localhost:5000/api/activity?page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get task activities  
curl -X GET "http://localhost:5000/api/activity/task/{taskId}" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get project activities
curl -X GET "http://localhost:5000/api/activity/project/{projectId}" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## ✅ Checklist

- [ ] Copy ActivityLog.cs → Models/
- [ ] Copy ActivityLogDto.cs → DTOs/
- [ ] Copy IActivityCaptureService.cs → Services/
- [ ] Copy ActivityCaptureService.cs → Services/
- [ ] Copy IActivityService.cs → Services/
- [ ] Copy ActivityService.cs → Services/
- [ ] Copy ActivityController.cs → Controllers/
- [ ] Update ApplicationDbContext
- [ ] Update Program.cs
- [ ] dotnet build
- [ ] dotnet run
- [ ] Test API endpoints

## 🎉 Done!
Activity Logs MVP backend ready! 🚀