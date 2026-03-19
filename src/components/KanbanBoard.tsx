import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Task } from '@/types';
import KanbanColumn from './KanbanColumn';
import KanbanTaskCard from './KanbanTaskCard';
import api from '@/lib/api';

interface KanbanBoardProps {
  tasks: Task[];
  onTaskUpdate: () => void;
}

const COLUMNS = [
  { id: 'Pending', title: 'Chờ xử lý', color: '#6b7280' },
  { id: 'InProgress', title: 'Đang làm', color: '#2563eb' },
  { id: 'Completed', title: 'Hoàn thành', color: '#10b981' },
  { id: 'Cancelled', title: 'Đã hủy', color: '#dc2626' },
];

export default function KanbanBoard({ tasks, onTaskUpdate }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.taskId === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as string;

    const task = tasks.find((t) => t.taskId === taskId);
    if (!task || task.status === newStatus) return;

    try {
      await api.put(`/Tasks/${taskId}`, {
        ...task,
        status: newStatus,
      });
      onTaskUpdate();
    } catch (error) {
      console.error('Failed to update task status', error);
    }
  };

  const getTasksByStatus = (status: string) => {
    return tasks.filter((task) => task.status === status);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 20,
        minHeight: 600,
      }}>
        {COLUMNS.map((column) => (
          <KanbanColumn
            key={column.id}
            id={column.id}
            title={column.title}
            color={column.color}
            tasks={getTasksByStatus(column.id)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <KanbanTaskCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}
