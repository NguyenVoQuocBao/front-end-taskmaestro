# Activity Logs Feature - Design Document

## Overview

The Activity Logs feature provides comprehensive tracking and visibility of all significant user actions and system events within TaskMaestro. This design document outlines the technical architecture, data models, API endpoints, and frontend components required to implement activity logging across tasks, projects, comments, assignments, and team membership.

### Goals

- Capture all significant user actions and system events automatically
- Provide multiple viewing contexts (task-level, project-level, dashboard)
- Support filtering, searching, and exporting of activity data
- Ensure high performance with minimal impact on primary operations
- Maintain security and access control based on user roles
- Enable real-time activity updates for collaborative awareness

### Non-Goals

- Video/screen recording of user sessions
- Detailed performance profiling or APM functionality
- Business intelligence or advanced analytics
- Integration with external audit/compliance systems (future enhancement)

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[React Components]
        B[Activity Feed UI]
        C[Filter Components]
    end
    
    subgraph "API Layer"
        D[Activity Controller]
        E[Authorization Middleware]
    end
    
    subgraph "Service Layer"
        F[Activity Service]
        G[Activity Capture Service]
        H[Notification Service]
    end
    
    subgraph "Data Layer"
        I[ActivityLogs Table]
        J[Cache Layer - Redis]
        K[Background Queue]
    end
    
    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    F --> I
    F --> J
    G --> K
    K --> I
    F --> H
```

### Activity Capture Strategy

Activity logging will be implemented using a **Service Layer Approach** with the following characteristics:

1. **Explicit Logging**: Services explicitly call the Activity Capture Service after successful operations
2. **Async Processing**: Activity logs are queued and processed asynchronously to avoid blocking primary operations
3. **Graceful Degradation**: Logging failures do not impact primary functionality
4. **Retry Mechanism**: Failed log writes are retried with exponential backoff

### Why Service Layer vs Middleware/Interceptor?

- **Precision**: Only log business-significant events, not all HTTP requests
- **Context**: Access to full business context (old/new values, related entities)
- **Performance**: Selective logging reduces overhead
- **Maintainability**: Clear, explicit logging points in code

## Components and Interfaces

### Backend Components

#### 1. ActivityLog Entity (Domain Model)

```csharp
public class ActivityLog
{
    public long ActivityLogId { get; set; }
    public Guid? UserId { get; set; }
    public string ActivityType { get; set; }
    public string EntityType { get; set; }
    public string EntityId { get; set; }
    public Guid? ProjectId { get; set; }
    public string Description { get; set; }
    public string OldValues { get; set; }  // JSON
    public string NewValues { get; set; }  // JSON
    public string IPAddress { get; set; }
    public string UserAgent { get; set; }
    public DateTime CreatedAt { get; set; }
    
    // Navigation properties
    public User User { get; set; }
    public Project Project { get; set; }
}
```

#### 2. IActivityService Interface

```csharp
public interface IActivityService
{
    Task<PagedResult<ActivityLogDto>> GetActivitiesAsync(
        ActivityFilterDto filter, 
        PaginationDto pagination);
    
    Task<PagedResult<ActivityLogDto>> GetTaskActivitiesAsync(
        Guid taskId, 
        ActivityFilterDto filter, 
        PaginationDto pagination);
    
    Task<PagedResult<ActivityLogDto>> GetProjectActivitiesAsync(
        Guid projectId, 
        ActivityFilterDto filter, 
        PaginationDto pagination);
    
    Task<PagedResult<ActivityLogDto>> GetUserDashboardActivitiesAsync(
        Guid userId, 
        ActivityFilterDto filter, 
        PaginationDto pagination);
    
    Task<byte[]> ExportActivitiesAsync(
        ActivityFilterDto filter, 
        ExportFormat format);
}
```

#### 3. IActivityCaptureService Interface

```csharp
public interface IActivityCaptureService
{
    Task LogTaskCreatedAsync(Task task, Guid userId, HttpContext context);
    Task LogTaskUpdatedAsync(Task task, Dictionary<string, object> oldValues, 
        Dictionary<string, object> newValues, Guid userId, HttpContext context);
    Task LogTaskDeletedAsync(Guid taskId, string taskTitle, Guid userId, HttpContext context);
    
