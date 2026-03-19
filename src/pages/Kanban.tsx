import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Task, Project } from '@/types';
import KanbanBoard from '@/components/KanbanBoard';
import { LayoutGrid } from 'lucide-react';

export default function Kanban() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedProject]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [tasksRes, projectsRes] = await Promise.all([
        api.get('/Tasks', {
          params: selectedProject !== 'all' ? { projectId: selectedProject } : {},
        }),
        api.get('/Projects'),
      ]);
      setTasks(tasksRes.data);
      setProjects(projectsRes.data);
    } catch (error) {
      console.error('Failed to load data', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <LayoutGrid size={28} color="#2563eb" />
          <h1 style={{ fontSize: 28 }}>Kanban Board</h1>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <label style={{ fontSize: 14, fontWeight: 500 }}>Dự án:</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="input"
            style={{ width: 200 }}
          >
            <option value="all">Tất cả dự án</option>
            {projects.map((project) => (
              <option key={project.projectId} value={project.projectId}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#6b7280' }}>
          Đang tải...
        </div>
      ) : (
        <KanbanBoard tasks={tasks} onTaskUpdate={loadData} />
      )}
    </div>
  );
}
