import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { Project, User } from '@/types';
import { X } from 'lucide-react';

interface TaskFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface TaskFormData {
  projectId: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';
  dueDate: string;
  estimatedHours: number;
  assigneeUserId: string; // Deprecated - for backward compatibility
}

export default function TaskForm({ onClose, onSuccess }: TaskFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<TaskFormData>();
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]); // Multiple assignment
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProjects();
    loadUsers();
  }, []);

  const loadProjects = async () => {
    try {
      const { data } = await api.get('/Projects');
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects', error);
    }
  };

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/Users');
      // Lọc user active
      const activeUsers = data.filter((u: User) => u.isActive);
      setUsers(activeUsers);
    } catch (error) {
      console.error('Failed to load users', error);
    }
  };

  const onSubmit = async (data: TaskFormData) => {
    setIsSubmitting(true);
    setError('');
    try {
      const taskData = {
        projectId: data.projectId,
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: data.status,
        dueDate: data.dueDate || null,
        estimatedHours: data.estimatedHours ? Number(data.estimatedHours) : null,
        assignedUserIds: selectedUsers.length > 0 ? selectedUsers : null, // Multiple assignment
      };
      
      await api.post('/Tasks', taskData);
      
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div className="card" style={{ width: 500, maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600 }}>Tạo công việc mới</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
              Dự án <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <select
              {...register('projectId', { required: 'Vui lòng chọn dự án' })}
              className="input"
            >
              <option value="">-- Chọn dự án --</option>
              {projects.map((project) => (
                <option key={project.projectId} value={project.projectId}>
                  {project.name}
                </option>
              ))}
            </select>
            {errors.projectId && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.projectId.message}</span>}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
              Tiêu đề <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              {...register('title', { required: 'Tiêu đề là bắt buộc' })}
              className="input"
              placeholder="Nhập tiêu đề công việc"
            />
            {errors.title && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.title.message}</span>}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Mô tả</label>
            <textarea
              {...register('description')}
              className="input"
              rows={3}
              placeholder="Mô tả công việc"
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
              Giao cho (có thể chọn nhiều người)
            </label>
            <div style={{ 
              border: '1px solid #e5e7eb', 
              borderRadius: 6, 
              padding: 12,
              maxHeight: 200,
              overflow: 'auto',
              background: '#f9fafb'
            }}>
              {users.length === 0 ? (
                <div style={{ color: '#6b7280', fontSize: 14 }}>Không có user nào</div>
              ) : (
                users.map((user) => (
                  <label
                    key={user.userId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 12px',
                      cursor: 'pointer',
                      borderRadius: 4,
                      marginBottom: 4,
                      background: selectedUsers.includes(user.userId) ? '#eff6ff' : 'white',
                      border: selectedUsers.includes(user.userId) ? '1px solid #2563eb' : '1px solid #e5e7eb',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (!selectedUsers.includes(user.userId)) {
                        e.currentTarget.style.background = '#f3f4f6';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!selectedUsers.includes(user.userId)) {
                        e.currentTarget.style.background = 'white';
                      }
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.userId)}
                      onChange={() => toggleUserSelection(user.userId)}
                      style={{ marginRight: 8, cursor: 'pointer' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{user.displayName}</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>
                        {user.email} • {user.role}
                      </div>
                    </div>
                  </label>
                ))
              )}
            </div>
            {selectedUsers.length > 0 && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#2563eb' }}>
                Đã chọn {selectedUsers.length} người
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Độ ưu tiên <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <select
                {...register('priority', { required: true })}
                className="input"
                defaultValue="Medium"
              >
                <option value="Low">Thấp</option>
                <option value="Medium">Trung bình</option>
                <option value="High">Cao</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Trạng thái <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <select
                {...register('status', { required: true })}
                className="input"
                defaultValue="Pending"
              >
                <option value="Pending">Chờ xử lý</option>
                <option value="InProgress">Đang làm</option>
                <option value="Completed">Hoàn thành</option>
                <option value="Cancelled">Hủy</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Hạn hoàn thành</label>
              <input
                type="date"
                {...register('dueDate')}
                className="input"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Ước tính (giờ)</label>
              <input
                type="number"
                step="0.5"
                {...register('estimatedHours')}
                className="input"
                placeholder="VD: 8"
              />
            </div>
          </div>

          {error && <div style={{ color: '#dc2626', marginBottom: 16, fontSize: 14 }}>{error}</div>}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Hủy
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Đang tạo...' : 'Tạo công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
