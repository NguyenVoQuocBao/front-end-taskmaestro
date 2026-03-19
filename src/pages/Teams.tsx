import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Team, Department } from '@/types';
import { Users } from 'lucide-react';

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [teamsRes, deptsRes] = await Promise.all([
        api.get('/Teams').catch(() => ({ data: [] })),
        api.get('/Departments').catch(() => ({ data: [] })),
      ]);
      setTeams(teamsRes.data || []);
      setDepartments(deptsRes.data || []);
    } catch (error) {
      console.error('Failed to load teams', error);
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: 30, fontSize: 28 }}>Nhóm & Phòng ban</h1>

      {departments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: '#6b7280' }}>
            Chưa có phòng ban nào hoặc bạn không có quyền xem.
          </p>
        </div>
      ) : (
        departments.map((dept) => (
          <div key={dept.departmentId} style={{ marginBottom: 30 }}>
            <h2 style={{ fontSize: 20, marginBottom: 16, color: '#2563eb' }}>{dept.name}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {teams
                .filter((team) => team.departmentId === dept.departmentId)
                .map((team) => (
                  <div key={team.teamId} className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <Users size={20} color="#2563eb" />
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{team.name}</h3>
                    </div>
                    {team.description && (
                      <p style={{ fontSize: 14, color: '#6b7280' }}>{team.description}</p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
