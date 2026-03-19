# 🚀 Hướng Dẫn Deploy Activity Logs MVP

## Bước 1: Deploy Database Schema ✅

### 1.1 Chạy Migration
```sql
-- Kết nối vào SQL Server Management Studio
-- Database: Data_TaskMaestro
-- Chạy file: activity-logs-migration.sql
```

### 1.2 Verify Database
```sql
-- Chạy file: verify-database.sql để kiểm tra
```

## Bước 2: Deploy Backend Code

### 2.1 Copy Files vào Backend Project

Copy các files sau vào backend project của bạn:

**Models folder:**
- `ActivityLog.cs` → `Models/ActivityLog.cs`

**DTOs folder:**
- `ActivityLogDto.cs` → `DTOs/ActivityLogDto.cs`

**Services folder:**
- `IActivityCaptureService.cs` → `Services/IActivityCaptureService.cs`
- `ActivityCaptureService.cs` → `Services/ActivityCaptureService.cs`
- `IActivityService.cs` → `Services/IActivityService.cs`
- `ActivityService.cs` → `Services/ActivityService.cs`

**Controllers folder:**
- `ActivityController.cs` → `Controllers/ActivityController.cs`

### 2.2 Update ApplicationDbContext

Thêm vào `ApplicationDbContext.cs`:

```csharp
public DbSet<ActivityLog> ActivityLogs { get; set; }

protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // ... existing configurations ...
    
    // ActivityLog configuration
    modelBuilder.Entity<ActivityLog>(entity =>
    {
        entity.HasKey(e => e.ActivityLogId);
        
        entity.Property(e => e.ActivityType)
            .IsRequired()
            .HasMaxLength(50);
            
        entity.Property(e => e.EntityType)
            .IsRequired()
            .HasMaxLength(50);
            
        entity.Property(e => e.EntityId)
            .IsRequired()
            .HasMaxLength(50);
            
        entity.Property(e => e.Description)
            .IsRequired()
            .HasMaxLength(500);
            
        entity.Property(e => e.CreatedAt)
            .HasDefaultValueSql("sysutcdatetime()");
            
        // Foreign key relationships
        entity.HasOne(e => e.User)
            .WithMany()
            .HasForeignKey(e => e.UserId)
            .OnDelete(DeleteBehavior.SetNull);
            
        entity.HasOne(e => e.Project)
            .WithMany()
            .HasForeignKey(e => e.ProjectId)
            .OnDelete(DeleteBehavior.SetNull);
    });
}
```

### 2.3 Register Services trong Program.cs

Thêm vào `Program.cs`:

```csharp
// Activity Logs services
builder.Services.AddScoped<IActivityCaptureService, ActivityCaptureService>();
builder.Services.AddScoped<IActivityService, ActivityService>();
```

## Bước 3: Integration với Existing Services

### 3.1 TaskService Integration

Thêm vào `TaskService.cs`:

```csharp
private readonly IActivityCaptureService _activityCapture;

public TaskService(ApplicationDbContext context, IActivityCaptureService activityCapture)
{
    _context = context;
    _activityCapture = activityCapture;
}

// Trong CreateTaskAsync method
public async Task<Task> CreateTaskAsync(CreateTaskDto dto, Guid createdBy)
{
    var task = new Task
    {
        // ... existing code ...
    };
    
    _context.Tasks.Add(task);
    await _context.SaveChangesAsync();
    
    // Log activity
    await _activityCapture.LogTaskCreatedAsync(task, createdBy);
    
    return task;
}

// Trong UpdateTaskAsync method
public async Task<Task> UpdateTaskAsync(Guid taskId, UpdateTaskDto dto, Guid updatedBy)
{
    var task = await _context.Tasks.FindAsync(taskId);
    if (task == null) throw new NotFoundException("Task not found");
    
    // Capture old values
    var oldValues = new Dictionary<string, object>
    {
        { "title", task.Title },
        { "description", task.Description ?? "" },
        { "priority", task.Priority },
        { "status", task.Status }
    };
    
    // Update task
    task.Title = dto.Title;
    task.Description = dto.Description;
    task.Priority = dto.Priority;
    // ... other updates ...
    
    await _context.SaveChangesAsync();
    
    // Capture new values
    var newValues = new Dictionary<string, object>
    {
        { "title", task.Title },
        { "description", task.Description ?? "" },
        { "priority", task.Priority },
        { "status", task.Status }
    };
    
    // Log activity
    await _activityCapture.LogTaskUpdatedAsync(task, oldValues, newValues, updatedBy);
    
    return task;
}
```

### 3.2 ProjectService Integration