    Task LogAssignmentCreatedAsync(TaskAssignment assignment, Guid userId, HttpContext context);
    Task LogAssignmentAcceptedAsync(TaskAssignment assignment, Guid userId, HttpContext context);
    Task LogAssignmentRemovedAsync(Guid taskId, Guid assigneeId, Guid userId, HttpContext context);
    
    Task LogCommentAddedAsync(TaskComment comment, Guid userId, HttpContext context);
    Task LogCommentEditedAsync(TaskComment comment, Guid userId, HttpContext context);
    Task LogCommentDeletedAsync(Guid commentId, Guid taskId, Guid userId, HttpContext context);
    Task LogCommentLikedAsync(Guid commentId, Guid taskId, Guid userId, HttpContext context);
    
    Task LogProjectCreatedAsync(Project project, Guid userId, HttpContext context);
    Task LogProjectUpdatedAsync(Project project, Dictionary<string, object> oldValues, 
        Dictionary<string, object> newValues, Guid userId, HttpContext context);
    Task LogProjectArchivedAsync(Guid projectId, Guid userId, HttpContext context);
    
    Task LogProjectMemberAddedAsync(Guid projectId, Guid memberId, string role, 
        Guid addedBy, HttpContext context);
    Task LogProjectMemberRoleChangedAsync(Guid projectId, Guid memberId, 
        string oldRole, string newRole, Guid changedBy, HttpContext context);
    Task LogProjectMemberRemovedAsync(Guid projectId, Guid memberId, 
        Guid removedBy, HttpContext context);
}
```

#### 4. Activity Controller Endpoints

```
GET    /api/activities                          - Get activities (filtered)
GET    /api/activities/task/{taskId}            - Get task activities
GET    /api/activities/project/{projectId}      - Get project activities
GET    /api/activities/dashboard                - Get dashboard activities
GET    /api/activities/export                   - Export activities
```

### Frontend Components

#### 1. ActivityFeed Component

Main container component that displays a list of activity entries.

**Props:**
```typescript
interface ActivityFeedProps {
  context: 'task' | 'project' | 'dashboard';
  entityId?: string;  // taskId or projectId
  initialFilters?: ActivityFilters;
  enableRealtime?: boolean;
}
```

**Responsibilities:**
- Fetch activities from API
- Handle pagination (infinite scroll)
- Manage real-time updates via polling
- Display loading and error states

#### 2. ActivityItem Component

Renders a single activity entry with appropriate formatting.

**Props:**
```typescript
interface ActivityItemProps {
  activity: Activity;
  showContext?: boolean;  // Show task/project context
}
```

**Responsibilities:**
- Format activity description with user names, entity names
- Display relative timestamps
- Show user avatars
- Render old/new value changes
- Provide navigation links to related entities

#### 3. ActivityFilters Component

Provides filtering UI for activity feeds.

**Props:**
```typescript
interface ActivityFiltersProps {
  onFilterChange: (filters: ActivityFilters) => void;
  availableActors?: User[];
  context: 'task' | 'project' | 'dashboard';
}
```

**Responsibilities:**
- Activity type multi-select
- Date range picker
- Actor selection (for project/dashboard context)
- Search input
- Clear filters button

#### 4. ActivityExport Component

Handles activity export functionality.

**Props:**
```typescript
interface ActivityExportProps {
  currentFilters: ActivityFilters;
  context: 'task' | 'project' | 'dashboard';
  entityId?: string;
}
```

**Responsibilities:**
- Format selection (CSV/JSON)
- Trigger export API call
- Handle download
- Show export progress/errors

### Integration Points

#### Task Detail Page
- Display ActivityFeed component in a dedicated "Activity" tab or sidebar
- Context: 'task', entityId: taskId
- Show all activities related to the task

#### Project Detail Page
- Display ActivityFeed component in "Activity" section
- Context: 'project', entityId: projectId
- Show project-level and all task activities within project

#### User Dashboard
- Display ActivityFeed component in main dashboard area
- Context: 'dashboard'
- Show activities from all user's projects
- Prioritize activities on assigned tasks


## Data Models

### Database Schema

#### ActivityLogs Table

```sql
CREATE TABLE [dbo].[ActivityLogs](
    [ActivityLogId] [bigint] IDENTITY(1,1) NOT NULL,
    [UserId] [uniqueidentifier] NULL,
    [ActivityType] [varchar](50) NOT NULL,
    [EntityType] [varchar](50) NOT NULL,
    [EntityId] [nvarchar](50) NOT NULL,
    [ProjectId] [uniqueidentifier] NULL,
    [Description] [nvarchar](500) NOT NULL,
    [OldValues] [nvarchar](max) NULL,
    [NewValues] [nvarchar](max) NULL,
    [IPAddress] [nvarchar](45) NULL,
    [UserAgent] [nvarchar](500) NULL,
    [CreatedAt] [datetime2](3) NOT NULL,
    
    CONSTRAINT [PK_ActivityLogs] PRIMARY KEY CLUSTERED ([ActivityLogId] ASC),
    CONSTRAINT [FK_ActivityLogs_Users] FOREIGN KEY([UserId]) 
        REFERENCES [dbo].[Users] ([UserId]),
    CONSTRAINT [FK_ActivityLogs_Projects] FOREIGN KEY([ProjectId]) 
        REFERENCES [dbo].[Projects] ([ProjectId])
)

