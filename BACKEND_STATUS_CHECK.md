# Backend Status Check

## ✅ Database Schema - HOÀN THÀNH
- TaskComments table: ✅
- TaskCommentLikes table: ✅
- Tasks columns (AcceptedAt, ConfirmedAt, ConfirmedBy, IsLocked): ✅

---

## ⏳ Cần Kiểm Tra Backend Code

### 1. CORS Configuration
**File**: `Program.cs`

Kiểm tra có dòng này không:
```csharp
policy.WithOrigins(
    "http://localhost:3000",
    "http://localhost:3001", 
    "http://localhost:3002"  // ← Phải có dòng này
)
```

**Test**: Mở browser console tại `http://localhost:3002/login`, xem còn lỗi CORS không?

---

### 2. TaskCommentsController
**File**: `Controllers/TaskCommentsController.cs`

Cần có 3 endpoints:
- `GET /api/TaskComments/task/{taskId}` - Lấy comments
- `POST /api/TaskComments` - Tạo comment
- `POST /api/TaskComments/{commentId}/like` - Like/Unlike

**Test**: 
```bash
# Test GET comments (thay {taskId} bằng task ID thật)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5000/api/TaskComments/task/{taskId}
```

---

### 3. Task Workflow Endpoints
**File**: `Controllers/TasksController.cs`

Cần thêm 2 endpoints:
- `POST /api/Tasks/{taskId}/accept` - Member accept task
- `POST /api/Tasks/{taskId}/confirm` - Manager confirm task

**Test**:
```bash
# Test accept
curl -X POST -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5000/api/Tasks/{taskId}/accept

# Test confirm
curl -X POST -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5000/api/Tasks/{taskId}/confirm
```

---

## 🔍 Cách Test Nhanh

### Bước 1: Test CORS
1. Mở `http://localhost:3002/login`
2. Mở Browser Console (F12)
3. Đăng nhập với `admin@taskmaestro.com` / `Admin@123456`
4. Xem có lỗi CORS không?

### Bước 2: Test Comments API
1. Login thành công
2. Vào một task bất kỳ
3. Mở Network tab trong Console
4. Thử thêm comment
5. Xem request có trả về 404 hay 200?

### Bước 3: Test Workflow
1. Tạo task mới với status = Pending
2. Assign cho một member
3. Login bằng member đó
4. Click "Chấp nhận công việc"
5. Xem có lỗi không?

---

## 📝 Nếu Vẫn Lỗi 404

Backend chưa có Controller! Cần tạo:

### TaskCommentsController.cs
Copy code từ file `BACKEND_IMPLEMENTATION_GUIDE.md` section "Bước 4"

### Update TasksController.cs
Copy code từ file `BACKEND_IMPLEMENTATION_GUIDE.md` section "Bước 5"

### Update ApplicationDbContext.cs
```csharp
public DbSet<TaskComment> TaskComments { get; set; }
public DbSet<TaskCommentLike> TaskCommentLikes { get; set; }
```

### Restart API
```bash
dotnet run
```

---

## ✅ Checklist

- [ ] CORS có `http://localhost:3002`
- [ ] TaskCommentsController.cs tồn tại
- [ ] TasksController.cs có accept/confirm endpoints
- [ ] ApplicationDbContext có TaskComments DbSet
- [ ] API đã restart
- [ ] Test login không lỗi CORS
- [ ] Test thêm comment không lỗi 404
- [ ] Test like comment hoạt động
- [ ] Test accept task hoạt động
- [ ] Test confirm task hoạt động

---

Sau khi backend implement xong, frontend sẽ hoạt động ngay! 🚀
