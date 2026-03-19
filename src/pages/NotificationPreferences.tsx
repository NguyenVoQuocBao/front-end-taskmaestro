import { useEffect, useState } from 'react';
import { ArrowLeft, Bell, Mail, Smartphone, Save, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import notificationService, { NotificationPreference } from '@/services/NotificationService';

interface NotificationTypeConfig {
  type: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  category: 'tasks' | 'projects' | 'comments' | 'system';
}

const notificationTypes: NotificationTypeConfig[] = [
  {
    type: 'task_assigned',
    label: 'Gán công việc',
    description: 'Khi bạn được gán một công việc mới',
    icon: <Bell size={16} />,
    category: 'tasks',
  },
  {
    type: 'task_updated',
    label: 'Cập nhật công việc',
    description: 'Khi công việc của bạn được cập nhật',
    icon: <Bell size={16} />,
    category: 'tasks',
  },
  {
    type: 'task_completed',
    label: 'Hoàn thành công việc',
    description: 'Khi công việc được đánh dấu hoàn thành',
    icon: <Bell size={16} />,
    category: 'tasks',
  },
  {
    type: 'task_deadline_reminder',
    label: 'Nhắc nhở deadline',
    description: 'Nhắc nhở trước khi công việc hết hạn',
    icon: <Bell size={16} />,
    category: 'tasks',
  },
  {
    type: 'project_invitation',
    label: 'Lời mời dự án',
    description: 'Khi bạn được mời tham gia dự án',
    icon: <Bell size={16} />,
    category: 'projects',
  },
  {
    type: 'project_updated',
    label: 'Cập nhật dự án',
    description: 'Khi dự án của bạn được cập nhật',
    icon: <Bell size={16} />,
    category: 'projects',
  },
  {
    type: 'comment_added',
    label: 'Bình luận mới',
    description: 'Khi có bình luận mới trên công việc của bạn',
    icon: <Bell size={16} />,
    category: 'comments',
  },
  {
    type: 'comment_mentioned',
    label: 'Được nhắc đến',
    description: 'Khi bạn được nhắc đến trong bình luận',
    icon: <Bell size={16} />,
    category: 'comments',
  },
  {
    type: 'system_maintenance',
    label: 'Bảo trì hệ thống',
    description: 'Thông báo về bảo trì và cập nhật hệ thống',
    icon: <Bell size={16} />,
    category: 'system',
  },
];

const categoryLabels = {
  tasks: 'Công việc',
  projects: 'Dự án',
  comments: 'Bình luận',
  system: 'Hệ thống',
};

export default function NotificationPreferences() {
  const [preferences, setPreferences] = useState<NotificationPreference[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      setIsLoading(true);
      const data = await notificationService.getPreferences();
      setPreferences(data);
    } catch (error) {
      console.error('Failed to load preferences:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreference = (type: string, channel: 'email' | 'inApp' | 'push', enabled: boolean) => {
    setPreferences(prev => {
      const existing = prev.find(p => p.notificationType === type);
      if (existing) {
        return prev.map(p => 
          p.notificationType === type 
            ? {
                ...p,
                [`is${channel.charAt(0).toUpperCase() + channel.slice(1)}Enabled`]: enabled
              }
            : p
        );
      } else {
        // Create new preference
        const newPref: NotificationPreference = {
          notificationPreferenceId: '',
          userId: '',
          notificationType: type,
          isEmailEnabled: channel === 'email' ? enabled : false,
          isInAppEnabled: channel === 'inApp' ? enabled : true,
          isPushEnabled: channel === 'push' ? enabled : false,
        };
        return [...prev, newPref];
      }
    });
    setHasChanges(true);
  };

  const getPreference = (type: string): NotificationPreference => {
    return preferences.find(p => p.notificationType === type) || {
      notificationPreferenceId: '',
      userId: '',
      notificationType: type,
      isEmailEnabled: false,
      isInAppEnabled: true,
      isPushEnabled: false,
    };
  };

  const savePreferences = async () => {
    try {
      setIsSaving(true);
      await notificationService.updatePreferences(preferences);
      setHasChanges(false);
      
      // Show success message
      const event = new CustomEvent('showToast', {
        detail: {
          type: 'success',
          title: 'Thành công',
          message: 'Đã lưu cài đặt thông báo',
        }
      });
      window.dispatchEvent(event);
    } catch (error) {
      console.error('Failed to save preferences:', error);
      const event = new CustomEvent('showToast', {
        detail: {
          type: 'error',
          title: 'Lỗi',
          message: 'Không thể lưu cài đặt thông báo',
        }
      });
      window.dispatchEvent(event);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleAllForChannel = (channel: 'email' | 'inApp' | 'push', enabled: boolean) => {
    notificationTypes.forEach(type => {
      updatePreference(type.type, channel, enabled);
    });
  };

  const groupedTypes = notificationTypes.reduce((acc, type) => {
    if (!acc[type.category]) {
      acc[type.category] = [];
    }
    acc[type.category].push(type);
    return acc;
  }, {} as Record<string, NotificationTypeConfig[]>);

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <RefreshCw size={32} className="animate-spin" />
        <p style={{ marginTop: 16, color: '#6b7280' }}>Đang tải cài đặt...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 30 }}>
        <Link 
          to="/" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 8, 
            color: '#2563eb', 
            textDecoration: 'none' 
          }}
        >
          <ArrowLeft size={20} />
          Quay lại
        </Link>
        <div>
          <h1 style={{ fontSize: 28, margin: 0 }}>Cài đặt thông báo</h1>
          <p style={{ color: '#6b7280', margin: '4px 0 0 0' }}>
            Quản lý cách bạn nhận thông báo từ TaskMaestro
          </p>
        </div>
      </div>

      {hasChanges && (
        <div style={{
          padding: 16,
          background: '#fef3c7',
          border: '1px solid #f59e0b',
          borderRadius: 8,
          marginBottom: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{ color: '#92400e' }}>
            Bạn có thay đổi chưa được lưu
          </span>
          <button
            onClick={savePreferences}
            disabled={isSaving}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <Save size={16} />
            {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      )}

      <div className="card">
        {/* Header with channel toggles */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr',
          gap: 16,
          padding: '16px 0',
          borderBottom: '2px solid #e5e7eb',
          fontWeight: 600,
          fontSize: 14,
        }}>
          <div>Loại thông báo</div>
          <div style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Mail size={16} />
            Email
            <button
              onClick={() => toggleAllForChannel('email', true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                fontSize: 11,
                textDecoration: 'underline',
              }}
            >
              Tất cả
            </button>
          </div>
          <div style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Bell size={16} />
            Trong app
            <button
              onClick={() => toggleAllForChannel('inApp', true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                fontSize: 11,
                textDecoration: 'underline',
              }}
            >
              Tất cả
            </button>
          </div>
          <div style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Smartphone size={16} />
            Push
            <button
              onClick={() => toggleAllForChannel('push', true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                fontSize: 11,
                textDecoration: 'underline',
              }}
            >
              Tất cả
            </button>
          </div>
        </div>

        {/* Notification types by category */}
        {Object.entries(groupedTypes).map(([category, types]) => (
          <div key={category}>
            <div style={{
              padding: '16px 0 8px 0',
              fontSize: 16,
              fontWeight: 600,
              color: '#374151',
              borderBottom: '1px solid #f3f4f6',
            }}>
              {categoryLabels[category as keyof typeof categoryLabels]}
            </div>
            
            {types.map(type => {
              const pref = getPreference(type.type);
              return (
                <div
                  key={type.type}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1fr 1fr',
                    gap: 16,
                    padding: '16px 0',
                    borderBottom: '1px solid #f9fafb',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 4,
                    }}>
                      {type.icon}
                      <span style={{ fontWeight: 500 }}>{type.label}</span>
                    </div>
                    <p style={{
                      margin: 0,
                      fontSize: 13,
                      color: '#6b7280',
                      lineHeight: 1.4,
                    }}>
                      {type.description}
                    </p>
                  </div>
                  
                  <div style={{ textAlign: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <input
                        type="checkbox"
                        checked={pref.isEmailEnabled}
                        onChange={(e) => updatePreference(type.type, 'email', e.target.checked)}
                        style={{ cursor: 'pointer' }}
                      />
                    </label>
                  </div>
                  
                  <div style={{ textAlign: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <input
                        type="checkbox"
                        checked={pref.isInAppEnabled}
                        onChange={(e) => updatePreference(type.type, 'inApp', e.target.checked)}
                        style={{ cursor: 'pointer' }}
                      />
                    </label>
                  </div>
                  
                  <div style={{ textAlign: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <input
                        type="checkbox"
                        checked={pref.isPushEnabled}
                        onChange={(e) => updatePreference(type.type, 'push', e.target.checked)}
                        style={{ cursor: 'pointer' }}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* Save button */}
        <div style={{
          padding: '24px 0 16px 0',
          borderTop: '2px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 12,
        }}>
          <button
            onClick={() => {
              setPreferences([]);
              setHasChanges(false);
              loadPreferences();
            }}
            className="btn"
            disabled={!hasChanges || isSaving}
          >
            Hủy bỏ
          </button>
          <button
            onClick={savePreferences}
            disabled={!hasChanges || isSaving}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <Save size={16} />
            {isSaving ? 'Đang lưu...' : 'Lưu cài đặt'}
          </button>
        </div>
      </div>
    </div>
  );
}