-- Indexes for performance
CREATE NONCLUSTERED INDEX [IX_ActivityLogs_EntityId_EntityType] 
    ON [dbo].[ActivityLogs] ([EntityId], [EntityType])
    INCLUDE ([CreatedAt], [ActivityType])

CREATE NONCLUSTERED INDEX [IX_ActivityLogs_ProjectId_CreatedAt] 
    ON [dbo].[ActivityLogs] ([ProjectId], [CreatedAt] DESC)
    INCLUDE ([ActivityType], [UserId])

CREATE NONCLUSTERED INDEX [IX_ActivityLogs_UserId_CreatedAt] 
    ON [dbo].[ActivityLogs] ([UserId], [CreatedAt] DESC)

CREATE NONCLUSTERED INDEX [IX_ActivityLogs_CreatedAt] 
    ON [dbo].[ActivityLogs] ([CreatedAt] DESC)
```

**Column Descriptions:**

- **ActivityLogId**: Auto-incrementing primary key (bigint for high volume)
- **UserId**: User who performed the action (nullable for system actions)
- **ActivityType**: Type of activity (see Activity Types below)
- **EntityType**: Type of entity affected (Task, Project, Comment, Assignment, ProjectMember)
- **EntityId**: ID of the affected entity (stored as string for flexibility)
- **ProjectId**: Associated project (for filtering and access control)
- **Description**: Human-readable description template (e.g., "updated task title")
- **OldValues**: JSON object containing old values for update operations
- **NewValues**: JSON object containing new values for update operations
- **IPAddress**: Client IP address for audit purposes
- **UserAgent**: Client user agent for audit purposes
- **CreatedAt**: Timestamp when activity occurred (UTC)

### Activity Types

Activity types follow a consistent naming convention: `{entity}_{action}`

#### Task Activities
- `task_created`
- `task_title_updated`
- `task_description_updated`
- `task_priority_changed`
- `task_status_changed`
- `task_due_date_changed`
- `task_estimated_hours_changed`
- `task_locked`
- `task_unlocked`
- `task_deleted`

#### Assignment Activities
- `assignment_created`
- `assignment_accepted`
- `assignment_confirmed`
- `assignment_removed`
- `evaluation_submitted`

#### Comment Activities
- `comment_added`
- `comment_edited`
- `comment_deleted`
- `comment_liked`
- `comment_unliked`

#### Project Activities
- `project_created`
- `project_name_updated`
- `project_description_updated`
- `project_manager_changed`
- `project_dates_updated`
- `project_archived`
- `project_unarchived`

#### Project Membership Activities
- `member_added`
- `member_role_changed`
- `member_removed`
- `member_left`

### DTOs (Data Transfer Objects)

#### ActivityLogDto

```csharp
public class ActivityLogDto
{
    public long ActivityLogId { get; set; }
    public Guid? UserId { get; set; }
    public string UserName { get; set; }
    public string UserAvatarUrl { get; set; }
    public string ActivityType { get; set; }
    public string EntityType { get; set; }
    public string EntityId { get; set; }
    public string EntityName { get; set; }  // Task title, project name, etc.
    public Guid? ProjectId { get; set; }
    public string ProjectName { get; set; }
    public string Description { get; set; }
    public Dictionary<string, object> OldValues { get; set; }
    public Dictionary<string, object> NewValues { get; set; }
    public DateTime CreatedAt { get; set; }
    public string RelativeTime { get; set; }  // "2 hours ago"
}
```

#### ActivityFilterDto

```csharp
public class ActivityFilterDto
{
    public List<string> ActivityTypes { get; set; }
    public List<Guid> UserIds { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string SearchKeyword { get; set; }
}
```

#### PaginationDto

```csharp
public class PaginationDto
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}
```

#### PagedResult<T>

```csharp
public class PagedResult<T>
{
    public List<T> Items { get; set; }
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
    public bool HasNextPage { get; set; }
    public bool HasPreviousPage { get; set; }
}
```

### Frontend TypeScript Models

```typescript
export interface Activity {
  activityLogId: number;
  userId?: string;
  userName: string;
  userAvatarUrl?: string;
  activityType: string;
  entityType: string;
  entityId: string;
  entityName: string;
  projectId?: string;
  projectName?: string;
  description: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  createdAt: string;
  relativeTime: string;
}

