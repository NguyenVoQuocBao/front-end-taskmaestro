# Hướng Dẫn Backend Implementation

## 🚨 Lỗi Hiện Tại

Frontend đang gặp lỗi **404 Not Found** khi gọi các API:
- `/api/TaskComments/task/{taskId}` 
- `/api/TaskComments`
- `/api/TaskComments/{commentId}/like`
- `/api/Tasks/{taskId}/accept`
- `/api/Tasks/{taskId}/confirm`

## 📋 Các Bước Thực Hiện

### Bước 1: Chạy Database Migration

```bash
# Chạy file SQL để tạo tables và columns mới
sqlcmd -S your-server -d Data_TaskMaestro -U usertaskmaestro -P 123456789 -i task-comments-schema.sql
```

Hoặc copy nội dung file `task-comments-schema.sql` vào SQL Server Management Studio và Execute.

---

### Bước 2: Fix CORS (QUAN TRỌNG!)

Trong file `Program.cs`, thêm `http://localhost:3002`:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
            "http://localhost:3000",
            "http://localhost:3001", 
            "http://localhost:3002"  // ← THÊM DÒNG NÀY
        )
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials();
    });
});

// Đảm bảo UseCors được gọi TRƯỚC UseAuthorization
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
```

**Restart API sau khi sửa!**

---

### Bước 3: Tạo Models

#### TaskCommentDto.cs
```csharp
public class TaskCommentDto
{
    public Guid CommentId { get; set; }
    public Guid TaskId { get; set; }
    public Guid UserId { get; set; }
    public string Content { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Extended properties
    public int LikeCount { get; set; }
    public bool IsLiked { get; set; }
    public UserDto User { get; set; }
}

public class CreateCommentRequest
{
    public Guid TaskId { get; set; }
    public string Content { get; set; }
}
```

---

### Bước 4: Tạo TaskCommentsController

```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TaskCommentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public TaskCommentsController(ApplicationDbContext context, IHttpContextAccessor httpContextAccessor)
    {
        _context = context;
        _httpContextAccessor = httpContextAccessor;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = _httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim);
    }

    // GET: api/TaskComments/task/{taskId}
    [HttpGet("task/{taskId}")]
    public async Task<ActionResult<List<TaskCommentDto>>> GetTaskComments(Guid taskId)
    {
        var currentUserId = GetCurrentUserId();
        
        var comments = await _context.TaskComments
            .Where(c => c.TaskId == taskId)
            .Include(c => c.User)
            .OrderBy(c => c.CreatedAt)
            .Select(c => new TaskCommentDto
            {
                CommentId = c.CommentId,
                TaskId = c.TaskId,
                UserId = c.UserId,
                Content = c.Content,
                CreatedAt = c.CreatedAt,
                UpdatedAt = c.UpdatedAt,
                LikeCount = _context.TaskCommentLikes.Count(l => l.CommentId == c.CommentId),
                IsLiked = _context.TaskCommentLikes.Any(l => l.CommentId == c.CommentId && l.UserId == currentUserId),
                User = new UserDto
                {
                    UserId = c.User.UserId,
                    DisplayName = c.User.DisplayName ?? c.User.FullName ?? c.User.Email,
                    Email = c.User.Email,
                    AvatarUrl = c.User.AvatarUrl
                }
            })
            .ToListAsync();

        return Ok(comments);
    }

    // POST: api/TaskComments
    [HttpPost]
    public async Task<ActionResult<TaskCommentDto>> CreateComment([FromBody] CreateCommentRequest request)
    {
        var currentUserId = GetCurrentUserId();
        
        var comment = new TaskComment
        {
            CommentId = Guid.NewGuid(),
            TaskId = request.TaskId,
            UserId = currentUserId,
            Content = request.Content,
            CreatedAt = DateTime.UtcNow
        };

        _context.TaskComments.Add(comment);
        await _context.SaveChangesAsync();

        var user = await _context.Users.FindAsync(currentUserId);
        
        return Ok(new TaskCommentDto
        {
            CommentId = comment.CommentId,
            TaskId = comment.TaskId,
            UserId = comment.UserId,
            Content = comment.Content,
            CreatedAt = comment.CreatedAt,
            LikeCount = 0,
            IsLiked = false,
            User = new UserDto
            {
                UserId = user.UserId,
                DisplayName = user.DisplayName ?? user.FullName ?? user.Email,
                Email = user.Email
            }
        });
    }

    // POST: api/TaskComments/{commentId}/like
    [HttpPost("{commentId}/like")]
    public async Task<ActionResult> ToggleLike(Guid commentId)
    {
        var currentUserId = GetCurrentUserId();
        
        var existingLike = await _context.TaskCommentLikes
            .FirstOrDefaultAsync(l => l.CommentId == commentId && l.UserId == currentUserId);

        if (existingLike != null)
        {
            // Unlike
            _context.TaskCommentLikes.Remove(existingLike);
            await _context.SaveChangesAsync();
            
            var likeCount = await _context.TaskCommentLikes.CountAsync(l => l.CommentId == commentId);
            return Ok(new { success = true, isLiked = false, likeCount });
        }
        else
        {
            // Like
            var like = new TaskCommentLike
            {
                LikeId = Guid.NewGuid(),
                CommentId = commentId,
                UserId = currentUserId,
                CreatedAt = DateTime.UtcNow
            };
            
            _context.TaskCommentLikes.Add(like);
            await _context.SaveChangesAsync();
            
            var likeCount = await _context.TaskCommentLikes.CountAsync(l => l.CommentId == commentId);
            return Ok(new { success = true, isLiked = true, likeCount });
        }
    }
}
```

---

### Bước 5: Thêm Workflow Endpoints vào TasksController

```csharp
// POST: api/Tasks/{taskId}/accept
[HttpPost("{taskId}/accept")]
public async Task<ActionResult> AcceptTask(Guid taskId)
{
    var currentUserId = GetCurrentUserId();
    
    var task = await _context.Tasks.FindAsync(taskId);
    if (task == null) return NotFound();
    
    // Kiểm tra user có được assign task này không
    var assignment = await _context.TaskAssignments
        .FirstOrDefaultAsync(a => a.TaskId == taskId && a.AssigneeUserId == currentUserId);
    
    if (assignment == null)
        return Forbid("Bạn không được assign task này");
    
    if (task.Status != "Pending")
        return BadRequest("Task phải ở trạng thái Pending");
    
    // Accept task
    task.Status = "InProgress";
    task.AcceptedAt = DateTime.UtcNow;
    assignment.AcceptedAt = DateTime.UtcNow;
    
    await _context.SaveChangesAsync();
    
    return Ok(new { 
        taskId = task.TaskId, 
        status = task.Status, 
        acceptedAt = task.AcceptedAt 
    });
}

