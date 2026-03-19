# 🐛 Debug Lỗi 400 Bad Request

## Lỗi Hiện Tại

```
POST http://localhost:5000/api/Tasks/9785...d0c9fc18/comments
Status: 400 Bad Request
```

Frontend đang gọi: `POST /api/Tasks/{taskId}/comments`

---

## ❓ Backend Cần Trả Lời

### 1. CreateCommentRequest Model

Backend đang expect request body như thế nào?

**Option A**: Chỉ có content (vì taskId đã có trong URL)
```json
{
  "content": "Nội dung comment"
}
```

**Option B**: Có cả taskId và content
```json
{
  "taskId": "9785...d0c9fc18",
  "content": "Nội dung comment"
}
```

**Option C**: Format khác?
```json
{
  // Backend đang expect gì?
}
```

---

### 2. Controller Method Signature

Backend controller method trông như thế nào?

```csharp
// Option A
[HttpPost("{taskId}/comments")]
public async Task<ActionResult> CreateComment(
    Guid taskId,  // Từ URL
    [FromBody] CreateCommentRequest request  // { content: "..." }
)

// Option B
[HttpPost("{taskId}/comments")]
public async Task<ActionResult> CreateComment(
    [FromBody] CreateCommentRequest request  // { taskId: "...", content: "..." }
)

// Option C - Backend đang dùng gì?
```

---

### 3. CreateCommentRequest Class

```csharp
public class CreateCommentRequest
{
    // Backend có những property nào?
    public Guid? TaskId { get; set; }  // Required hay Optional?
    public string Content { get; set; }  // Required?
    // Còn property nào khác?
}
```

---

## 🔍 Cách Debug

### Backend Team Làm:

1. **Check Controller**:
```csharp
// Trong TasksController.cs hoặc CommentsController.cs
// Tìm method có [HttpPost("{taskId}/comments")]
// Copy code method đó gửi cho frontend
```

2. **Check Model Validation**:
```csharp
// Trong CreateCommentRequest.cs
// Có [Required] attribute nào không?
// Có validation rule nào không?
```

3. **Check Logs**:
```bash
# Xem backend console khi gọi API
# Có error message gì không?
```

---

## 🔧 Frontend Đã Làm

Frontend đã update để thử CẢ 2 format:

1. Thử format A: `{ content: "..." }`
2. Nếu lỗi 400 → Thử format B: `{ taskId: "...", content: "..." }`

Nhưng vẫn lỗi → Backend cần format khác!

---

## 📝 Action Items

**Backend Team**:
1. [ ] Copy code của `POST /api/Tasks/{taskId}/comments` endpoint
2. [ ] Copy code của `CreateCommentRequest` model
3. [ ] Gửi cho frontend team
4. [ ] Check backend logs khi frontend gọi API

**Frontend Team**:
- Đang chờ backend clarify format

---

## 🚀 Temporary Workaround

Nếu backend chưa sửa được, frontend có thể:
1. Tạm thời disable comment feature
2. Hoặc mock data để test UI

---

Gửi file này + code của backend endpoint cho frontend team! 📨
