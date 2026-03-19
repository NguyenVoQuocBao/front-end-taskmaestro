import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { User, Project } from '@/types';
import { UserPlus } from 'lucide-react';

export default function PendingUsers() {
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('member');
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadPendingUsers();
    loadProjects();
  }, []);

  const loadPendingUsers = async () => {
    try {
      const { data } = await api.get('/Users?role=pending');
      setPendingUsers(data);
    } catch (error) {
      console.error('Failed to load pending users', error);
    }
  };

  const loadProjects = async () => {
    try {
      const { data } = await api.get('/Projects');
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects', error);
    }
  };

  const handleAddToProject = async (userId: string) => {
    if (!selectedProject) {
      alert('Vui lòng chọn dự án');
      return;
    }

    try {
      await api.post(`/Projects/${selectedProject}/members`, {
        userId,
        projectRole: selectedRole,
      });
      alert('Đã thêm user vào dự án!');
      loadPendingUsers();
    } catch (error) {
      console.error('Failed to add user to project', error);
      alert('Thêm user thất bại');
    }
  };

  const handleBulkAdd = async () => {
    if (selectedUsers.size === 0) {
      alert('Vui lòng chọn ít nhất một user');
      return;
    }
    if (!selectedProject) {
      alert('Vui lòng chọn dự án');
      return;
    }

    try {
      const promises = Array.from(selectedUsers).map(userId =>
        api.post(`/Projects/${selectedProject}/members`, {
          userId,
          projectRole: selectedRole,
        })
      );
      await Promise.all(promises);
      alert(`Đã thêm ${selectedUsers.size} user vào dự án!`);
      setSelectedUsers(new Set());
      loadPendingUsers();
    } catch (error) {
      console.error('Failed to bulk add users', error);
      alert('Thêm user hàng loạt thất bại');
    }
  };

  const toggleUserSelection = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const selectAllUsers = () => {
    if (selectedUsers.size === pendingUsers.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(pendingUsers.map(u => u.userId)));
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 28, marginBottom: 30 }}>Người dùng chờ duyệt</h1>

      {pendingUsers.length === 0 ? (
        <div className="card">
          <p style={{ color: '#6b7280' }}>Không có người dùng nào chờ duyệt</p>
        </div>
      ) : (
        <div className="card">
          {/* Bulk Actions */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: 20,
            padding: 16,
            background: '#f9fafb',
            borderRadius: 8,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input
                type="checkbox"
                checked={selectedUsers.size === pendingUsers.length && pendingUsers.length > 0}
                onChange={selectAllUsers}
                style={{ cursor: 'pointer' }}
              />
              <span style={{ fontSize: 14, color: '#374151' }}>
                {selectedUsers.size > 0 ? `Đã chọn ${selectedUsers.size} user` : 'Chọn tất cả'}
              </span>
            </div>
            
            {selectedUsers.size > 0 && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="input"
                  style={{ width: 200 }}
                >
                  <option value="">Chọn dự án</option>
                  {projects.map((project) => (
                    <option key={project.projectId} value={project.projectId}>
                      {project.name}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="input"
                  style={{ width: 120 }}
                >
                  <option value="viewer">Viewer</option>
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                </select>
                <button
                  onClick={handleBulkAdd}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <UserPlus size={16} />
                  Thêm hàng loạt
                </button>
              </div>
            )}
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb', textAlign: 'left' }}>
                <th style={{ padding: '12px 0', width: 40 }}>
                  <input
                    type="checkbox"
                    checked={selectedUsers.size === pendingUsers.length && pendingUsers.length > 0}
                    onChange={selectAllUsers}
                    style={{ cursor: 'pointer' }}
                  />
                </th>
                <th style={{ padding: '12px 0' }}>Người dùng</th>
                <th style={{ padding: '12px 0' }}>Email</th>
                <th style={{ padding: '12px 0' }}>Ngày đăng ký</th>
                <th style={{ padding: '12px 0' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pendingUsers.map((user) => (
                <tr key={user.userId} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '12px 0' }}>
                    <input
                      type="checkbox"
                      checked={selectedUsers.has(user.userId)}
                      onChange={() => toggleUserSelection(user.userId)}
                      style={{ cursor: 'pointer' }}
                    />
                  </td>
                  <td style={{ padding: '12px 0' }}>
                    <div style={{ fontWeight: 500 }}>{user.displayName}</div>
                    <div style={{ fontSize: 14, color: '#6b7280' }}>@{user.username}</div>
                  </td>
                  <td style={{ padding: '12px 0', color: '#6b7280' }}>{user.email}</td>
                  <td style={{ padding: '12px 0', color: '#6b7280' }}>
                    {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td style={{ padding: '12px 0' }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <select
                        value={selectedProject}
                        onChange={(e) => setSelectedProject(e.target.value)}
                        className="input"
                        style={{ width: 200 }}
                      >
                        <option value="">Chọn dự án</option>
                        {projects.map((project) => (
                          <option key={project.projectId} value={project.projectId}>
                            {project.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="input"
                        style={{ width: 120 }}
                      >
                        <option value="viewer">Viewer</option>
                        <option value="member">Member</option>
                        <option value="manager">Manager</option>
                      </select>
                      <button
                        onClick={() => handleAddToProject(user.userId)}
                        className="btn btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                      >
                        <UserPlus size={16} />
                        Thêm
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
