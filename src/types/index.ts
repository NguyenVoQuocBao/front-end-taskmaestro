export type UserRole = 'admin' | 'manager' | 'member';
export type TaskStatus = 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';
export type TaskPriority = 'Low' | 'Medium' | 'High';
export type ProjectRole = 'manager' | 'member' | 'viewer';

export interface User {
  userId: string;
  username: string;
  email: string;
  fullName?: string;
  displayName: string;
  phone?: string;
  avatarUrl?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Project {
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

export interface Task {
  taskId: string;
  projectId: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  estimatedHours?: number;
  isLocked: boolean;
  createdBy?: string;
  createdAt: string;
  // Workflow fields
  assignedTo?: string; // Deprecated - single assignment
  acceptedAt?: string;
  confirmedAt?: string;
  confirmedBy?: string;
  // Multiple assignment
  assignments?: TaskAssignment[];
  assignedUsers?: User[];
}

export interface TaskAssignment {
  taskAssignmentId: string;
  taskId: string;
  assigneeUserId: string;
  assignedBy?: string;
  assignedAt: string;
  acceptedAt?: string;
  confirmedAt?: string;
  confirmedBy?: string;
}

export interface TaskComment {
  commentId: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Department {
  departmentId: number;
  code?: string;
  name: string;
  description?: string;
  isActive: boolean;
}

export interface Team {
  teamId: number;
  departmentId: number;
  code?: string;
  name: string;
  description?: string;
  isActive: boolean;
}

// Notification types
export interface Notification {
  notificationId: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

export interface NotificationPreference {
  notificationPreferenceId: string;
  userId: string;
  notificationType: string;
  isEmailEnabled: boolean;
  isInAppEnabled: boolean;
  isPushEnabled: boolean;
}

export interface NotificationStats {
  totalCount: number;
  unreadCount: number;
  todayCount: number;
  weekCount: number;
}
