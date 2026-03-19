import { useEffect, useState, useCallback } from 'react';
import { Bell, X, CheckCircle, AlertCircle, Info, AlertTriangle, Settings, Trash2, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import notificationService, { Notification, NotificationStats } from '@/services/NotificationService';
import NotificationToast from './NotificationToast';

interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  duration?: number;
  actionUrl?: string;
}

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  // Load notifications
  const loadNotifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const [notificationsData, statsData] = await Promise.all([
        notificationService.getNotifications(1, 50, filter === 'unread' ? false : undefined),
        notificationService.getNotificationStats()
      ]);
      
      setNotifications(notificationsData.items);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      showToast('error', 'Lỗi', 'Không thể tải thông báo');
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  // Show toast notification
  const showToast = (type: ToastNotification['type'], title: string, message: string, actionUrl?: string) => {
    const toast: ToastNotification = {
      id: Date.now().toString(),
      type,
      title,
      message,
      actionUrl,
      duration: type === 'error' ? 8000 : 5000,
    };
    
    setToasts(prev => [toast, ...prev.slice(0, 4)]);
    
    // Play notification sound
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
      audio.volume = 0.2;
      audio.play().catch(() => {});
    } catch (e) {
      console.log('Cannot play notification sound:', e);
    }
  };

  // Handle real-time notifications
  useEffect(() => {
    const unsubscribe = notificationService.onNotificationReceived((notification) => {
      console.log('📨 Real-time notification received:', notification);
      
      // Add to notifications list
      setNotifications(prev => [notification, ...prev]);
      
      // Update stats
      setStats(prev => prev ? {
        ...prev,
        totalCount: prev.totalCount + 1,
        unreadCount: prev.unreadCount + 1,
      } : null);
      
      // Show toast
      showToast(
        getNotificationToastType(notification.type),
        notification.title,
        notification.message,
        getNotificationActionUrl(notification)
      );
    });

    return unsubscribe;
  }, []);

  // Load notifications on mount and filter change
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Mark notification as read
  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => n.notificationId === notificationId ? { ...n, isRead: true, readAt: new Date().toISOString() } : n)
      );
      setStats(prev => prev ? { ...prev, unreadCount: Math.max(0, prev.unreadCount - 1) } : null);
    } catch (error) {
      console.error('Failed to mark as read:', error);
      showToast('error', 'Lỗi', 'Không thể đánh dấu đã đọc');
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true, readAt: new Date().toISOString() })));
      setStats(prev => prev ? { ...prev, unreadCount: 0 } : null);
      showToast('success', 'Thành công', 'Đã đánh dấu tất cả thông báo là đã đọc');
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      showToast('error', 'Lỗi', 'Không thể đánh dấu tất cả đã đọc');
    }
  };

  // Delete notification
  const handleDelete = async (notificationId: string) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n.notificationId !== notificationId));
      setStats(prev => {
        if (!prev) return null;
        const notification = notifications.find(n => n.notificationId === notificationId);
        return {
          ...prev,
          totalCount: prev.totalCount - 1,
          unreadCount: notification && !notification.isRead ? prev.unreadCount - 1 : prev.unreadCount,
        };
      });
    } catch (error) {
      console.error('Failed to delete notification:', error);
      showToast('error', 'Lỗi', 'Không thể xóa thông báo');
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.notificationId);
    }
    
    const actionUrl = getNotificationActionUrl(notification);
    if (actionUrl) {
      navigate(actionUrl);
      setIsOpen(false);
    }
  };

  // Handle toast action
  const handleToastAction = (toast: ToastNotification) => {
    if (toast.actionUrl) {
      navigate(toast.actionUrl);
    }
  };

  // Remove toast
  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Get notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'task_assigned':
      case 'task_updated':
      case 'task_completed':
        return <CheckCircle size={16} color="#10b981" />;
      case 'project_invitation':
      case 'project_updated':
        return <Info size={16} color="#3b82f6" />;
      case 'deadline_reminder':
        return <AlertTriangle size={16} color="#f59e0b" />;
      case 'system_alert':
        return <AlertCircle size={16} color="#ef4444" />;
      default:
        return <Bell size={16} color="#6b7280" />;
    }
  };

  // Get toast type from notification type
  const getNotificationToastType = (type: string): ToastNotification['type'] => {
    switch (type) {
      case 'task_completed':
      case 'project_completed':
        return 'success';
      case 'deadline_reminder':
      case 'task_overdue':
        return 'warning';
      case 'system_alert':
      case 'error':
        return 'error';
      default:
        return 'info';
    }
  };

  // Get action URL from notification
  const getNotificationActionUrl = (notification: Notification): string | undefined => {
    if (notification.data) {
      if (notification.data.taskId) {
        return `/tasks/${notification.data.taskId}`;
      }
      if (notification.data.projectId) {
        return `/projects/${notification.data.projectId}`;
      }
    }
    return undefined;
  };

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Vừa xong';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  const unreadCount = stats?.unreadCount || 0;
  const filteredNotifications = notifications.filter(n => 
    filter === 'all' || !n.isRead
  );

  return (
    <>
      {/* Notification Bell Button */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            position: 'relative',
            padding: '8px 12px',
            background: isOpen ? '#2563eb' : '#f3f4f6',
            color: isOpen ? 'white' : '#374151',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s',
          }}
        >
          <Bell size={16} />
          Thông báo
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-6px',
              right: '-6px',
              background: '#dc2626',
              color: 'white',
              borderRadius: '50%',
              width: '20px',
              height: '20px',
              fontSize: '11px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
            }}>
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Notification Panel */}
        {isOpen && (
          <div style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            width: '420px',
            maxHeight: '600px',
            background: 'white',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            zIndex: 1000,
            marginTop: '8px',
          }}>
            {/* Header */}
            <div style={{
              padding: '16px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                  Thông báo
                </h3>
                {stats && (
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
                    {stats.unreadCount} chưa đọc • {stats.totalCount} tổng cộng
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  onClick={() => navigate('/notifications/preferences')}
                  style={{
                    padding: '4px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    borderRadius: '4px',
                  }}
                  title="Cài đặt thông báo"
                >
                  <Settings size={16} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px',
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Filter Tabs */}
            <div style={{
              display: 'flex',
              borderBottom: '1px solid #e5e7eb',
            }}>
              <button
                onClick={() => setFilter('all')}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: filter === 'all' ? '#f3f4f6' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: filter === 'all' ? '600' : 'normal',
                }}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilter('unread')}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: filter === 'unread' ? '#f3f4f6' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: filter === 'unread' ? '600' : 'normal',
                }}
              >
                Chưa đọc ({unreadCount})
              </button>
            </div>

            {/* Actions */}
            {unreadCount > 0 && (
              <div style={{
                padding: '12px 16px',
                borderBottom: '1px solid #e5e7eb',
                background: '#f9fafb',
              }}>
                <button
                  onClick={handleMarkAllAsRead}
                  style={{
                    padding: '6px 12px',
                    background: '#2563eb',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Check size={14} />
                  Đánh dấu tất cả đã đọc
                </button>
              </div>
            )}

            {/* Notifications List */}
            <div style={{
              maxHeight: '400px',
              overflowY: 'auto',
            }}>
              {isLoading ? (
                <div style={{
                  padding: '40px 20px',
                  textAlign: 'center',
                  color: '#6b7280',
                }}>
                  Đang tải...
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div style={{
                  padding: '40px 20px',
                  textAlign: 'center',
                  color: '#6b7280',
                }}>
                  <Bell size={32} color="#d1d5db" />
                  <p style={{ margin: '8px 0 0 0' }}>
                    {filter === 'unread' ? 'Không có thông báo chưa đọc' : 'Chưa có thông báo nào'}
                  </p>
                </div>
              ) : (
                filteredNotifications.map(notification => (
                  <div
                    key={notification.notificationId}
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid #f3f4f6',
                      background: notification.isRead ? 'white' : '#f0f9ff',
                      cursor: 'pointer',
                      transition: 'background 0.2s',
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'flex-start',
                    }}
                    onClick={() => handleNotificationClick(notification)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = notification.isRead ? '#f9fafb' : '#e0f2fe';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = notification.isRead ? 'white' : '#f0f9ff';
                    }}
                  >
                    <div style={{ marginTop: '2px' }}>
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '8px',
                        marginBottom: '4px',
                      }}>
                        <span style={{
                          fontSize: '14px',
                          fontWeight: notification.isRead ? 'normal' : '600',
                          color: '#1f2937',
                          lineHeight: '1.4',
                        }}>
                          {notification.title}
                        </span>
                        {!notification.isRead && (
                          <div style={{
                            width: '8px',
                            height: '8px',
                            background: '#2563eb',
                            borderRadius: '50%',
                            flexShrink: 0,
                            marginTop: '4px',
                          }} />
                        )}
                      </div>
                      <p style={{
                        margin: 0,
                        fontSize: '13px',
                        color: '#6b7280',
                        lineHeight: '1.4',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}>
                        {notification.message}
                      </p>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '6px',
                      }}>
                        <span style={{
                          fontSize: '11px',
                          color: '#9ca3af',
                        }}>
                          {formatRelativeTime(notification.createdAt)}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(notification.notificationId);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '2px',
                            opacity: 0.5,
                            borderRadius: '2px',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = '1';
                            e.currentTarget.style.background = 'rgba(0,0,0,0.1)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = '0.5';
                            e.currentTarget.style.background = 'none';
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Toast Notifications */}
      <NotificationToast
        notifications={toasts}
        onRemove={removeToast}
        onAction={handleToastAction}
      />
    </>
  );
}