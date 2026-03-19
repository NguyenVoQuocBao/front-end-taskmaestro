# 🐛 Lỗi 500 - Like Comment

## Lỗi Hiện Tại

```
POST http://localhost:5000/api/TaskComments/b4a1c333dab5/like
Status: 500 Internal Server Error
```

**Triệu chứng**: Like được 1 lần, sau đó tự tắt và báo lỗi 500

---

## ❓ Nguyên Nhân Có Thể

### 1. Endpoint Không Tồn Tại
Backend chưa có endpoint `/api/TaskComments/{commentId}/like`

**Kiểm tra**: Backend có controller method này không?

```csharp
[HttpPost("{commentId}/like")]
public async Task<ActionResult> ToggleLike(Guid commentId)
{
    // ...
}
```

---

### 2. Database Constraint Error
Có thể bảng `TaskCommentLikes` chưa có hoặc thiếu constraint

**Kiểm tra**:
```sql
-- Check table exists
SELECT * FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_NAME = 'TaskCommentLikes';

-- Check constraints
SELECT * FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS 
WHERE TABLE_NAME = 'TaskCommentLikes';
```

**Cần có**:
- Primary Key: `LikeId`
- Foreign Key: `CommentId` → `TaskComments(CommentId)`
- Foreign Key: `UserId` → `Users(UserId)`
- Unique Constraint: `(CommentId, UserId)` - Mỗi user chỉ like 1 lần

---

### 3. Null Reference Exception
Backend code có thể gặp null reference

**Các trường hợp**:
- `commentId` không tìm thấy trong database
- `currentUserId` null
- `TaskCommentLikes` DbSet chưa được khai báo

**Kiểm tra**:
```csharp
// ApplicationDbContext.cs
public DbSet<TaskCommentLike> TaskCommentLikes { get; set; }  // ← Có dòng này không?
```

---

### 4. Wrong Endpoint Path
Frontend đang gọi `/api/TaskComments/{commentId}/like`

Backend có thể expect:
- `/api/Comments/{commentId}/like`
- `/api/TaskComments/{commentId}/toggle-like`
- Hoặc path khác?

---

## 🔍 Cách Debug

### Backend Team Cần Làm:

1. **Check Backend Logs**
```bash
# Xem console output khi frontend gọi API
# Sẽ có stack trace của lỗi 500
```

2. **Check Endpoint Exists**
```bash
# List all routes
dotnet run --urls="http://localhost:5000"
# Xem có route POST /api/TaskComments/{commentId}/like không?
```

3. **Test Với Postman**
```bash
POST http://localhost:5000/api/TaskComments/{commentId}/like
Headers:
  Authorization: Bearer {your-jwt-token}
  Content-Type: application/json
```

4. **Check Database**
```sql
-- Check TaskCommentLikes table
SELECT * FROM TaskCommentLikes;

-- Check if comment exists
SELECT * FROM TaskComments WHERE CommentId = 'b4a1c333dab5...';
```

---

## 💡 Giải Pháp

### Option 1: Endpoint Chưa Có
Implement endpoint theo hướng dẫn trong `BACKEND_IMPLEMENTATION_GUIDE.md`:

```csharp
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
        return Ok(new { success = true, isLiked = false, likesCount = likeCount });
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
        return Ok(new { success = true, isLiked = true, likesCount = likeCount });
    }
}
```

### Option 2: DbSet Chưa Khai Báo
Thêm vào `ApplicationDbContext.cs`:

```csharp
public DbSet<TaskCommentLike> TaskCommentLikes { get; set; }
```

### Option 3: Table Chưa Có
Chạy lại SQL script:

```bash
sqlcmd -S your-server -d Data_TaskMaestro -U usertaskmaestro -P 123456789 -i task-comments-schema.sql
```

---

## 🧪 Test Steps

Sau khi fix:

1. Restart backend API
2. Refresh frontend
3. Vào task detail
4. Click like button
5. ✅ Không có lỗi 500
6. ✅ Like count tăng
7. Click lại
8. ✅ Unlike, count giảm

---

## 📋 Checklist

Backend team check:
- [ ] Endpoint `/api/TaskComments/{commentId}/like` tồn tại
- [ ] `TaskCommentLikes` DbSet được khai báo
- [ ] Table `TaskCommentLikes` tồn tại trong database
- [ ] Unique constraint `(CommentId, UserId)` đã có
- [ ] Backend logs không có error
- [ ] Test với Postman thành công

---

## 🚨 Urgent!

Lỗi 500 là lỗi server nghiêm trọng. Backend cần:
1. Check logs ngay
2. Fix bug
3. Test lại
4. Thông báo frontend khi đã fix

---

**Frontend đang chờ backend fix lỗi 500!** ⏳
