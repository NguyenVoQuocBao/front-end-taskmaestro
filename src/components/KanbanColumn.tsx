import { useDroppable } from '@dnd-kit/core';
import { Task } from '@/types';
import KanbanTaskCard from './KanbanTaskCard';

interface KanbanColumnProps {
  id: string;
  title: string;
  color: string;
  tasks: Task[];
}

export default function KanbanColumn({ id, title, color, tasks }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        background: isOver ? '#f3f4f6' : 'white',
        borderRadius: 8,
        padding: 16,
        minHeight: 500,
        transition: 'background 0.2s',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
        paddingBottom: 12,
        borderBottom: `3px solid ${color}`,
      }}>
        <div style={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: color,
        }} />
        <h3 style={{ fontSize: 16, fontWeight: 600 }}>{title}</h3>
        <span style={{
          marginLeft: 'auto',
          background: '#f3f4f6',
          padding: '2px 8px',
          borderRadius: 12,
          fontSize: 12,
          fontWeight: 500,
        }}>
          {tasks.length}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {tasks.map((task) => (
          <KanbanTaskCard key={task.taskId} task={task} />
        ))}
      </div>

      {tasks.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: 40,
          color: '#9ca3af',
          fontSize: 14,
        }}>
          Kéo thả task vào đây
        </div>
      )}
    </div>
  );
}
