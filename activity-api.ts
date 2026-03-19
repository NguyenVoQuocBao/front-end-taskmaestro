// API client cho Activity Logs - MVP version

import api from './src/lib/api';
import { Activity, PagedResult, PaginationParams } from './activity-types';

export class ActivityApi {
  /**
   * Lấy danh sách activities với pagination
   */
  static async getActivities(params: PaginationParams = { page: 1, pageSize: 50 }): Promise<PagedResult<Activity>> {
    const response = await api.get('/activity', { params });
    return response.data;
  }

  /**
   * Lấy activities của một task cụ thể
   */
  static async getTaskActivities(
    taskId: string, 
    params: PaginationParams = { page: 1, pageSize: 50 }
  ): Promise<PagedResult<Activity>> {
    const response = await api.get(`/activity/task/${taskId}`, { params });
    return response.data;
  }

  /**
   * Lấy activities của một project cụ thể
   */
  static async getProjectActivities(
    projectId: string, 
    params: PaginationParams = { page: 1, pageSize: 50 }
  ): Promise<PagedResult<Activity>> {
    const response = await api.get(`/activity/project/${projectId}`, { params });
    return response.data;
  }
}

// Convenience functions for easier usage
export const activityApi = {
  /**
   * Get all activities with pagination
   */
  getActivities: (page = 1, pageSize = 50) => 
    ActivityApi.getActivities({ page, pageSize }),

  /**
   * Get task activities with pagination
   */
  getTaskActivities: (taskId: string, page = 1, pageSize = 50) =>
    ActivityApi.getTaskActivities(taskId, { page, pageSize }),

  /**
   * Get project activities with pagination
   */
  getProjectActivities: (projectId: string, page = 1, pageSize = 50) =>
    ActivityApi.getProjectActivities(projectId, { page, pageSize }),
};

// React hooks for activity data (optional - for future use)
export const useActivities = (page = 1, pageSize = 50) => {
  // This would use React Query or SWR in a real implementation
  // For MVP, just return the API call
  return {
    data: null,
    loading: false,
    error: null,
    refetch: () => activityApi.getActivities(page, pageSize)
  };
};

export const useTaskActivities = (taskId: string, page = 1, pageSize = 50) => {
  return {
    data: null,
    loading: false,
    error: null,
    refetch: () => activityApi.getTaskActivities(taskId, page, pageSize)
  };
};

export const useProjectActivities = (projectId: string, page = 1, pageSize = 50) => {
  return {
    data: null,
    loading: false,
    error: null,
    refetch: () => activityApi.getProjectActivities(projectId, page, pageSize)
  };
};

export default ActivityApi;