export interface ActivityFilters {
  activityTypes?: string[];
  userIds?: string[];
  startDate?: string;
  endDate?: string;
  searchKeyword?: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
```

### Old/New Values Format

For update operations, old and new values are stored as JSON objects containing only the changed fields:

**Example for task_title_updated:**
```json
{
  "oldValues": {
    "title": "Fix login bug"
  },
  "newValues": {
    "title": "Fix authentication bug in login flow"
  }
}
```

**Example for task_priority_changed:**
```json
{
  "oldValues": {
    "priority": "medium"
  },
  "newValues": {
    "priority": "high"
  }
}
```

**Example for project_dates_updated:**
```json
{
  "oldValues": {
    "startDate": "2024-01-01",
    "endDate": "2024-03-31"
  },
  "newValues": {
    "startDate": "2024-01-15",
    "endDate": "2024-04-30"
  }
}
```

### Activity Description Templates

Activity descriptions are generated using templates with placeholders:

**Vietnamese Templates:**
```csharp
private static readonly Dictionary<string, string> DescriptionTemplates = new()
{
    // Task activities
    { "task_created", "đã tạo nhiệm vụ" },
    { "task_title_updated", "đã cập nhật tiêu đề nhiệm vụ" },
    { "task_description_updated", "đã cập nhật mô tả nhiệm vụ" },
    { "task_priority_changed", "đã thay đổi độ ưu tiên từ {oldValue} sang {newValue}" },
    { "task_status_changed", "đã thay đổi trạng thái từ {oldValue} sang {newValue}" },
    { "task_due_date_changed", "đã thay đổi hạn hoàn thành" },
    { "task_estimated_hours_changed", "đã thay đổi thời gian ước tính" },
    { "task_locked", "đã khóa nhiệm vụ" },
    { "task_unlocked", "đã mở khóa nhiệm vụ" },
    { "task_deleted", "đã xóa nhiệm vụ" },
    
    // Assignment activities
    { "assignment_created", "đã gán nhiệm vụ cho {assigneeName}" },
    { "assignment_accepted", "đã chấp nhận nhiệm vụ" },
    { "assignment_confirmed", "đã xác nhận hoàn thành nhiệm vụ" },
    { "assignment_removed", "đã hủy gán nhiệm vụ của {assigneeName}" },
    { "evaluation_submitted", "đã đánh giá nhiệm vụ với điểm {score}" },
    
    // Comment activities
    { "comment_added", "đã thêm bình luận" },
    { "comment_edited", "đã chỉnh sửa bình luận" },
    { "comment_deleted", "đã xóa bình luận" },
    { "comment_liked", "đã thích bình luận" },
    { "comment_unliked", "đã bỏ thích bình luận" },
    
    // Project activities
    { "project_created", "đã tạo dự án" },
    { "project_name_updated", "đã cập nhật tên dự án" },
    { "project_description_updated", "đã cập nhật mô tả dự án" },
    { "project_manager_changed", "đã thay đổi quản lý dự án" },
    { "project_dates_updated", "đã cập nhật thời gian dự án" },
    { "project_archived", "đã lưu trữ dự án" },
    { "project_unarchived", "đã khôi phục dự án" },
    
    // Project membership activities
    { "member_added", "đã thêm {memberName} vào dự án với vai trò {role}" },
    { "member_role_changed", "đã thay đổi vai trò của {memberName} từ {oldRole} sang {newRole}" },
    { "member_removed", "đã xóa {memberName} khỏi dự án" },
    { "member_left", "đã rời khỏi dự án" }
};
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Activity Creation Completeness

*For any* significant system operation (task creation, task update, assignment, comment, project change, membership change), when the operation completes successfully, an activity log entry SHALL exist with all required fields populated (ActivityType, EntityType, EntityId, UserId, CreatedAt, Description).

**Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 5.1, 5.2, 5.3, 5.4**

### Property 2: Update Activities Capture Old and New Values

*For any* update operation (task field update, project field update, role change), the resulting activity log entry SHALL contain both OldValues and NewValues as JSON objects with the changed fields.

**Validates: Requirements 1.2, 1.4, 1.5, 1.6, 1.7, 4.2, 4.4, 4.5, 5.2, 14.2**

### Property 3: Activity Query Ordering

*For any* activity query (task-level, project-level, or dashboard), the returned activities SHALL be ordered by CreatedAt in descending order (most recent first).

**Validates: Requirements 6.1, 7.3**

### Property 4: Activity Query Pagination

*For any* activity query with pagination parameters, the returned result SHALL contain at most PageSize items, and SHALL include correct pagination metadata (TotalCount, HasNextPage, HasPreviousPage).

**Validates: Requirements 6.6, 19.2**

### Property 5: Project Activity Scope

*For any* project activity query, the returned activities SHALL include all activities where ProjectId matches the queried project OR where the activity's EntityType is "Task" and the task belongs to the project.

**Validates: Requirements 7.1, 7.2, 7.4**

### Property 6: Dashboard Activity Scope

*For any* user dashboard activity query, the returned activities SHALL include only activities from projects where the user is a member, limited to the most recent 100 activities, with activities on assigned tasks appearing before other activities when CreatedAt is equal.

**Validates: Requirements 8.1, 8.2, 8.3, 8.4**

### Property 7: Activity Type Filtering

*For any* activity query with ActivityType filters specified, the returned activities SHALL contain only activities whose ActivityType is in the provided filter list.

**Validates: Requirements 9.2, 9.3**

### Property 8: Date Range Filtering

*For any* activity query with StartDate and/or EndDate specified, the returned activities SHALL have CreatedAt >= StartDate (if provided) AND CreatedAt <= EndDate (if provided).

**Validates: Requirements 10.2**

### Property 9: Date Range Validation

*For any* activity query with both StartDate and EndDate specified, if EndDate is before StartDate, the system SHALL reject the query with a validation error.

**Validates: Requirements 10.4**

### Property 10: Actor Filtering

*For any* activity query with UserId filters specified, the returned activities SHALL contain only activities whose UserId is in the provided filter list.

**Validates: Requirements 11.2, 11.5**

### Property 11: Keyword Search Filtering

*For any* activity query with a search keyword specified, the returned activities SHALL contain only activities where the keyword appears in the Description field or EntityName field (case-insensitive).

**Validates: Requirements 12.2**

### Property 12: Combined Filter Application

*For any* activity query with multiple filters specified (ActivityType, DateRange, UserId, Keyword), the returned activities SHALL satisfy ALL specified filter conditions simultaneously.

**Validates: Requirements 12.4**

### Property 13: Project Member Access Control

*For any* activity query by a non-admin user, the returned activities SHALL include only activities from projects where the user is a current member (RemovedAt IS NULL in ProjectMembers).

**Validates: Requirements 13.1**

### Property 14: Project Manager Access Control

*For any* project activity query by a user with manager role in that project, the returned activities SHALL include all activities for that project regardless of archived status.

**Validates: Requirements 13.2**

### Property 15: Administrator Access Control

*For any* activity query by a user with admin role, the returned activities SHALL include all activities without project membership restrictions.

**Validates: Requirements 13.3**

### Property 16: Archived Project Filtering

*For any* activity query by a non-manager user, the returned activities SHALL exclude activities from projects where IsArchived = true.

**Validates: Requirements 13.4**

### Property 17: Unauthorized Access Rejection

*For any* activity query for a specific task or project, if the requesting user is not a member of the associated project and is not an admin, the system SHALL return an authorization error (403 Forbidden).

**Validates: Requirements 13.5**

### Property 18: Activity Data Completeness

*For any* activity log entry stored in the database, the entry SHALL have non-null values for ActivityLogId, ActivityType, EntityType, EntityId, Description, and CreatedAt.

**Validates: Requirements 14.1**

### Property 19: Activity Metadata Storage

*For any* activity log entry created from an HTTP request, the entry SHALL have IPAddress and UserAgent fields populated from the request context.

**Validates: Requirements 14.3**

### Property 20: UTC Timestamp Storage

*For any* activity log entry, the CreatedAt timestamp SHALL be stored in UTC timezone (DateTimeKind.Utc).

**Validates: Requirements 14.4**

### Property 21: Activity Archival by Retention Period

*For any* activity log entry where CreatedAt is older than the configured retention period, when the retention policy executes, the activity SHALL be moved to archive storage.

**Validates: Requirements 15.2, 15.5**

### Property 22: Retention Policy Execution Logging

*For any* execution of the retention policy cleanup process, an audit log entry SHALL be created recording the execution time, number of activities archived, and any errors encountered.

**Validates: Requirements 15.6**

### Property 23: Activity Grouping by Time Window

*For any* set of activities by the same user on the same entity within a 5-minute window, the display logic SHALL group them together with a single timestamp and expandable details.

**Validates: Requirements 16.1**

### Property 24: Bulk Update Activity Grouping

*For any* single operation that updates multiple fields of an entity, the system SHALL create one activity log entry with all changed fields in the OldValues and NewValues JSON objects.

**Validates: Requirements 16.2**

### Property 25: Activity Count Aggregation

*For any* activity query context, the system SHALL provide accurate counts of activities grouped by ActivityType.

**Validates: Requirements 16.4**

### Property 26: Daily Activity Summary Calculation

*For any* date, the system SHALL calculate the total number of activities and identify the most active users (by activity count) for that date.

**Validates: Requirements 16.5**

### Property 27: Export Authorization

*For any* export request, if the requesting user does not have manager or admin role, the system SHALL reject the request with an authorization error.

**Validates: Requirements 17.1**

### Property 28: Export Data Completeness

*For any* activity export (CSV or JSON), the exported data SHALL include all activities matching the current filters and SHALL contain all fields: ActivityLogId, UserId, UserName, ActivityType, EntityType, EntityId, EntityName, ProjectId, ProjectName, Description, OldValues, NewValues, CreatedAt.

**Validates: Requirements 17.2, 17.3, 17.4**

### Property 29: Export Size Limitation

*For any* export request, the system SHALL limit the export to a maximum of 10,000 activity entries, returning the most recent activities if the filter matches more than 10,000.

**Validates: Requirements 17.5**

### Property 30: Export Operation Logging

*For any* successful export operation, an activity log entry SHALL be created recording the export action, the user who performed it, the filter criteria, and the number of activities exported.

**Validates: Requirements 17.6**

### Property 31: Real-Time Filter Application

*For any* new activity that occurs while a user is viewing a filtered activity feed, the activity SHALL only appear in the feed if it matches all currently applied filters.

**Validates: Requirements 18.5**

### Property 32: Slow Query Performance Logging

*For any* activity query that takes longer than 2 seconds to execute, a performance warning log entry SHALL be created with the query parameters and execution time.

**Validates: Requirements 19.5**

### Property 33: Notification Triggering for Assigned Tasks

*For any* activity on a task where a user is currently assigned, a notification SHALL be created for that assigned user with the activity details.

**Validates: Requirements 20.1**

### Property 34: Notification Triggering for Watched Tasks

*For any* comment activity on a task that a user is watching, a notification SHALL be created for that user.

**Validates: Requirements 20.2**

### Property 35: Notification Triggering for Mentions

*For any* comment activity that contains a user mention (@username), a notification SHALL be created for the mentioned user with the activity context.

**Validates: Requirements 20.3**

### Property 36: Notification Preference Filtering

*For any* activity that would trigger a notification, if the target user has disabled notifications for that ActivityType in their preferences, no notification SHALL be created.

**Validates: Requirements 20.4**

### Property 37: Notification Content Completeness

*For any* notification created from an activity, the notification SHALL include the activity description, actor name, entity name, and a navigation link to the related entity.

**Validates: Requirements 20.5**

### Property 38: Primary Operation Success Despite Logging Failure

*For any* system operation that creates an activity log, if the activity log creation fails, the primary operation SHALL still complete successfully and return success to the user.

**Validates: Requirements 21.1**

### Property 39: Activity Log Write Retry

*For any* failed activity log write operation, the system SHALL retry the write up to 3 times with exponential backoff (1s, 2s, 4s) before giving up.

**Validates: Requirements 21.3**

### Property 40: Activity Log Queuing During Outage

*For any* activity log write operation that fails due to database unavailability, the activity data SHALL be queued in a persistent queue for later processing when the database becomes available.

**Validates: Requirements 21.5**

## Error Handling

### Activity Capture Errors

**Principle**: Activity logging failures MUST NOT impact primary business operations.

#### Strategy

1. **Try-Catch Wrapping**: All activity capture calls are wrapped in try-catch blocks
2. **Async Queuing**: Activities are queued to a background processor
3. **Retry Logic**: Failed writes are retried with exponential backoff (3 attempts)
4. **Fallback Queue**: During database outages, activities are queued to persistent storage (Redis/File)
5. **Error Logging**: All activity logging failures are logged to system logs
6. **Monitoring**: Activity logging failure rate is monitored with alerts at >5% failure rate

#### Implementation Example

```csharp
public async Task LogTaskCreatedAsync(Task task, Guid userId, HttpContext context)
{
    try
    {
        var activityData = new ActivityLogData
        {
            UserId = userId,
            ActivityType = "task_created",
            EntityType = "Task",
            EntityId = task.TaskId.ToString(),
            ProjectId = task.ProjectId,
            Description = "đã tạo nhiệm vụ",
            IPAddress = context.Connection.RemoteIpAddress?.ToString(),
            UserAgent = context.Request.Headers["User-Agent"].ToString(),
            CreatedAt = DateTime.UtcNow
        };
        
        // Queue for async processing
        await _activityQueue.EnqueueAsync(activityData);
    }
    catch (Exception ex)
    {
        // Log error but don't throw - primary operation must succeed
        _logger.LogError(ex, "Failed to queue activity log for task creation. TaskId: {TaskId}", task.TaskId);
        _metrics.IncrementActivityLogFailure();
    }
}
```

### Activity Retrieval Errors

**Principle**: Activity retrieval failures should be handled gracefully with user-friendly messages.

#### Error Scenarios

1. **Database Connection Failure**
   - Return: 503 Service Unavailable
   - Message: "Unable to load activities. Please try again later."
   - Action: Log error, alert operations team

2. **Query Timeout**
   - Return: 504 Gateway Timeout
   - Message: "Activity query took too long. Try narrowing your filters."
   - Action: Log slow query warning

3. **Authorization Failure**
   - Return: 403 Forbidden
   - Message: "You don't have permission to view these activities."
   - Action: Log unauthorized access attempt

4. **Invalid Filter Parameters**
   - Return: 400 Bad Request
   - Message: "Invalid filter parameters. End date must be after start date."
   - Action: Return validation errors

### Export Errors

#### Error Scenarios

1. **Export Too Large**
   - Return: 400 Bad Request
   - Message: "Export limited to 10,000 activities. Please narrow your filters."
   - Action: Return current filter match count

2. **Export Generation Failure**
   - Return: 500 Internal Server Error
   - Message: "Failed to generate export. Please try again."
   - Action: Log error with filter parameters

3. **Unauthorized Export**
   - Return: 403 Forbidden
   - Message: "Only managers and administrators can export activity logs."
   - Action: Log unauthorized export attempt

### Real-Time Update Errors

#### Error Scenarios

1. **Polling Failure**
   - Action: Continue with exponential backoff (5s, 10s, 30s, 60s)
   - UI: Show "Connection issues" indicator
   - Fallback: Manual refresh button

2. **WebSocket Disconnection**
   - Action: Attempt reconnection with exponential backoff
   - UI: Show "Reconnecting..." indicator
   - Fallback: Switch to polling mode

### Validation Errors

#### Input Validation

1. **Date Range Validation**
   ```csharp
   if (filter.EndDate.HasValue && filter.StartDate.HasValue && 
       filter.EndDate < filter.StartDate)
   {
       return BadRequest("End date must be after start date");
   }
   ```

2. **Pagination Validation**
   ```csharp
   if (pagination.PageSize < 1 || pagination.PageSize > 100)
   {
       return BadRequest("Page size must be between 1 and 100");
   }
   ```

3. **Entity ID Validation**
   ```csharp
   if (!Guid.TryParse(entityId, out var parsedId))
   {
       return BadRequest("Invalid entity ID format");
   }
   ```


## Testing Strategy

### Overview

The Activity Logs feature will be tested using a dual approach combining unit tests for specific scenarios and property-based tests for universal correctness properties.

### Property-Based Testing

**Library**: We will use **FSCheck** (for C#/.NET) or **fast-check** (for TypeScript/JavaScript) for property-based testing.

**Configuration**: Each property test will run a minimum of 100 iterations to ensure comprehensive coverage through randomization.

**Tagging**: Each property test will reference its corresponding design document property using comments.

### Property Test Coverage

The following correctness properties will be implemented as property-based tests:

- **Activity Creation Properties (Properties 1-2)**: Test that all operations create activity logs and update operations capture old/new values
- **Query and Filtering Properties (Properties 3-12)**: Test ordering, pagination, filtering by type/date/actor/keyword
- **Access Control Properties (Properties 13-17)**: Test project membership restrictions and role-based access
- **Data Storage Properties (Properties 18-20)**: Test required fields, metadata capture, UTC timestamps
- **Retention and Archival Properties (Properties 21-22)**: Test archival and retention logging
- **Grouping and Aggregation Properties (Properties 23-26)**: Test time-window grouping and aggregations
- **Export Properties (Properties 27-30)**: Test export authorization, completeness, and limits
- **Notification Properties (Properties 33-37)**: Test notification triggering and content
- **Error Handling Properties (Properties 38-40)**: Test graceful degradation and retry logic

### Unit Testing

Unit tests will focus on specific examples, edge cases, and integration points that complement property-based tests.

Key unit test areas:
- Activity capture service tests for each activity type
- Activity service tests for querying and filtering
- Authorization tests for role-based access control
- Export tests for CSV and JSON formats
- Error handling tests for failure scenarios
- Frontend component tests for UI interactions

### Integration Tests

Integration tests will verify end-to-end workflows:
1. Task Creation Flow: Create task → Verify activity log → Verify notification
2. Activity Feed Flow: Create multiple activities → Query with filters → Verify results
3. Export Flow: Create activities → Export as CSV → Verify file content
4. Real-Time Update Flow: Create activity → Verify polling returns new activity

### Test Coverage Goals

- **Unit Test Coverage**: Minimum 80% code coverage
- **Property Test Coverage**: All 40 correctness properties implemented
- **Integration Test Coverage**: All major user workflows covered
- **Performance Test Coverage**: All performance requirements validated

