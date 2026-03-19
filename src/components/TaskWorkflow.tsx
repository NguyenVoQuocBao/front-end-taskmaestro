import { Task } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { CheckCircle, Lock, Play } from 'lucide-react';
import api from '@/lib/api';

interface TaskWorkflowProps {
  task: Task;
  onUpdate: () => void;
}

export default function TaskWorkflow({ task, onUpdate }: TaskWorkflowProps) {
  const { user } = useAuthStore();

  const isAssignedToMe = task.assignedTo === user?.userId;
  const isManager = user?.role === 'manager' || user?.role === 'admin';
  const canAccept = isAssignedToMe && !task.acceptedAt && task.status === 'Pending';
  const canConfirm = isManager && task.status === 'Completed' && !task.confirmedAt;
  const isLocked = task.isLocked;

  const handleAccept = async () => {
    try {
      await api.post(`/Tasks/${task.taskId}/accept`);
      onUpdate();
    } catch (error) {
      console.error('Failed to accept task', error);
      alert('Không thể accept task');
    }
  };

  const handleConfirm = async () => {
    try {
      await api.post(`/Tasks/${task.taskId}/confirm`);
      onUpdate();
    } catch (error) {
      console.error('Failed to confirm task', error);
      alert('Không thể confirm task');
    }
  };

  return (
    <div style={{
      background: '#f9fafb',
      border: '1px solid #e5e7eb',
      borderRadius: 8,
      padding: 16,
      marginBottom: 20,
    }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
        Trạng thái công việc
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Accept Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {task.acceptedAt ? (
            <>
              <CheckCircle size={20} color="#10b981" />
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>Đã chấp nhận</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  {new Date(task.acceptedAt).toLocaleString('vi-VN')}
                </div>
              </div>
            </>
          ) : (
            <>
              <div style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                border: '2px solid #d1d5db',
              }} />
              <div style={{ fontSize: 14, color: '#6b7280' }}>Chưa chấp nhận</div>
            </>
          )}
        </div>

        {/* Confirm Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {task.confirmedAt ? (
            <>
              <CheckCircle size={20} color="#10b981" />
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>Đã xác nhận</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  {new Date(task.confirmedAt).toLocaleString('vi-VN')}
                </div>
              </div>
            </>
          ) : (
            <>
              <div style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                border: '2px solid #d1d5db',
              }} />
              <div style={{ fontSize: 14, color: '#6b7280' }}>Chưa xác nhận</div>
            </>
          )}
        </div>

        {/* Lock Status */}
        {isLocked && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: 12,
            background: '#fef3c7',
            borderRadius: 6,
          }}>
            <Lock size={20} color="#f59e0b" />
            <div style={{ fontSize: 14, fontWeight: 500, color: '#92400e' }}>
              Task đã bị khóa - Không thể chỉnh sửa
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          {canAccept && (
            <button
              onClick={handleAccept}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <Play size={16} />
              Chấp nhận công việc
            </button>
          )}

          {canConfirm && (
            <button
              onClick={handleConfirm}
              className="btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: '#10b981',
                color: 'white',
              }}
            >
              <CheckCircle size={16} />
              Xác nhận hoàn thành
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