Thêm vào `ProjectService.cs`:

```csharp
private readonly IActivityCaptureService _activityCapture;

// Trong CreateProjectAsync method
public async Task<Project> CreateProjectAsync(CreateProjectDto dto, Guid createdBy)
{
    var project = new Project
    {
        // ... existing code ...
    };
    
    _context.Projects.Add(project);
    await _context.SaveChangesAsync();
    
    // Log activity
    await _activityCapture.LogProjectCreatedAsync(project, createdBy);
    
    return project;
}

// Trong UpdateProjectAsync method - tương tự TaskService
```

## Bước 4: Test API Endpoints

### 4.1 Start Backend
```bash
cd TaskMaestro.API
dotnet run
```

### 4.2 Test với Postman/curl

**1. Get All Activities:**
```bash
curl -X GET "http://localhost:5000/api/activity?page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**2. Get Task Activities:**
```bash
curl -X GET "http://localhost:5000/api/activity/task/{taskId}" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**3. Get Project Activities:**
```bash
curl -X GET "http://localhost:5000/api/activity/project/{projectId}" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4.3 Expected Response Format

```json
{
  "items": [
    {
      "activityLogId": 1,
      "userId": "guid",
      "userName": "John Doe",
      "activityType": "task_created",
      "entityType": "Task",
      "entityId": "task-guid",
      "entityName": "Task Title",
      "projectId": "project-guid",
      "projectName": "Project Name",
      "description": "đã tạo nhiệm vụ",
      "oldValues": null,
      "newValues": null,
      "createdAt": "2026-03-12T10:30:00Z",
      "relativeTime": "2 giờ trước"
    }
  ],
  "totalCount": 25,
  "page": 1,
  "pageSize": 10,
  "totalPages": 3,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

## Bước 5: End-to-End Testing

### 5.1 Test Scenario 1: Task Creation
1. Tạo task mới qua API
2. Check database: `SELECT * FROM ActivityLogs WHERE ActivityType = 'task_created'`
3. Call API: `GET /api/activity` → verify activity xuất hiện

### 5.2 Test Scenario 2: Authorization
1. User A tạo task trong Project X
2. User B (không phải member) call API: `GET /api/activity/project/{projectX}`
3. Expected: 403 Forbidden

### 5.3 Test Scenario 3: Pagination
1. Tạo nhiều activities (>10)
2. Test: `GET /api/activity?page=1&pageSize=5`
3. Test: `GET /api/activity?page=2&pageSize=5`
4. Verify pagination metadata

## Bước 6: Frontend Integration (Optional)

### 6.1 TypeScript Types
```typescript
// types/activity.ts
export interface ActivityLog {
  activityLogId: number;
  userId?: string;
  userName: string;
  activityType: string;
  entityType: string;
  entityId: string;
  entityName: string;
  projectId?: string;
  projectName?: string;
  description: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  createdAt: string;
  relativeTime: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
```

### 6.2 API Client
```typescript
// api/activity.ts
import { api } from './base';
import { ActivityLog, PagedResult } from '../types/activity';

export const activityApi = {
  getActivities: async (page = 1, pageSize = 50): Promise<PagedResult<ActivityLog>> => {
    const response = await api.get(`/activity?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },

  getTaskActivities: async (taskId: string, page = 1, pageSize = 50): Promise<PagedResult<ActivityLog>> => {
    const response = await api.get(`/activity/task/${taskId}?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },

  getProjectActivities: async (projectId: string, page = 1, pageSize = 50): Promise<PagedResult<ActivityLog>> => {
    const response = await api.get(`/activity/project/${projectId}?page=${page}&pageSize=${pageSize}`);
    return response.data;
  }
};
```

## ✅ Deployment Checklist

- [ ] Database migration chạy thành công
- [ ] Backend files copied và compiled
- [ ] Services registered trong DI
- [ ] ApplicationDbContext updated
- [ ] API endpoints accessible
- [ ] Authentication working
- [ ] Authorization working
- [ ] Pagination working
- [ ] Activity logging working
- [ ] Error handling working

## 🎉 MVP Complete!

Sau khi hoàn thành tất cả steps trên, Activity Logs MVP sẽ hoạt động với:

✅ **Core Features:**
- Tự động log activities cho task/project operations
- API endpoints với pagination và authorization
- Vietnamese descriptions
- Old/new values tracking
- Performance optimized với database indexes

✅ **Security:**
- JWT authentication
- Project-based authorization
- Input validation
- Error handling

✅ **Performance:**
- Database indexes
- Pagination limits
- Async operations
- Graceful error handling

**Ready for production!** 🚀