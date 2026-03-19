# Checkpoint Tests - Core Infrastructure

## 1. Database Migration Test

**Chạy migration script:**
```sql
-- Chạy file activity-logs-migration.sql trong SQL Server Management Studio
-- Hoặc sử dụng sqlcmd:
sqlcmd -S your-server -d Data_TaskMaestro -U usertaskmaestro -P 123456789 -i activity-logs-migration.sql
```

**Verify bảng đã tạo:**
```sql
-- Kiểm tra bảng ActivityLogs
SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'ActivityLogs'

-- Kiểm tra indexes
SELECT * FROM sys.indexes WHERE object_id = OBJECT_ID('ActivityLogs')
```

## 2. Backend Code Integration Test

**Thêm vào ApplicationDbContext.cs:**
- Copy nội dung từ `ApplicationDbContext-Update.cs`
- Thêm `public DbSet<ActivityLog> ActivityLogs { get; set; }`
- Thêm configuration trong `OnModelCreating`

**Thêm vào Program.cs:**
- Copy nội dung từ `Program-DI-Setup.cs`
- Register `IActivityCaptureService` và `IActivityService`

**Copy các files vào backend project:**
- `ActivityLog.cs` → Models/
- `ActivityLogDto.cs` → DTOs/
- `IActivityCaptureService.cs` → Services/
- `ActivityCaptureService.cs` → Services/
- `IActivityService.cs` → Services/
- `ActivityService.cs` → Services/

## 3. Basic Functionality Test

**Test ActivityCaptureService:**
```csharp
// Trong một controller hoặc test method
var activityService = serviceProvider.GetService<IActivityCaptureService>();

// Test log task created
var task = new Task { TaskId = Guid.NewGuid(), Title = "Test Task", ProjectId = projectId };
await activityService.LogTaskCreatedAsync(task, userId);

// Verify trong database
var activity = await context.ActivityLogs.FirstOrDefaultAsync(a => a.EntityId == task.TaskId.ToString());
Assert.NotNull(activity);
Assert.Equal("task_created", activity.ActivityType);
```

**Test ActivityService:**
```csharp
// Test basic query
var queryService = serviceProvider.GetService<IActivityService>();
var pagination = new PaginationDto { Page = 1, PageSize = 10 };

var result = await queryService.GetActivitiesAsync(pagination, userId);
Assert.NotNull(result);
Assert.True(result.Items.Count >= 0);
```

## 4. Checklist

- [ ] SQL migration chạy thành công
- [ ] Bảng ActivityLogs và indexes được tạo
- [ ] Backend code compile thành công
- [ ] DI services được register
- [ ] ActivityCaptureService có thể tạo activity logs
- [ ] ActivityService có thể query activities
- [ ] Authorization logic hoạt động đúng

## 5. Troubleshooting

**Lỗi compilation:**
- Kiểm tra namespace imports
- Kiểm tra Entity Framework references
- Kiểm tra Models và DTOs có đúng namespace

**Lỗi database:**
- Kiểm tra connection string
- Kiểm tra user permissions
- Kiểm tra foreign key constraints

**Lỗi DI:**
- Kiểm tra services được register trong Program.cs
- Kiểm tra interface và implementation matching

Sau khi tất cả tests pass, có thể tiếp tục với API Controller!