import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { User } from '@/types';
import { X } from 'lucide-react';

interface ProjectFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface ProjectFormData {
  code: string;
  name: string;
  description: string;
  managerUserId: string;
  startDate: string;
  endDate: string;
}

export default function ProjectForm({ onClose, onSuccess }: ProjectFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<ProjectFormData>();
  const [users, setUsers] = useState<User[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/Users');
      // Lọc user có role manager hoặc admin
      const managers = data.filter((u: User) => u.role === 'manager' || u.role === 'admin');
      setUsers(managers);
    } catch (error) {
      console.error('Failed to load users', error);
    }
  };

  const onSubmit = async (data: ProjectFormData) => {
    setIsSubmitting(true);
    setError('');
    try {
      await api.post('/Projects', data);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setIsSubmitting(false);
    }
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
          <h2 style={{ fontSize: 20, fontWeight: 600 }}>Tạo dự án mới</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
              Mã dự án
            </label>
            <input
              {...register('code')}
              className="input"
              placeholder="Để trống để tự động tạo (VD: PRJ-001)"
            />
            <span style={{ fontSize: 12, color: '#6b7280' }}>Nếu không nhập, hệ thống sẽ tự động tạo mã</span>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
              Tên dự án <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              {...register('name', { required: 'Tên dự án là bắt buộc' })}
              className="input"
              placeholder="Nhập tên dự án"
            />
            {errors.name && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.name.message}</span>}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
              Người quản lý
            </label>
            <select
              {...register('managerUserId')}
              className="input"
            >
              <option value="">-- Chọn người quản lý --</option>
              {users.map((user) => (
                <option key={user.userId} value={user.userId}>
                  {user.displayName} ({user.role})
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Mô tả</label>
            <textarea
              {...register('description')}
              className="input"
              rows={3}
              placeholder="Mô tả dự án"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Ngày bắt đầu</label>
              <input
                type="date"
                {...register('startDate')}
                className="input"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Ngày kết thúc</label>
              <input
                type="date"
                {...register('endDate')}
                className="input"
              />
            </div>
          </div>

          {error && <div style={{ color: '#dc2626', marginBottom: 16, fontSize: 14 }}>{error}</div>}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Hủy
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Đang tạo...' : 'Tạo dự án'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
