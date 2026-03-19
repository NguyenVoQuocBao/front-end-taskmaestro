# API Testing Guide - Activity Logs MVP

## Setup

1. **Copy ActivityController.cs** vào backend project folder `Controllers/`
2. **Restart backend API** sau khi thêm controller
3. **Đảm bảo authentication** hoạt động (có JWT token)

## Test Endpoints với Postman/curl

### 1. Test GET /api/activity

**Request:**
```bash
curl -X GET "http://localhost:5000/api/activity?page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "items": [],
  "totalCount": 0,
  "page": 1,
  "pageSize": 10,
  "totalPages": 0,
  "hasNextPage": false,
  "hasPreviousPage": false
}
```

### 2. Test GET /api/activity/task/{taskId}

**Request:**
```bash
curl -X GET "http://localhost:5000/api/activity/task/VALID_TASK_ID?page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response:** Same structure as above

### 3. Test GET /api/activity/project/{projectId}

**Request:**
```bash
curl -X GET "http://localhost:5000/api/activity/project/VALID_PROJECT_ID?page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response:** Same structure as above

## Test Authorization

### Test without token:
```bash
curl -X GET "http://localhost:5000/api/activity" \
  -H "Content-Type: application/json"
```
**Expected:** 401 Unauthorized

### Test with invalid token:
```bash
curl -X GET "http://localhost:5000/api/activity" \
  -H "Authorization: Bearer invalid_token" \
  -H "Content-Type: application/json"
```
**Expected:** 401 Unauthorized

## Test Validation

### Test invalid pagination:
```bash
curl -X GET "http://localhost:5000/api/activity?page=0&pageSize=200" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```
**Expected:** Should auto-correct to page=1, pageSize=100

### Test invalid GUID:
```bash
curl -X GET "http://localhost:5000/api/activity/task/invalid-guid" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```
**Expected:** 400 Bad Request

## Frontend Integration Test

### Update src/lib/api.ts:

```typescript
// Thêm vào api.ts
export const activityApi = {
  // Get all activities
  getActivities: (page = 1, pageSize = 50) =>
    api.get(`/activity?page=${page}&pageSize=${pageSize}`),

  // Get task activities
  getTaskActivities: (taskId: string, page = 1, pageSize = 50) =>
    api.get(`/activity/task/${taskId}?page=${page}&pageSize=${pageSize}`),

  // Get project activities
  getProjectActivities: (projectId: string, page = 1, pageSize = 50) =>
    api.get(`/activity/project/${projectId}?page=${page}&pageSize=${pageSize}`)
};
```

### Test trong browser console:

```javascript
// Test API call từ frontend
import api from './src/lib/api.ts';

// Test get activities
api.get('/activity?page=1&pageSize=10')
  .then(response => console.log('Activities:', response.data))
  .catch(error => console.error('Error:', error));
```

## Checklist

- [ ] ActivityController.cs được copy vào backend
- [ ] Backend API restart thành công
- [ ] GET /api/activity trả về 200 OK
- [ ] GET /api/activity/task/{taskId} trả về 200 OK
- [ ] GET /api/activity/project/{projectId} trả về 200 OK
- [ ] Authorization hoạt động (401 khi không có token)
- [ ] Validation hoạt động (400 cho invalid input)
- [ ] Frontend có thể gọi API thành công

## Troubleshooting

**404 Not Found:**
- Kiểm tra controller được copy đúng folder
- Kiểm tra namespace và route attribute
- Restart API

**401 Unauthorized:**
- Kiểm tra JWT token trong localStorage
- Kiểm tra token expiry
- Kiểm tra [Authorize] attribute

**500 Internal Server Error:**
- Kiểm tra logs backend
- Kiểm tra database connection
- Kiểm tra DI services registration

Sau khi tất cả API tests pass, có thể tiếp tục với Backend Integration!