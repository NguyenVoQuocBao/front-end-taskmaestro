# API Endpoints cần thiết cho Frontend

## Authentication
- `POST /api/auth/login` - Body: `{ username, password }` → Response: `{ token, user }`
- `GET /api/auth/me` - Headers: `Authorization: Bearer {token}` → Response: `User object`

## Dashboard
- `GET /api/dashboard/stats` → Response: `{ tasks, projects, pending, inProgress }`

## Projects
- `GET /api/projects` → Response: `Project[]`
- `GET /api/projects/:id` → Response: `Project`
- `GET /api/projects/:id/tasks` → Response: `Task[]`

## Tasks
- `GET /api/tasks?status={status}&limit={limit}` → Response: `Task[]`
- `GET /api/tasks/:id` → Response: `Task`
- `GET /api/tasks/:id/comments` → Response: `TaskComment[]`
- `POST /api/tasks/:id/comments` - Body: `{ content }` → Response: `TaskComment`

## Teams & Departments
- `GET /api/teams` → Response: `Team[]`
- `GET /api/departments` → Response: `Department[]`

## Users (Admin only)
- `GET /api/users` → Response: `User[]`

## Response Types

### User
```typescript
{
  userId: string;
  username: string;
  email: string;
  fullName?: string;
  displayName: string;
  phone?: string;
  avatarUrl?: string;
  role: 'admin' | 'manager' | 'member';
  isActive: boolean;
  createdAt: string;
}
```

### Project
```typescript
{
  projectId: string;
  code?: string;
  name: string;
  description?: string;
  createdBy?: string;
  managerUserId?: string;
  startDate?: string;
  endDate?: string;
  isArchived: boolean;
  createdAt: string;
}
```

### Task
```typescript
{
  taskId: string;
  projectId: string;
  title: string;
  description?: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';
  dueDate?: string;
  estimatedHours?: number;
  isLocked: boolean;
  createdBy?: string;
  createdAt: string;
}
```

### TaskComment
```typescript
{
  commentId: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}
```

## Lưu ý
- Tất cả các endpoint (trừ login) cần header: `Authorization: Bearer {token}`
- Dates nên trả về ISO 8601 format
- HTTP status codes: 200 (success), 401 (unauthorized), 404 (not found), 500 (error)
