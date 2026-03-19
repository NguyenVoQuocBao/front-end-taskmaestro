// TypeScript types cho Activity Logs - MVP version

export interface Activity {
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
  createdAt: string;
  relativeTime: string;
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

// Activity type constants
export const ACTIVITY_TYPES = {
  // Task activities
  TASK_CREATED: 'task_created',
  TASK_UPDATED: 'task_updated',
  TASK_DELETED: 'task_deleted',
  TASK_STATUS_CHANGED: 'task_status_changed',
  
  // Project activities
  PROJECT_CREATED: 'project_created',
  PROJECT_UPDATED: 'project_updated',
  PROJECT_ARCHIVED: 'project_archived',
  PROJECT_UNARCHIVED: 'project_unarchived',
  
  // Assignment activities
  ASSIGNMENT_CREATED: 'assignment_created',
  ASSIGNMENT_ACCEPTED: 'assignment_accepted',
  ASSIGNMENT_REMOVED: 'assignment_removed',
  
  // Comment activities
  COMMENT_ADDED: 'comment_added',
  COMMENT_EDITED: 'comment_edited',
  COMMENT_DELETED: 'comment_deleted'
} as const;

export type ActivityType = typeof ACTIVITY_TYPES[keyof typeof ACTIVITY_TYPES];

// Vietnamese display names for activity types
export const ACTIVITY_TYPE_NAMES: Record<ActivityType, string> = {
  [ACTIVITY_TYPES.TASK_CREATED]: 'Tạo nhiệm vụ',
  [ACTIVITY_TYPES.TASK_UPDATED]: 'Cập nhật nhiệm vụ',
  [ACTIVITY_TYPES.TASK_DELETED]: 'Xóa nhiệm vụ',
  [ACTIVITY_TYPES.TASK_STATUS_CHANGED]: 'Thay đổi trạng thái',
  
  [ACTIVITY_TYPES.PROJECT_CREATED]: 'Tạo dự án',
  [ACTIVITY_TYPES.PROJECT_UPDATED]: 'Cập nhật dự án',
  [ACTIVITY_TYPES.PROJECT_ARCHIVED]: 'Lưu trữ dự án',
  [ACTIVITY_TYPES.PROJECT_UNARCHIVED]: 'Khôi phục dự án',
  
  [ACTIVITY_TYPES.ASSIGNMENT_CREATED]: 'Gán nhiệm vụ',
  [ACTIVITY_TYPES.ASSIGNMENT_ACCEPTED]: 'Chấp nhận nhiệm vụ',
  [ACTIVITY_TYPES.ASSIGNMENT_REMOVED]: 'Hủy gán nhiệm vụ',
  
  [ACTIVITY_TYPES.COMMENT_ADDED]: 'Thêm bình luận',
  [ACTIVITY_TYPES.COMMENT_EDITED]: 'Chỉnh sửa bình luận',
  [ACTIVITY_TYPES.COMMENT_DELETED]: 'Xóa bình luận'
};

// Icons for activity types (using common icon names)
export const ACTIVITY_TYPE_ICONS: Record<ActivityType, string> = {
  [ACTIVITY_TYPES.TASK_CREATED]: 'plus-circle',
  [ACTIVITY_TYPES.TASK_UPDATED]: 'edit',
  [ACTIVITY_TYPES.TASK_DELETED]: 'trash',
  [ACTIVITY_TYPES.TASK_STATUS_CHANGED]: 'arrow-right',
  
  [ACTIVITY_TYPES.PROJECT_CREATED]: 'folder-plus',
  [ACTIVITY_TYPES.PROJECT_UPDATED]: 'folder-edit',
  [ACTIVITY_TYPES.PROJECT_ARCHIVED]: 'archive',
  [ACTIVITY_TYPES.PROJECT_UNARCHIVED]: 'folder-open',
  
  [ACTIVITY_TYPES.ASSIGNMENT_CREATED]: 'user-plus',
  [ACTIVITY_TYPES.ASSIGNMENT_ACCEPTED]: 'check-circle',
  [ACTIVITY_TYPES.ASSIGNMENT_REMOVED]: 'user-minus',
  
  [ACTIVITY_TYPES.COMMENT_ADDED]: 'message-circle',
  [ACTIVITY_TYPES.COMMENT_EDITED]: 'edit-3',
  [ACTIVITY_TYPES.COMMENT_DELETED]: 'message-square-x'
};