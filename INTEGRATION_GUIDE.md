# Backend Integration Guide - Activity Logs

## Tích hợp Activity Logging vào Services hiện có

### 1. TaskService Integration

**Thêm IActivityCaptureService vào constructor:**
```csharp
public TaskService(
    ApplicationDbContext context, 
    IActivityCaptureService activityCapture,  // ← Thêm này
    ILogger<TaskService> logger)
{
    _context = context;
    _activityCapture = activityCapture;  // ← Thêm này
    _logger = logger;
}
```

**Thêm activity logging vào các methods:**

1. **Task Creation** - Thêm sau `SaveChangesAsync()`:
```csharp
await _context.SaveChangesAsync();

// Log activity
try
{
    await _activityCapture.LogTaskCreatedAsync(task, userId);
}
catch (Exception ex)
{
    _logger.LogError(ex, "Failed to log task creation activity");
    // Don't throw - primary operation succeeded
}
```

2. **Task Update** - Capture old/new values:
```csharp
// Before update
var oldValues = new Dictionary<string, object>();
var newValues = new Dictionary<string, object>();

if (task.Title != request.Title)
{
    oldValues["title"] = task.Title;
    newValues["title"] = request.Title;
    task.Title = request.Title;
}

// After SaveChanges
if (oldValues.Any())
{
    await _activityCapture.LogTaskUpdatedAsync(task, oldValues, newValues, userId);
}
```

### 2. ProjectService Integration

**Tương tự TaskService:**
- Thêm `IActivityCaptureService` vào constructor
- Thêm logging sau successful operations
- Capture old/new values cho updates

### 3. Controller Integration (Alternative)

Nếu không có Service layer, có thể integrate trực tiếp vào Controllers:

```csharp
[ApiController]
public class TasksController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IActivityCaptureService _activityCapture;

    // POST /api/tasks
    [HttpPost]
    public async Task<ActionResult<TaskDto>> CreateTask([FromBody] CreateTaskRequest request)
    {
        var task = new Task { /* ... */ };
        
        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        // Log activity
        var userId = GetCurrentUserId();
        await _activityCapture.LogTaskCreatedAsync(task, userId);

        return Ok(MapToDto(task));
    }
}
```

### 4. Assignment Integration

**Trong TaskAssignmentService hoặc TasksController:**

```csharp
// Task Assignment
public async Task AssignTaskAsync(Guid taskId, Guid assigneeId, Guid assignedBy)
{
    var assignment = new TaskAssignment { /* ... */ };
    
    _context.TaskAssignments.Add(assignment);
    await _context.SaveChangesAsync();

    // Log activity
    await _activityCapture.LogAssignmentCreatedAsync(taskId, assigneeId, assignedBy);
}

// Task Accept
public async Task AcceptTaskAsync(Guid taskId, Guid userId)
{
    var task = await _context.Tasks.FindAsync(taskId);
    task.Status = "InProgress";
    
    await _context.SaveChangesAsync();

    // Log both status change and acceptance
    await _activityCapture.LogTaskStatusChangedAsync(taskId, "Pending", "InProgress", userId);
    await _activityCapture.LogAssignmentAcceptedAsync(taskId, userId);
}
```

### 5. Comment Integration

**Trong CommentService hoặc TaskCommentsController:**

```csharp
// Add Comment
public async Task<TaskComment> AddCommentAsync(CreateCommentRequest request, Guid userId)
{
    var comment = new TaskComment { /* ... */ };
    
    _context.TaskComments.Add(comment);
    await _context.SaveChangesAsync();

    // Log activity
    await _activityCapture.LogCommentAddedAsync(comment.CommentId, comment.TaskId, userId);

    return comment;
}
```

## Integration Checklist

### TaskService/TasksController:
- [ ] Task creation logging
- [ ] Task update logging (with old/new values)
- [ ] Task status change logging
- [ ] Task deletion logging (if applicable)

### ProjectService/ProjectsController:
- [ ] Project creation logging
- [ ] Project update logging (with old/new values)
- [ ] Project archive/unarchive logging

### Assignment Operations:
- [ ] Assignment creation logging
- [ ] Assignment acceptance logging
- [ ] Assignment removal logging

### Comment Operations:
- [ ] Comment creation logging
- [ ] Comment edit logging (if applicable)
- [ ] Comment deletion logging (if applicable)

## Best Practices

1. **Always log AFTER successful database operations**
2. **Use try-catch around activity logging** - don't let logging failures break primary operations
3. **Capture meaningful old/new values** for update operations
4. **Use consistent activity types** as defined in ActivityCaptureService
5. **Log at the service layer** rather than controller for better separation of concerns

## Testing Integration

1. **Create a task** → Check ActivityLogs table for `task_created` entry
2. **Update a task** → Check for `task_updated` entry with old/new values
3. **Change task status** → Check for `task_status_changed` entry
4. **Create a project** → Check for `project_created` entry
5. **Archive project** → Check for `project_archived` entry

Sau khi integration xong, test end-to-end workflow!