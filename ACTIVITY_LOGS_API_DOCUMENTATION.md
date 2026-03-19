# Activity Logs API Documentation
**TaskMaestro - Activity Logs Feature**

## Base URL
```
http://localhost:5000/api/activitylogs
```

## Authentication
Tất cả endpoints yêu cầu JWT token trong header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 📋 API Endpoints

### 1. GET /api/activitylogs
**Lấy danh sách activity logs với pagination và filtering**

#### Query Parameters:
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `page` | int | No | Số trang (default: 1) | `1` |
| `pageSize` | int | No | Kích thước trang (default: 50, max: 100) | `20` |
| `entityType` | string | No | Lọc theo loại entity | `Task`, `Project` |
| `activityType` | string | No | Lọc theo loại activity | `task_created`, `task_updated` |
| `startDate` | datetime | No | Ngày bắt đầu | `2024-01-01T00:00:00Z` |
| `endDate` | datetime | No | Ngày kết thúc | `2024-12-31T23:59:59Z` |

#### Example Request:
```bash
GET /api/activitylogs?page=1&pageSize=20&entityType=Task
```

#### Response:
```json
{
  "items": [
    {
      "activityLogId": 123,
      "userId": "62efe09d-9015-4abe-b130-eddf9b819ed6",
      "userName": "admin",
      "activityType": "task_created",
      "entityType": "Task",
      "entityId": "task-guid-here",
      "entityName": "Tên task",
      "projectId": "project-guid-here",
      "projectName": "Tên project",
      "description": "Tạo task 'Tên task'",
      "oldValues": null,
      "newValues": null,
      "createdAt": "2024-03-12T08:30:00Z",
      "relativeTime": "2 giờ trước"
    }
  ],
  "totalCount": 150,
  "page": 1,
  "pageSize": 20,
  "totalPages": 8,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

### 2. GET /api/activitylogs/stats
**Lấy thống kê activity logs**

#### Response:
```json
{
  "totalLogs": 150,
  "logsToday": 25,
  "logsThisWeek": 80,
  "logsThisMonth": 120,
  "topEntityTypes": [
    { "entityType": "Task", "count": 85 },
    { "entityType": "Project", "count": 45 },
    { "entityType": "Comment", "count": 20 }
  ],
  "topActivityTypes": [
    { "activityType": "task_created", "count": 40 },
    { "activityType": "task_updated", "count": 35 },
    { "activityType": "project_created", "count": 25 }
  ]
}
```

### 3. POST /api/activitylogs/test-log
**Tạo test activity log (để demo/testing)**

#### Request Body:
```json
{
  "description": "Test activity log entry"
}
```

#### Response:
```json
{
  "message": "Test log created successfully",
  "activityLogId": 123
}
```
```

---

## 🎯 Frontend Integration Examples

### React/JavaScript Example:

