import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '@/lib/api';
import { Project, Task } from '@/types';
import { ArrowLeft } from 'lucide-react';
import ProjectMembers from '@/components/ProjectMembers';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (id) loadProject(id);
  }, [id]);

  const loadProject = async (projectId: string) => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/Projects/${projectId}`),
        api.get(`/Tasks?projectId=${projectId}`),
      ]);
      setProject(projectRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Failed to load project', error);
    }
  };

  if (!project) return <div>Đang tải...</div>;

  return (
    <div>
      <Link to="/projects" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20, color: '#2563eb', textDecoration: 'none' }}>
        <ArrowLeft size={20} />
        Quay lại
      </Link>

      <div className="card" style={{ marginBottom: 30 }}>
        <h1 style={{ fontSize: 28, marginBottom: 12 }}>{project.name}</h1>
        {project.description && <p style={{ color: '#6b7280', marginBottom: 16 }}>{project.description}</p>}
        <div style={{ display: 'flex', gap: 20, fontSize: 14, color: '#6b7280' }}>
          {project.startDate && <span>Bắt đầu: {new Date(project.startDate).toLocaleDateString('vi-VN')}</span>}
          {project.endDate && <span>Kết thúc: {new Date(project.endDate).toLocaleDateString('vi-VN')}</span>}
        </div>
      </div>

      {/* Project Members */}
      <div style={{ marginBottom: 30 }}>
        <ProjectMembers projectId={id!} />
      </div>

      <div className="card">
        <h2 style={{ fontSize: 20, marginBottom: 20 }}>Công việc</h2>
        {tasks.length === 0 ? (
          <p style={{ color: '#6b7280' }}>Chưa có công việc nào</p>
        ) : (
          <div>
            {tasks.map((task) => (
              <Link key={task.taskId} to={`/tasks/${task.taskId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ padding: '12px 0', borderBottom: '1px solid #e5e7eb', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 500 }}>{task.title}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                      <span className={`badge badge-${task.status.toLowerCase()}`}>{task.status}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
