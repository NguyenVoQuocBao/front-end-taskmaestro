# Backend Endpoints Cần Implement

## ❌ Lỗi hiện tại: 404 Not Found

Frontend đang gọi các endpoint sau nhưng backend chưa có:

---

## 1. Task Comments API

### GET `/api/TaskComments/task/{taskId}`
**Mục đích**: Lấy tất cả comments của một task

**Response**:
```json
[
  {
    "commentId": "guid",
    "taskId": "guid",
    "userId": "guid",
    "content": "Nội dung comment",
    "createdAt": "2026-03-01T10:00:00Z",
    "updatedAt": "2026-03-01T10:00:00Z",
    "likeCount": 5,
    "isLiked": true,
    "user": {
      "userId": "guid",
      "displayName": "Nguyễn Văn A",
      "email": "user@example.com",
      "avatarUrl": "https://..."
    }
  }
]
```

---

### POST `/api/TaskComments`
**Mục đích**: Tạo comment mới

**Request Body**:
```json
{
  "taskId": "guid",
  "content": "Nội dung comment"
}
```

**Response**:
```json
{
  "commentId": "guid",
  "taskId": "guid",
  "userId": "guid",
  "content": "Nội dung comment",
  "createdAt": "2026-03-01T10:00:00Z"
}
```

---

### POST `/api/TaskComments/{commentId}/like`
**Mục đích**: Like/Unlike một comment

**Response**:
```json
{
  "success": true,
  "isLiked": true,
  "likeCount": 6
}
```

**Logic**:
- Nếu user chưa like → Tạo like mới
- Nếu user đã like → Xóa like (unlike)

---

## 2. Task Workflow API

### POST `/api/Tasks/{taskId}/accept`
**Mục đích**: Member chấp nhận task (Pending → InProgress)

**Response**:
```json
{
  "taskId": "guid",
  "status": "InProgress",
  "acceptedAt": "2026-03-01T10:00:00Z"
}
```

**Logic**:
- Chỉ member được assign mới có thể accept
- Task phải ở trạng thái Pending
- Sau khi accept: status = InProgress, set acceptedAt

---

### POST `/api/Tasks/{taskId}/confirm`
**Mục đích**: Manager xác nhận task hoàn thành (lock task)

**Response**:
```json
{
  "taskId": "guid",
  "status": "Completed",
  "confirmedAt": "2026-03-01T10:00:00Z",
  "confirmedBy": "guid",
  "isLocked": true
}
```

**Logic**:
- Chỉ manager/admin mới có thể confirm
- Task phải ở trạng thái Completed
- Sau khi confirm: set confirmedAt, confirmedBy, isLocked = true
- Task bị lock không thể edit nữa

---

## 3. CORS Configuration

**Cần thêm origin** `http://localhost:3002` vào CORS policy:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
            "http://localhost:3000",
            "http://localhost:3001", 
            "http://localhost:3002"  // ← Thêm dòng này
        )
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials();
    });
});

app.UseCors("AllowFrontend");
```

---

## Database Schema Cần Có

### TaskComments Table
```sql
CREATE TABLE TaskComments (
    CommentId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TaskId UNIQUEIDENTIFIER NOT NULL,
    UserId UNIQUEIDENTIFIER NOT NULL,
    Content NVARCHAR(MAX) NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
    UpdatedAt DATETIME2,
    FOREIGN KEY (TaskId) REFERENCES Tasks(TaskId),
    FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
```

### TaskCommentLikes Table
```sql
CREATE TABLE TaskCommentLikes (
    LikeId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    CommentId UNIQUEIDENTIFIER NOT NULL,
    UserId UNIQUEIDENTIFIER NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (CommentId) REFERENCES TaskComments(CommentId),
    FOREIGN KEY (UserId) REFERENCES Users(UserId),
    UNIQUE (CommentId, UserId) -- Mỗi user chỉ like 1 lần
);
```

### Tasks Table - Thêm columns
```sql
ALTER TABLE Tasks ADD AcceptedAt DATETIME2 NULL;
ALTER TABLE Tasks ADD ConfirmedAt DATETIME2 NULL;
ALTER TABLE Tasks ADD ConfirmedBy UNIQUEIDENTIFIER NULL;
ALTER TABLE Tasks ADD IsLocked BIT NOT NULL DEFAULT 0;
```

---

## Testing

Sau khi implement, test với:

1. **Login**: `admin@taskmaestro.com` / `Admin@123456`
2. **Tạo task** và assign cho member
3. **Member accept task** → status = InProgress
4. **Member complete task** → status = Completed
5. **Manager confirm task** → isLocked = true
6. **Thêm comment** vào task
7. **Like comment**

---

## Priority

1. ✅ **CORS fix** (quan trọng nhất - không fix thì không test được gì)
2. ✅ **Task Comments CRUD** (GET, POST)
3. ✅ **Comment Likes** (POST like/unlike)
4. ✅ **Task Workflow** (accept, confirm)

---

Gửi file này cho backend team để họ implement! 🚀
