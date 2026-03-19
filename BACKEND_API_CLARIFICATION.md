# Backend API Clarification Needed

## ✅ Đã Rõ

Backend đã có:
- `POST /api/Tasks/{taskId}/comments` - Tạo comment cho task
  - Request body: `{ "content": "..." }`

Frontend đã update để dùng endpoint này! ✅

---

## ❓ Cần Backend Xác Nhận

### 1. GET Comments - Lấy danh sách comments của task

**Frontend cần endpoint**: `GET /api/Tasks/{taskId}/comments`

**Response mong đợi**:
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

**❓ Backend có endpoint này không?**
- Nếu có: Endpoint chính xác là gì?
- Nếu chưa: Cần tạo

---

### 2. Like/Unlike Comment

**Frontend cần endpoint**: `POST /api/Comments/{commentId}/like`

hoặc: `POST /api/TaskComments/{commentId}/like`

**Response mong đợi**:
```json
{
  "success": true,
  "isLiked": true,
  "likeCount": 6
}
```

**Logic**:
- Nếu user chưa like → Tạo like mới, return `isLiked: true`
- Nếu user đã like → Xóa like (unlike), return `isLiked: false`

**❓ Backend có endpoint này không?**

---

### 3. Task Workflow - Accept Task

**Frontend cần**: `POST /api/Tasks/{taskId}/accept`

**Response mong đợi**:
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

**❓ Backend có endpoint này không?**

---

### 4. Task Workflow - Confirm Task

**Frontend cần**: `POST /api/Tasks/{taskId}/confirm`

**Response mong đợi**:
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

**❓ Backend có endpoint này không?**

---

## 🔧 CORS Issue

**Frontend đang chạy trên**: `http://localhost:3002`

**Backend cần thêm origin này vào CORS policy**:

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
```

**❓ Backend đã fix CORS chưa?**

---

## 📝 Summary

Frontend đã sẵn sàng và đang chờ backend implement:

1. ✅ `POST /api/Tasks/{taskId}/comments` - Đã có
2. ❓ `GET /api/Tasks/{taskId}/comments` - Cần xác nhận
3. ❓ `POST /api/Comments/{commentId}/like` - Cần xác nhận
4. ❓ `POST /api/Tasks/{taskId}/accept` - Cần xác nhận
5. ❓ `POST /api/Tasks/{taskId}/confirm` - Cần xác nhận
6. ❓ CORS cho `http://localhost:3002` - Cần xác nhận

---

## 🚀 Next Steps

1. Backend team xác nhận các endpoint trên
2. Nếu chưa có, implement theo hướng dẫn trong `BACKEND_IMPLEMENTATION_GUIDE.md`
3. Fix CORS
4. Restart API
5. Test với frontend

---

Gửi file này cho backend team để họ xác nhận nhé! 📨
