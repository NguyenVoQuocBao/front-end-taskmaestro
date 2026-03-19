import api from '@/lib/api';
import * as signalR from '@microsoft/signalr';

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

export interface CreateNotificationRequest {
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, any>;
}

class NotificationService {
  private connection: signalR.HubConnection | null = null;
  private listeners: ((notification: Notification) => void)[] = [];

  constructor() {
    this.initializeSignalR();
  }

  // SignalR Connection - Tạm thời disable vì backend chưa có NotificationHub
  private async initializeSignalR() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('🔐 Không có token - bỏ qua SignalR connection');
        return;
      }

      console.log('📡 SignalR connection tạm thời disabled - backend chưa có NotificationHub endpoint');
      console.log('💡 Để enable: thêm NotificationHub vào backend và uncomment code bên dưới');
      return;

      /* TODO: Enable khi backend có NotificationHub
      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/notificationHub`, {
          accessTokenFactory: () => token
        })
        .withAutomaticReconnect()
        .build();

      this.connection.on('ReceiveNotification', (notification: Notification) => {
        console.log('📨 Received notification:', notification);
        this.listeners.forEach(listener => listener(notification));
      });

      await this.connection.start();
      console.log('🔗 SignalR connected for notifications');
      */
    } catch (error) {
      console.error('❌ SignalR connection failed:', error);
    }
  }

  // Subscribe to real-time notifications
  onNotificationReceived(callback: (notification: Notification) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  // API Methods
  async getNotifications(page = 1, pageSize = 20, isRead?: boolean): Promise<{
    items: Notification[];
    totalCount: number;
    hasNextPage: boolean;
  }> {
    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString(),
    });
    
    if (isRead !== undefined) {
      params.append('isRead', isRead.toString());
    }

    const response = await api.get(`/Notifications?${params.toString()}`);
    return response.data;
  }

  async getNotificationById(id: string): Promise<Notification> {
    const response = await api.get(`/Notifications/${id}`);
    return response.data;
  }

  async markAsRead(id: string): Promise<void> {
    await api.put(`/Notifications/${id}/read`);
  }

  async markAsUnread(id: string): Promise<void> {
    await api.put(`/Notifications/${id}/unread`);
  }

  async markAllAsRead(): Promise<void> {
    await api.put('/Notifications/mark-all-read');
  }

  async deleteNotification(id: string): Promise<void> {
    await api.delete(`/Notifications/${id}`);
  }

  async deleteAllRead(): Promise<void> {
    await api.delete('/Notifications/delete-all-read');
  }

  async getNotificationStats(): Promise<NotificationStats> {
    const response = await api.get('/Notifications/stats');
    return response.data;
  }

  // Preferences
  async getPreferences(): Promise<NotificationPreference[]> {
    const response = await api.get('/Notifications/preferences');
    return response.data;
  }

  async updatePreference(preference: Partial<NotificationPreference>): Promise<void> {
    await api.put('/Notifications/preferences', preference);
  }

  async updatePreferences(preferences: Partial<NotificationPreference>[]): Promise<void> {
    await api.put('/Notifications/preferences/bulk', preferences);
  }

  // Admin methods
  async createNotification(request: CreateNotificationRequest): Promise<Notification> {
    const response = await api.post('/Notifications', request);
    return response.data;
  }

  async sendBulkNotifications(requests: CreateNotificationRequest[]): Promise<void> {
    await api.post('/Notifications/bulk', requests);
  }

  // Test methods
  async sendTestNotification(): Promise<void> {
    await api.post('/Notifications/test');
  }

  // Cleanup
  disconnect() {
    if (this.connection) {
      this.connection.stop();
      this.connection = null;
    }
    this.listeners = [];
  }
}

export const notificationService = new NotificationService();
export default notificationService;