# 📋 Activity Logs - Hướng dẫn cho Frontend Team

## 🎯 Mục tiêu
Hiển thị activity logs trong ứng dụng TaskMaestro để user có thể theo dõi các hoạt động trong project/task.

---

## 🔗 API Endpoints đã sẵn sàng

### Base URL: `http://localhost:5000`

### 1. **GET /api/activitylogs**
**Mục đích**: Lấy danh sách activity logs với pagination và filtering
```bash
curl -X GET "http://localhost:5000/api/activitylogs?page=1&pageSize=20&entityType=Task" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response**:
```json
{
  "items": [
    {
      "activityLogId": 1,
      "userId": "guid-here",
      "userName": "Administrator",
      "activityType": "task_created",
      "entityType": "Task",
      "entityId": "task-guid",
      "entityName": "Task Title",
      "projectId": "project-guid",
      "projectName": "Project Name",
      "description": "Task 'Task Title' was created by admin",
      "oldValues": null,
      "newValues": null,
      "createdAt": "2026-03-12T10:30:00Z",
      "relativeTime": "Just now"
    }
  ],
  "totalCount": 25,
  "page": 1,
  "pageSize": 20,
  "totalPages": 2,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

### 2. **GET /api/activitylogs/stats**
**Mục đích**: Lấy thống kê activity logs
```bash
curl -X GET "http://localhost:5000/api/activitylogs/stats" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response**:
```json
{
  "totalLogs": 150,
  "logsToday": 25,
  "logsThisWeek": 80,
  "logsThisMonth": 120,
  "topEntityTypes": [
    { "entityType": "Task", "count": 85 },
    { "entityType": "Project", "count": 45 }
  ],
  "topActivityTypes": [
    { "activityType": "task_created", "count": 40 },
    { "activityType": "task_updated", "count": 35 }
  ]
}
```

### 3. **POST /api/activitylogs/test-log**
**Mục đích**: Tạo test activity log (để demo)
```bash
curl -X POST "http://localhost:5000/api/activitylogs/test-log" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description": "Test log from frontend"}'
```

---

## 🛠️ Các bước implement cho Frontend

### Bước 1: Tạo Activity Logs Service

```javascript
// services/activityLogService.js
class ActivityLogService {
  constructor(baseURL = 'http://localhost:5000') {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('authToken'); // Hoặc từ auth store
  }

  getAuthHeaders() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token}`
    };
  }

  async getActivities(filters = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filters.page) params.append('page', filters.page);
      if (filters.pageSize) params.append('pageSize', filters.pageSize);
      if (filters.entityType) params.append('entityType', filters.entityType);
      if (filters.activityType) params.append('activityType', filters.activityType);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await fetch(
        `${this.baseURL}/api/activitylogs?${params}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders()
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching activities:', error);
      throw error;
    }
  }

  async getStats() {
    try {
      const response = await fetch(
        `${this.baseURL}/api/activitylogs/stats`,
        {
          method: 'GET',
          headers: this.getAuthHeaders()
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  }

  async createTestLog(description = "Test log from frontend") {
    try {
      const response = await fetch(
        `${this.baseURL}/api/activitylogs/test-log`,
        {
          method: 'POST',
          headers: this.getAuthHeaders(),
          body: JSON.stringify({ description })
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Error creating test log:', error);
      throw error;
    }
  }
}

export default new ActivityLogService();
```

### Bước 2: Tạo Activity Logs Component

```jsx
// components/ActivityLogs.jsx
import React, { useState, useEffect } from 'react';
import activityLogService from '../services/activityLogService';

const ActivityLogs = ({ taskId = null, projectId = null }) => {
  const [activities, setActivities] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    totalCount: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadActivities();
  }, [taskId, projectId, pagination.page]);

  const loadActivities = async () => {
    try {
      setLoading(true);
      let data;
      
      if (taskId) {
        data = await activityLogService.getTaskActivities(taskId, pagination.page, pagination.pageSize);
      } else if (projectId) {
        data = await activityLogService.getProjectActivities(projectId, pagination.page, pagination.pageSize);
      } else {
        data = await activityLogService.getActivities(pagination.page, pagination.pageSize);
      }
      
      setActivities(data.items);
      setPagination({
        page: data.page,
        pageSize: data.pageSize,
        totalCount: data.totalCount,
        totalPages: data.totalPages,
        hasNextPage: data.hasNextPage,
        hasPreviousPage: data.hasPreviousPage
      });
      setError(null);
    } catch (err) {
      setError('Không thể tải activity logs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const getActivityIcon = (activityType) => {
    const icons = {
      'task_created': '✅',
      'task_updated': '📝',
      'task_deleted': '🗑️',
      'task_status_changed': '🔄',
      'project_created': '📁',
      'project_updated': '📝',
      'project_archived': '📦',
      'assignment_created': '👤',
      'assignment_accepted': '✋',
      'comment_added': '💬'
    };
    return icons[activityType] || '📋';
  };

  if (loading) return <div className="loading">Đang tải...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="activity-logs">
      <div className="activity-header">
        <h2>📋 Activity Logs</h2>
        <div className="activity-stats">
          <span>Tổng: {pagination.totalCount} hoạt động</span>
        </div>
        <button onClick={loadActivities} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      <div className="activity-list">
        {activities.length === 0 ? (
          <div className="no-activities">Chưa có hoạt động nào</div>
        ) : (
          activities.map(activity => (
            <div key={activity.activityLogId} className="activity-item">
              <div className="activity-icon">
                {getActivityIcon(activity.activityType)}
              </div>
              <div className="activity-content">
                <div className="activity-description">
                  <strong>{activity.userName}</strong> {activity.description}
                  {activity.entityName && (
                    <span className="entity-name"> "{activity.entityName}"</span>
                  )}
                </div>
                <div className="activity-meta">
                  <span className="activity-time">{activity.relativeTime}</span>
                  {activity.projectName && (
                    <span className="project-name">trong {activity.projectName}</span>
                  )}
                </div>
                {(activity.oldValues || activity.newValues) && (
                  <div className="activity-changes">
                    <details>
                      <summary>Xem thay đổi</summary>
                      <div className="changes-content">
                        {activity.oldValues && (
                          <div className="old-values">
                            <strong>Trước:</strong> {JSON.stringify(activity.oldValues, null, 2)}
                          </div>
                        )}
                        {activity.newValues && (
                          <div className="new-values">
                            <strong>Sau:</strong> {JSON.stringify(activity.newValues, null, 2)}
                          </div>
                        )}
                      </div>
                    </details>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={!pagination.hasPreviousPage}
            className="page-btn"
          >
            ← Trước
          </button>
          <span className="page-info">
            Trang {pagination.page} / {pagination.totalPages}
          </span>
          <button 
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={!pagination.hasNextPage}
            className="page-btn"
          >
            Sau →
          </button>
        </div>
      )}
    </div>
  );
};

export default ActivityLogs;
```

### Bước 3: CSS Styling

```css
/* styles/ActivityLogs.css */
.activity-logs {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e0e0e0;
}

.activity-header h2 {
  color: #333;
  margin: 0;
}

.activity-stats {
  color: #6c757d;
  font-size: 14px;
}

.refresh-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.refresh-btn:hover {
  background: #0056b3;
}

.activity-list {
  space-y: 12px;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #28a745;
  margin-bottom: 12px;
}

.activity-icon {
  font-size: 20px;
  margin-right: 12px;
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
}

.activity-description {
  color: #333;
  margin-bottom: 4px;
}

.entity-name {
  color: #007bff;
  font-weight: 500;
}

.activity-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #6c757d;
}

.activity-time {
  font-weight: 500;
}

.project-name {
  color: #28a745;
}

.activity-changes {
  margin-top: 8px;
}

.activity-changes details {
  background: #e9ecef;
  padding: 8px;
  border-radius: 4px;
}

.activity-changes summary {
  cursor: pointer;
  font-size: 12px;
  color: #495057;
}

.changes-content {
  margin-top: 8px;
  font-size: 11px;
  font-family: monospace;
}

.old-values, .new-values {
  margin: 4px 0;
  padding: 4px;
  background: #fff;
  border-radius: 2px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding: 16px;
}

.page-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
}

.page-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.page-btn:hover:not(:disabled) {
  background: #0056b3;
}

.page-info {
  color: #495057;
  font-weight: 500;
}

.no-activities {
  text-align: center;
  padding: 40px;
  color: #6c757d;
  font-style: italic;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #6c757d;
}

.error {
  background: #f8d7da;
  color: #721c24;
  padding: 12px;
  border-radius: 4px;
  border: 1px solid #f5c6cb;
  margin-bottom: 20px;
}
```

### Bước 4: Tích hợp vào App

```jsx
// App.jsx
import React from 'react';
import ActivityLogs from './components/ActivityLogs';
import './styles/ActivityLogs.css';

function App() {
  return (
    <div className="App">
      {/* Các component khác */}
      
      {/* Activity Logs Section - Tất cả activities */}
      <section className="activity-section">
        <ActivityLogs />
      </section>
      
      {/* Hoặc trong TaskDetail page */}
      <section className="task-activity-section">
        <ActivityLogs taskId="task-guid-here" />
      </section>
      
      {/* Hoặc trong ProjectDetail page */}
      <section className="project-activity-section">
        <ActivityLogs projectId="project-guid-here" />
      </section>
    </div>
  );
}

export default App;
```

### Bước 5: Usage Examples

```jsx
// Trong TaskDetail component
const TaskDetail = ({ taskId }) => {
  return (
    <div className="task-detail">
      <h1>Task Details</h1>
      {/* Task info */}
      
      <div className="task-activities">
        <h3>Lịch sử hoạt động</h3>
        <ActivityLogs taskId={taskId} />
      </div>
    </div>
  );
};

// Trong ProjectDetail component
const ProjectDetail = ({ projectId }) => {
  return (
    <div className="project-detail">
      <h1>Project Details</h1>
      {/* Project info */}
      
      <div className="project-activities">
        <h3>Hoạt động dự án</h3>
        <ActivityLogs projectId={projectId} />
      </div>
    </div>
  );
};

// Trong Dashboard - tất cả activities
const Dashboard = () => {
  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      {/* Other dashboard content */}
      
      <div className="recent-activities">
        <h3>Hoạt động gần đây</h3>
        <ActivityLogs />
      </div>
    </div>
  );
};
```

---

## 🧪 Testing & Debugging

### 1. **Kiểm tra API hoạt động**
```javascript
// Test trong browser console
// Cần có JWT token
const token = 'your-jwt-token-here';

fetch('http://localhost:5000/api/activity?page=1&pageSize=5', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));
```

### 2. **Authentication Issues**
```javascript
// Kiểm tra token có hợp lệ không
const checkAuth = () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    console.error('No auth token found');
    return false;
  }
  
  // Decode JWT để kiểm tra expiry (optional)
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const now = Date.now() / 1000;
    if (payload.exp < now) {
      console.error('Token expired');
      return false;
    }
    return true;
  } catch (e) {
    console.error('Invalid token format');
    return false;
  }
};
```

### 3. **Error Handling**
```javascript
const handleApiError = (error) => {
  if (error.message.includes('Failed to fetch')) {
    return 'Không thể kết nối tới server. Kiểm tra API có chạy không?';
  }
  if (error.message.includes('HTTP 401')) {
    return 'Không có quyền truy cập. Vui lòng đăng nhập lại.';
  }
  if (error.message.includes('HTTP 403')) {
    return 'Bạn không có quyền xem activity logs này.';
  }
  if (error.message.includes('HTTP 404')) {
    return 'Endpoint không tồn tại';
  }
  if (error.message.includes('HTTP 500')) {
    return 'Lỗi server internal';
  }
  return 'Lỗi không xác định';
};
```

---

## 🔮 Tính năng mở rộng (Future)

### 1. **Real-time Updates**
```javascript
// Polling every 30 seconds
useEffect(() => {
  const interval = setInterval(loadActivitySummary, 30000);
  return () => clearInterval(interval);
}, []);
```

### 2. **Filtering & Pagination**
```javascript
const [filters, setFilters] = useState({
  entityType: '',
  dateRange: '',
  pageSize: 20
});
```

### 3. **Activity Timeline**
```jsx
const ActivityTimeline = ({ activities }) => (
  <div className="timeline">
    {activities.map(activity => (
      <div key={activity.id} className="timeline-item">
        <div className="timeline-marker"></div>
        <div className="timeline-content">
          <h4>{activity.description}</h4>
          <p>{activity.createdAt}</p>
        </div>
      </div>
    ))}
  </div>
);
```

---

## ✅ Checklist cho Frontend Team

- [ ] Tạo ActivityLogService
- [ ] Tạo ActivityLogs component
- [ ] Thêm CSS styling
- [ ] Test API connection
- [ ] Handle loading states
- [ ] Handle error states
- [ ] Tích hợp vào main app
- [ ] Test trên các browser khác nhau
- [ ] Test responsive design

---

## 🆘 Troubleshooting

### Vấn đề thường gặp:

1. **API không response**
   - Kiểm tra API có chạy trên port 5000 không
   - Test bằng Postman hoặc curl

2. **CORS errors**
   - API đã config CORS cho frontend
   - Kiểm tra URL có đúng không

3. **Data không hiển thị**
   - Kiểm tra response format
   - Check browser console logs

### Liên hệ Backend Team nếu:
- API trả về lỗi 500
- Cần thêm endpoints mới
- Cần modify response format

---

**🎯 Mục tiêu cuối cùng**: User có thể thấy activity logs trong ứng dụng và theo dõi các hoạt động real-time!