```javascript
// Activity Logs Service
class ActivityLogsService {
  constructor(baseURL, token) {
    this.baseURL = baseURL;
    this.token = token;
  }

  async getActivityLogs(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page);
    if (filters.pageSize) params.append('pageSize', filters.pageSize);
    if (filters.entityType) params.append('entityType', filters.entityType);
    if (filters.activityType) params.append('activityType', filters.activityType);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);

    const response = await fetch(`${this.baseURL}/api/activitylogs?${params}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  async getStats() {
    const response = await fetch(`${this.baseURL}/api/activitylogs/stats`, {
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  async createTestLog(description = "Test activity log") {
    const response = await fetch(`${this.baseURL}/api/activitylogs/test-log`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ description })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }
}

// Usage Example
const activityService = new ActivityLogsService('http://localhost:5000', yourJwtToken);

// Lấy tất cả activity logs với filters
const logs = await activityService.getActivityLogs({
  page: 1,
  pageSize: 20,
  entityType: 'Task',
  activityType: 'task_created'
});

// Lấy thống kê
const stats = await activityService.getStats();

// Tạo test log
const testResult = await activityService.createTestLog('Test from frontend');

console.log('Activity Logs:', logs.items);
console.log('Statistics:', stats);
console.log('Test Result:', testResult);
```

### Vue.js Example:

```javascript
// composables/useActivityLogs.js
import { ref, reactive } from 'vue'

export function useActivityLogs(baseURL, token) {
  const logs = ref([])
  const loading = ref(false)
  const error = ref(null)
  const pagination = reactive({
    totalCount: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false
  })

  const fetchLogs = async (filters = {}) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (Array.isArray(value)) {
            params.append(key, value.join(','))
          } else {
            params.append(key, value)
          }
        }
      })

      const response = await fetch(`${baseURL}/api/activitylogs?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      logs.value = data.items
      Object.assign(pagination, {
        totalCount: data.totalCount,
        page: data.page,
        pageSize: data.pageSize,
        totalPages: data.totalPages,
        hasNextPage: data.hasNextPage,
        hasPreviousPage: data.hasPreviousPage
      })
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  return {
    logs,
    loading,
    error,
    pagination,
    fetchLogs
  }
}
```

---

## 📊 Data Models

### ActivityLogDto
```typescript
interface ActivityLogDto {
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
  createdAt: string; // ISO 8601 format
  relativeTime: string; // "2 giờ trước"
}
```

### PagedResult
```typescript
interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
```

### Filter Options
```typescript
interface ActivityLogFilters {
  entityTypes?: string[]; // ['Task', 'Project', 'Comment']
  startDate?: string; // ISO 8601 format
  endDate?: string; // ISO 8601 format
  userIds?: string[]; // Array of GUIDs
  activityTypes?: string[]; // ['task_created', 'task_updated']
  searchText?: string;
  pageNumber?: number;
  pageSize?: number;
}
```

---

## 🔍 Activity Types Reference

### Task Activities:
- `task_created` - Tạo task mới
- `task_updated` - Cập nhật thông tin task
- `task_deleted` - Xóa task
- `task_status_changed` - Thay đổi trạng thái task
- `task_assigned` - Gán task cho user

### Project Activities:
- `project_created` - Tạo project mới
- `project_updated` - Cập nhật thông tin project
- `project_deleted` - Xóa project

### Comment Activities:
- `comment_created` - Thêm comment
- `comment_updated` - Sửa comment
- `comment_deleted` - Xóa comment

---

## ⚠️ Error Handling

### Common HTTP Status Codes:
- `200` - Success
- `400` - Bad Request (invalid parameters)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `500` - Internal Server Error

### Error Response Format:
```json
{
  "error": "Error message here",
  "details": "Additional error details if available"
}
```

---

## 🚀 Testing

### cURL Examples:

```bash
# Get all activity logs
curl -X GET "http://localhost:5000/api/activitylogs?page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"

# Get activity logs with filters
curl -X GET "http://localhost:5000/api/activitylogs?entityType=Task&activityType=task_created&page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"

# Get statistics
curl -X GET "http://localhost:5000/api/activitylogs/stats" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"

# Create test log
curl -X POST "http://localhost:5000/api/activitylogs/test-log" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description": "Test log from cURL"}'
```

---

## 📝 Notes for Frontend Team

1. **Pagination**: API hỗ trợ pagination với `pageNumber` và `pageSize`
2. **Filtering**: Có thể filter theo nhiều tiêu chí khác nhau
3. **Real-time**: Hiện tại chưa hỗ trợ real-time updates, cần polling hoặc refresh
4. **Performance**: Nên sử dụng pagination và filtering để tránh load quá nhiều data
5. **Date Format**: Tất cả dates đều ở format ISO 8601 UTC
6. **Relative Time**: API trả về `relativeTime` đã format sẵn bằng tiếng Việt

## 🔧 Development Status

✅ **Completed (MVP):**
- 3 core API endpoints (GET /api/activity, /api/activity/task/{id}, /api/activity/project/{id})
- Basic pagination support
- JWT authentication integration
- Database schema with optimized indexes
- Vietnamese activity descriptions
- Old/new values tracking for updates

🚧 **Phase 2 (Planned):**
- Advanced filtering (date range, activity type, keyword search)
- Export functionality (CSV/JSON)
- Real-time notifications
- Activity log analytics
- Bulk operations

📋 **Future Enhancements:**
- Advanced search capabilities
- Activity grouping and aggregation
- Performance monitoring and optimization