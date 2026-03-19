import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Link } from 'react-router-dom';
import { Task } from '@/types';
import { Calendar, Clock, CheckCircle, Lock, User } from 'lucide-react';

interface KanbanTaskCardProps {
  task: Task;
  isDragging?: boolean;
}

export default function KanbanTaskCard({ task, isDragging }: KanbanTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.taskId,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityColors = {
    High: '#dc2626',
    Medium: '#f59e0b',
    Low: '#2563eb',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
    >
      <Link
        to={`/tasks/${task.taskId}`}
        style={{ textDecoration: 'none', color: 'inherit' }}
      >
        <div
          style={{
            background: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: 8,
            padding: 12,
            cursor: 'grab',
            transition: 'all 0.2s',
            borderLeft: `4px solid ${priorityColors[task.priority]}`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = 'none';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ marginBottom: 8 }}>
            <h4 style={{
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}>
              {task.title}
            </h4>
            {task.description && (
              <p style={{
                fontSize: 12,
                color: '#6b7280',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}>
                {task.description}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, fontSize: 11, color: '#6b7280' }}>
            {task.dueDate && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Calendar size={12} />
                {new Date(task.dueDate).toLocaleDateString('vi-VN')}
              </div>
            )}
            {task.estimatedHours && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={12} />
                {task.estimatedHours}h
              </div>
            )}
          </div>

          {/* Workflow Status Indicators */}
          <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {task.acceptedAt && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 6px',
                background: '#dcfce7',
                color: '#166534',
                borderRadius: 12,
                fontSize: 10,
              }}>
                <CheckCircle size={10} />
                Đã chấp nhận
              </div>
            )}
            {task.confirmedAt && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 6px',
                background: '#dbeafe',
                color: '#1e40af',
                borderRadius: 12,
                fontSize: 10,
              }}>
                <CheckCircle size={10} />
                Đã xác nhận
              </div>
            )}
            {task.isLocked && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 6px',
                background: '#fef3c7',
                color: '#92400e',
                borderRadius: 12,
                fontSize: 10,
              }}>
                <Lock size={10} />
                Khóa
              </div>
            )}
            {task.assignedUsers && task.assignedUsers.length > 0 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 6px',
                background: '#f3f4f6',
                color: '#374151',
                borderRadius: 12,
                fontSize: 10,
              }}>
                <User size={10} />
                {task.assignedUsers.length} người
              </div>
            )}
          </div>

          <div style={{ marginTop: 8 }}>
            <span
              className={`badge badge-${task.priority.toLowerCase()}`}
              style={{ fontSize: 10 }}
            >
              {task.priority}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
