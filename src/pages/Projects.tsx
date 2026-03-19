import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '@/lib/api';
import { Project } from '@/types';
import { Plus, FolderKanban } from 'lucide-react';
import ProjectForm from '@/components/ProjectForm';

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const { data } = await api.get('/Projects');
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects', error);
      setProjects([]);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <h1 style={{ fontSize: 28 }}>Dự án</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          Tạo dự án
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
        {projects.map((project) => (
          <Link key={project.projectId} to={`/projects/${project.projectId}`} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <FolderKanban size={24} color="#2563eb" />
                <h3 style={{ fontSize: 18, fontWeight: 600 }}>{project.name}</h3>
              </div>
              {project.description && (
                <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 12 }}>{project.description}</p>
              )}
              <div style={{ fontSize: 12, color: '#9ca3af' }}>
                {project.startDate && `Bắt đầu: ${new Date(project.startDate).toLocaleDateString('vi-VN')}`}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {showForm && (
        <ProjectForm
          onClose={() => setShowForm(false)}
          onSuccess={loadProjects}
        />
      )}
    </div>
  );
}
