# 🧪 Hướng Dẫn Test TaskMaestro

Cập nhật: 12/3/2026

---

## 📋 Tổng Quan

Backend đã được sửa lại và sẵn sàng. Tài liệu này hướng dẫn test toàn bộ hệ thống.

---

## 🚀 Khởi Động Hệ Thống

### 1. Backend (.NET API)
```bash
cd TaskMaestro.API
dotnet run
# API chạy tại: http://localhost:5000
```

### 2. Frontend (React + Vite)
```bash
npm run dev
# Frontend chạy tại: http://localhost:3002
```

---

## ✅ Test Cases

### TEST 1: Authentication & CORS

#### 1.1 Login
1. Mở `http://localhost:3002/login`
2. Mở Browser Console (F12) → Tab Console
3. Đăng nhập:
   - Email: `admin@taskmaestro.com`
   - Password: `Admin@123456`

**Kết quả mong đợi:**
- ✅ Không có lỗi CORS trong console
- ✅ Redirect về Dashboard
- ✅ Token được lưu vào localStorage
- ✅ Menu hiển thị đầy đủ

#### 1.2 Register
1. Click "Đăng ký"
2. Nhập thông tin:
   - Email: `test@example.com`
   - Password: `Test@123456`
   - Full Name: `Test User`
3. Submit

**Kết quả mong đợi:**
- ✅ User được tạo với role "pending"
- ✅ isActive = false
- ✅ Hiển thị thông báo thành công

---

### TEST 2: User Management

#### 2.1 Pending Users (Admin Only)
1. Login bằng admin
2. Vào menu "Pending Users"
3. Xem danh sách users chờ duyệt

**Kết quả mong đợi:**
- ✅ Hiển thị user vừa đăng ký
- ✅ Có nút "Approve" và "Reject"

#### 2.2 Approve User
1. Click "Approve" trên user test
2. Chọn role: "member"
3. Confirm

**Kết quả mong đợi:**
- ✅ User được activate (isActive = true)
- ✅ User biến mất khỏi pending list
- ✅ User có thể login

---

### TEST 3: Project Management

#### 3.1 Create Project
1. Vào "Projects" → "Create New"
2. Nhập:
   - Name: `Test Project`
   - Code: `TEST-001` (hoặc để trống để auto-generate)
   - Description: `Test project description`
   - Manager: Chọn một manager
   - Start Date: Hôm nay
3. Submit

**Kết quả mong đợi:**
- ✅ Project được tạo thành công
- ✅ Redirect về project detail
- ✅ Manager được assign

#### 3.2 Add Project Members
1. Trong project detail
2. Click "Thêm thành viên"
3. Chọn user và role (manager/member/viewer)
4. Submit

**Kết quả mong đợi:**
- ✅ Member được thêm vào project
- ✅ Hiển thị trong danh sách members
- ✅ User được activate nếu đang pending

#### 3.3 Update Member Role
1. Click icon Edit (✏️) bên cạnh member
2. Chọn role mới
3. Click "Lưu"

**Kết quả mong đợi:**
- ✅ Role được cập nhật
- ✅ Badge hiển thị role mới

#### 3.4 Remove Member
1. Click icon Delete (🗑️) bên cạnh member
2. Confirm

**Kết quả mong đợi:**
- ✅ Member bị xóa khỏi project
- ✅ Biến mất khỏi danh sách

---

### TEST 4: Task Management

#### 4.1 Create Task
1. Vào "Tasks" → "Create New"
2. Nhập:
   - Project: Chọn project vừa tạo
   - Title: `Test Task`
   - Description: `Test description`
   - Priority: `High`
   - Status: `Pending`
   - Assigned To: Chọn một member
   - Due Date: 1 tuần sau
   - Estimated Hours: `8`
3. Submit

**Kết quả mong đợi:**
- ✅ Task được tạo
- ✅ TaskAssignment tự động được tạo
- ✅ Hiển thị trong task list

#### 4.2 View Task Detail
1. Click vào task vừa tạo
2. Xem thông tin đầy đủ

**Kết quả mong đợi:**
- ✅ Hiển thị title, description, priority, status
- ✅ Hiển thị assigned users với avatar
- ✅ Hiển thị due date và estimated hours
- ✅ Có section "Trạng thái công việc"
- ✅ Có section "Bình luận"

---

### TEST 5: Task Workflow

#### 5.1 Accept Task (Member)
1. Login bằng member được assign task
2. Vào task detail (status = Pending)
3. Trong section "Trạng thái công việc"
4. Click "Chấp nhận công việc"

