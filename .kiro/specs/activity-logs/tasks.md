# Kế Hoạch Triển Khai MVP: Tính Năng Nhật Ký Hoạt Động

## Tổng Quan

Kế hoạch MVP này tập trung vào core functionality để có tính năng Activity Logs chạy được nhanh nhất. Bỏ qua các tính năng phức tạp có thể làm sau (export, advanced filters, real-time updates).

**Chiến lược MVP:**
- ✅ Core Infrastructure (Database + Models + Basic Service)
- ✅ Basic Query Service (pagination cơ bản, authorization đơn giản)  
- ✅ Essential API Endpoints (chỉ GET endpoints)
- ✅ Core Integration (Tasks + Projects controllers)
- ⏭️ Advanced Features (để phase 2)

## MVP Tasks

### 🏗️ BƯỚC 1: Core Infrastructure (Tasks 1-5)

- [x] 1. Database Schema & Migration
  - [x] 1.1 Tạo bảng ActivityLogs với schema cơ bản
    - ActivityLogId (bigint, auto-increment)
    - UserId, ActivityType, EntityType, EntityId, ProjectId
    - Description, CreatedAt (UTC)
    - OldValues, NewValues (JSON, nullable)
    - _Yêu cầu: 14.1, 14.2_
  
  - [x] 1.2 Tạo essential indexes
    - Index trên (ProjectId, CreatedAt DESC)
    - Index trên (EntityId, EntityType)
    - _Yêu cầu: 19.4_

- [x] 2. Core Models
  - [x] 2.1 ActivityLog Entity
    - Entity class với navigation properties
    - Configure trong DbContext
    - _Yêu cầu: 14.1_
  
  - [x] 2.2 Basic DTOs
    - ActivityLogDto (simplified)
    - PaginationDto
    - _Yêu cầu: 6.2_

- [x] 3. Activity Capture Service (Simplified)
  - [x] 3.1 IActivityCaptureService interface
    - Core methods: LogTaskCreated, LogTaskUpdated, LogProjectCreated
    - _Yêu cầu: 1.1, 1.2, 4.1_
  
  - [x] 3.2 ActivityCaptureService implementation
    - Direct database write (không cần queue tạm thời)
    - Try-catch wrapping
    - Vietnamese description templates (basic)
    - _Yêu cầu: 1.1, 1.2, 4.1, 21.1_

- [x] 4. Basic Query Service
  - [x] 4.1 IActivityService interface (simplified)
    - GetActivitiesAsync với basic pagination
    - GetTaskActivitiesAsync
    - GetProjectActivitiesAsync
    - _Yêu cầu: 6.1, 7.1_
  
  - [x] 4.2 ActivityService implementation
    - Basic queries với ordering (CreatedAt DESC)
    - Simple pagination (page, pageSize)
    - Basic authorization (project membership)
    - _Yêu cầu: 6.1, 6.6, 13.1_

- [x] 5. ✅ Checkpoint - Core Infrastructure Complete
  - Test database connection
  - Test basic activity logging
  - Test basic queries

### 🔍 BƯỚC 2: Essential API (Tasks 6-7)

- [x] 6. API Controller (Simplified)
  - [x] 6.1 ActivityController với core endpoints
    - GET /api/activities (basic pagination)
    - GET /api/activities/task/{taskId}
    - GET /api/activities/project/{projectId}
    - Authorization middleware
    - _Yêu cầu: 6.1, 7.1_
  
  - [x] 6.2 Basic error handling
    - 400 cho invalid parameters
    - 403 cho unauthorized access
    - 500 cho server errors
    - _Yêu cầu: 21.2_

- [x] 7. ✅ Checkpoint - API Complete
  - Test API endpoints với Postman/curl
  - Verify authorization works
  - Verify pagination works

### 🔗 BƯỚC 3: Core Integration (Tasks 8-9)

- [x] 8. Backend Integration (Priority Controllers Only)
  - [x] 8.1 TaskService integration
    - LogTaskCreatedAsync sau task creation
    - LogTaskUpdatedAsync sau task updates (basic fields only)
    - _Yêu cầu: 1.1, 1.2_
  
  - [x] 8.2 ProjectService integration
    - LogProjectCreatedAsync sau project creation
    - LogProjectUpdatedAsync sau project updates (basic fields only)
    - _Yêu cầu: 4.1, 4.2_

- [x] 9. ✅ Checkpoint - MVP Backend Complete
  - Test end-to-end: tạo task → activity log → query API
  - Test end-to-end: tạo project → activity log → query API
  - Verify authorization works correctly

### 📱 BƯỚC 4: Basic Frontend (Optional - có thể dùng API trực tiếp)

- [x] 10. Frontend Types (Minimal)
  - [x] 10.1 Basic TypeScript interfaces
    - Activity interface (core fields only)
    - PaginationParams interface
    - _Yêu cầu: 6.2_

- [x] 11. Simple API Client
  - [x] 11.1 Activity API service
    - getActivities method
    - getTaskActivities method
    - getProjectActivities method
    - _Yêu cầu: 6.1, 7.1_

### 🚀 MVP COMPLETE!

**MVP Deliverables:**
- ✅ Activity logs được capture cho task và project operations
- ✅ API endpoints để query activities với pagination
- ✅ Authorization dựa trên project membership
- ✅ Basic error handling
- ✅ Database schema với essential indexes

**Phase 2 Features (sau MVP):**
- Advanced filters (date range, activity type, keyword search)
- Export functionality (CSV/JSON)
- Real-time updates via polling
- Advanced UI components
- Comprehensive testing
- Performance optimization
- Notification integration

## Ghi Chú MVP

- Tập trung vào core functionality trước
- Bỏ qua advanced features để delivery nhanh
- Có thể test bằng API calls trực tiếp
- Phase 2 sẽ thêm UI components và advanced features
- Tất cả timestamps được lưu trữ ở UTC
- Tiếng Việt cho user-facing descriptions