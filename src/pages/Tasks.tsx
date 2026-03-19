import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';
import { Task } from '@/types';
import { Plus } from 'lucide-react';
import TaskForm from '@/components/TaskForm';

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadTasks();
  }, [filter]);

  const loadTasks = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const { data } = await api.get('/Tasks', { params });
      setTasks(data);
    } catch (error) {
      console.error('Failed to load tasks', error);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <h1 style={{ fontSize: 28 }}>Công việc</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          Tạo công việc
        </button>
      </div>

      <div style={{ marginBottom: 20, display: 'flex', gap: 10 }}>
        {['all', 'Pending', 'InProgress', 'Completed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className="btn"
            style={{
              background: filter === status ? '#2563eb' : '#e5e7eb',
              color: filter === status ? 'white' : '#374151',
            }}
          >
            {status === 'all' ? 'Tất cả' : status}
          </button>
        ))}
      </div>

      <div className="card">
        {tasks.length === 0 ? (
          <p style={{ color: '#6b7280' }}>Không có công việc nào</p>
        ) : (
          <div>
            {tasks.map((task) => (
              <Link key={task.taskId} to={`/tasks/${task.taskId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ padding: '16px 0', borderBottom: '1px solid #e5e7eb', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{task.title}</h3>
                      {task.description && (
                        <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 8 }}>{task.description}</p>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                      <span className={`badge badge-${task.status.toLowerCase()}`}>{task.status}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>
                    {task.dueDate && `Hạn: ${new Date(task.dueDate).toLocaleDateString('vi-VN')}`}
                    {task.estimatedHours && ` • Ước tính: ${task.estimatedHours}h`}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <TaskForm
          onClose={() => setShowForm(false)}
          onSuccess={loadTasks}
        />
      )}
    </div>
  );
}