**Kết quả mong đợi:**
- ✅ Status tự động chuyển sang "InProgress"
- ✅ AcceptedAt được set = thời gian hiện tại
- ✅ Icon "Đã chấp nhận" hiển thị màu xanh
- ✅ Nút "Chấp nhận" biến mất

**Backend endpoint:**
```
POST /api/Tasks/{taskId}/accept
Authorization: Bearer {token}
```

#### 5.2 Complete Task
1. Vào Kanban Board
2. Drag task sang cột "Completed"

**Kết quả mong đợi:**
- ✅ Status = "Completed"
- ✅ Task hiển thị trong cột Completed

#### 5.3 Confirm Task (Manager)
1. Login bằng manager hoặc admin
2. Vào task detail (status = Completed)
3. Click "Xác nhận hoàn thành"

**Kết quả mong đợi:**
- ✅ ConfirmedAt được set
- ✅ ConfirmedBy = manager userId
- ✅ IsLocked = true
- ✅ Icon "Đã xác nhận" hiển thị màu xanh
- ✅ Hiển thị warning "Task đã bị khóa"
- ✅ Không thể edit task nữa

**Backend endpoint:**
```
POST /api/Tasks/{taskId}/confirm
Authorization: Bearer {token}
```

---

### TEST 6: Comments System

#### 6.1 Load Comments
1. Vào task detail
2. Scroll xuống section "Bình luận"

**Kết quả mong đợi:**
- ✅ Hiển thị danh sách comments (nếu có)
- ✅ Mỗi comment có: user name, timestamp, content
- ✅ Mỗi comment có nút like với counter

**Backend endpoint:**
```
GET /api/Tasks/{taskId}/comments
Authorization: Bearer {token}

Response format:
[
  {
    "commentId": "guid",
    "taskId": "guid",
    "userId": "guid",
    "content": "Comment text",
    "createdAt": "2026-03-12T...",
    "likeCount": 0,
    "likesCount": 0,  // Backend có thể dùng tên này
    "isLiked": false,
    "user": {
      "userId": "guid",
      "displayName": "User Name",
      "email": "user@example.com"
    }
  }
]
```

#### 6.2 Add Comment
1. Nhập text vào textarea
2. Click "Gửi"

**Kết quả mong đợi:**
- ✅ Comment được thêm vào database
- ✅ Comment hiển thị ngay trong list
- ✅ Textarea được clear

**Backend endpoint:**
```
POST /api/Tasks/{taskId}/comments
Authorization: Bearer {token}
Content-Type: application/json

Body: { "content": "Comment text" }
```

#### 6.3 Like Comment
1. Click nút like (👍) trên một comment
2. Xem counter tăng
3. Click lại để unlike

**Kết quả mong đợi:**
- ✅ Like: Counter tăng, icon fill màu xanh, border màu xanh
- ✅ Unlike: Counter giảm, icon outline, border xám
- ✅ isLiked toggle đúng

**Backend endpoint:**
```
POST /api/TaskComments/{commentId}/like
Authorization: Bearer {token}

Response:
{
  "success": true,
  "isLiked": true,
  "likesCount": 1
}
```

**Debug tips:**
- Mở Network tab trong Console
- Xem request/response của like endpoint
- Check commentId có đúng format GUID không (36 ký tự)
- Check response có trả về likesCount không

---

### TEST 7: Kanban Board

#### 7.1 View Kanban
1. Vào menu "Kanban"
2. Xem 4 cột: Pending, InProgress, Completed, Cancelled

**Kết quả mong đợi:**
- ✅ Tasks hiển thị đúng cột theo status
- ✅ Task card hiển thị: title, priority badge, due date, estimated hours
- ✅ Priority có màu: High=đỏ, Medium=vàng, Low=xanh

#### 7.2 Filter by Project
1. Chọn project trong dropdown
2. Xem tasks được filter

**Kết quả mong đợi:**
- ✅ Chỉ hiển thị tasks của project đó
- ✅ "Tất cả dự án" hiển thị tất cả

#### 7.3 Drag & Drop
1. Drag một task từ Pending sang InProgress
2. Drag task từ InProgress sang Completed

**Kết quả mong đợi:**
- ✅ Task di chuyển mượt mà
- ✅ Status được update qua API
- ✅ Task ở đúng cột sau refresh

**Backend endpoint:**
```
PUT /api/Tasks/{taskId}
Authorization: Bearer {token}
Content-Type: application/json

Body: { "status": "InProgress" }
```

---