// POST: api/Tasks/{taskId}/confirm
[HttpPost("{taskId}/confirm")]
public async Task<ActionResult> ConfirmTask(Guid taskId)
{
    var currentUserId = GetCurrentUserId();
    var currentUser = await _context.Users.FindAsync(currentUserId);
    
    // Chỉ manager/admin mới confirm được
    if (currentUser.Role != "manager" && currentUser.Role != "admin")
        return Forbid("Chỉ manager/admin mới có thể confirm task");
    
    var task = await _context.Tasks.FindAsync(taskId);
    if (task == null) return NotFound();
    
    if (task.Status != "Completed")
        return BadRequest("Task phải ở trạng thái Completed");
    
    // Confirm và lock task
    task.ConfirmedAt = DateTime.UtcNow;
    task.ConfirmedBy = currentUserId;
    task.IsLocked = true;
    
    await _context.SaveChangesAsync();
    
    return Ok(new { 
        taskId = task.TaskId, 
        status = task.Status,
        confirmedAt = task.ConfirmedAt,
        confirmedBy = task.ConfirmedBy,
        isLocked = task.IsLocked
    });
}
```

---

### Bước 6: Update DbContext

Thêm vào `ApplicationDbContext.cs`:

```csharp
public DbSet<TaskComment> TaskComments { get; set; }
public DbSet<TaskCommentLike> TaskCommentLikes { get; set; }
```

---

### Bước 7: Test

1. **Restart API**
2. **Test CORS**: Mở `http://localhost:3002` và login
3. **Test Comments**: Vào task detail, thêm comment
4. **Test Like**: Click like button
5. **Test Workflow**: Accept task → Complete → Confirm

---

## 📝 Checklist

- [ ] Chạy SQL migration (`task-comments-schema.sql`)
- [ ] Fix CORS trong `Program.cs`
- [ ] Tạo `TaskCommentDto.cs`
- [ ] Tạo `TaskCommentsController.cs`
- [ ] Thêm workflow endpoints vào `TasksController.cs`
- [ ] Update `ApplicationDbContext.cs`
- [ ] Restart API
- [ ] Test tất cả endpoints

---

## 🐛 Troubleshooting

**Lỗi CORS vẫn còn?**
- Kiểm tra `app.UseCors()` phải đứng TRƯỚC `app.UseAuthorization()`
- Restart API sau khi sửa

**404 Not Found?**
- Kiểm tra route: `[Route("api/[controller]")]`
- Kiểm tra controller name: `TaskCommentsController`

**401 Unauthorized?**
- Kiểm tra JWT token trong localStorage
- Kiểm tra `[Authorize]` attribute

---

Có vấn đề gì liên hệ frontend team! 🚀