### TEST 8: Dashboard

#### 8.1 View Statistics
1. Vào Dashboard
2. Xem 4 stat cards

**Kết quả mong đợi:**
- ✅ Tổng công việc
- ✅ Tổng dự án
- ✅ Đang chờ
- ✅ Đang làm

**Backend endpoint:**
```
GET /api/Statistics/dashboard
Authorization: Bearer {token}

Response:
{
  "totalTasks": 10,
  "totalProjects": 3,
  "pendingTasks": 2,
  "inProgressTasks": 5,
  "tasksByStatus": {
    "pending": 2,
    "inProgress": 5,
    "completed": 3,
    "cancelled": 0
  },
  "tasksByPriority": {
    "high": 3,
    "medium": 5,
    "low": 2
  }
}
```

#### 8.2 View Charts
1. Xem Pie Chart "Phân bổ theo trạng thái"
2. Xem Pie Chart "Phân bổ theo độ ưu tiên"
3. Xem Bar Chart "Khối lượng công việc"

**Kết quả mong đợi:**
- ✅ Charts hiển thị đúng dữ liệu
- ✅ Màu sắc phù hợp
- ✅ Tooltip hiển thị khi hover

#### 8.3 Filter Workload
1. Chọn project trong dropdown của workload chart
2. Xem data thay đổi

**Kết quả mong đợi:**
- ✅ Chart update theo project
- ✅ "Tất cả dự án" hiển thị tổng hợp

**Backend endpoint:**
```
GET /api/Statistics/member-workload?projectId={projectId}
Authorization: Bearer {token}

Response:
[
  {
    "userId": "guid",
    "userName": "User Name",
    "totalTasks": 10,
    "completedTasks": 5,
    "inProgressTasks": 3,
    "pendingTasks": 2
  }
]
```

---

## 🐛 Troubleshooting

### Lỗi CORS
**Triệu chứng:** Console báo lỗi CORS

**Giải pháp:**
1. Check backend `Program.cs` có `http://localhost:3002` trong CORS policy
2. Restart backend API
3. Hard refresh browser (Ctrl+Shift+R)

### Lỗi 401 Unauthorized
**Triệu chứng:** API trả về 401

**Giải pháp:**
1. Check token trong localStorage (F12 → Application → Local Storage)
2. Login lại
3. Check token expiry (24h)

### Lỗi 404 Not Found
**Triệu chứng:** Endpoint không tồn tại

**Giải pháp:**
1. Check backend có controller/endpoint đó không
2. Check route path đúng không
3. Restart backend

### Lỗi 400 Bad Request
**Triệu chứng:** Request body không đúng format

**Giải pháp:**
1. Check request body format trong Network tab
2. Check backend model definition
3. Check required fields

### Lỗi 500 Internal Server Error
**Triệu chứng:** Backend crash

**Giải pháp:**
1. Check backend console logs
2. Check database connection
3. Check null reference errors

---

## 📊 Test Checklist

### Authentication
- [ ] Login thành công
- [ ] Register thành công
- [ ] Token được lưu
- [ ] Logout thành công
- [ ] Auto redirect khi chưa login

### User Management
- [ ] View pending users
- [ ] Approve user
- [ ] Reject user
- [ ] View all users

### Project Management
- [ ] Create project
- [ ] View project list
- [ ] View project detail
- [ ] Add project member
- [ ] Update member role
- [ ] Remove member

### Task Management
- [ ] Create task
- [ ] View task list
- [ ] View task detail
- [ ] Update task
- [ ] Delete task

### Task Workflow
- [ ] Accept task (member)
- [ ] Status → InProgress
- [ ] Complete task
- [ ] Confirm task (manager)
- [ ] Task locked after confirm

### Comments
- [ ] Load comments
- [ ] Add comment
- [ ] Like comment
- [ ] Unlike comment
- [ ] Like count correct

### Kanban
- [ ] View kanban board
- [ ] Filter by project
- [ ] Drag & drop tasks
- [ ] Status update correctly

### Dashboard
- [ ] View statistics
- [ ] View status chart
- [ ] View priority chart
- [ ] View workload chart
- [ ] Filter workload by project

---

## 🚀 Next Steps

Sau khi test xong:

1. **Fix bugs** nếu có
2. **Document APIs** đầy đủ
3. **Add unit tests**
4. **Performance optimization**
5. **Deploy to production**

---

## 📞 Contact

- Frontend issues: Check browser console
- Backend issues: Check backend logs
- Integration issues: Check Network tab

---

**Happy Testing! 🎉**
