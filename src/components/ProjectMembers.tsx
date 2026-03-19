import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { User, ProjectRole } from '@/types';
import { UserPlus, Trash2, Edit2, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

interface ProjectMember {
  userId: string;
  projectId: string;
  role: ProjectRole;
  joinedAt: string;
  user: {
    displayName: string;
    email: string;
    role: string;
  };
}

interface ProjectMembersProps {
  projectId: string;
}

export default function ProjectMembers({ projectId }: ProjectMembersProps) {
  const { user: currentUser } = useAuthStore();
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<ProjectRole>('member');
  const [editingMember, setEditingMember] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<ProjectRole>('member');

  const isAdmin = currentUser?.role === 'admin';
  const isProjectManager = members.some(
    m => m.userId === currentUser?.userId && m.role === 'manager'
  );
  const canManage = isAdmin || isProjectManager;

  useEffect(() => {
    loadMembers();
  }, [projectId]);

  const loadMembers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/Projects/${projectId}/members`);
      console.log('Members response:', data); // Debug
      if (data && data.length > 0) {
        console.log('First member:', data[0]); // Debug
      }
      setMembers(data);
    } catch (error) {
      console.error('Failed to load members', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableUsers = async () => {
    try {
      const { data } = await api.get('/Users');
      // Filter out users already in project
      const memberIds = members.map(m => m.userId);
      const available = data.filter((u: User) => 
        u.isActive && !memberIds.includes(u.userId)
      );
      setAvailableUsers(available);
    } catch (error) {
      console.error('Failed to load users', error);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUserId) {
      alert('Vui lòng chọn người dùng');
      return;
    }
    
    try {
      await api.post(`/Projects/${projectId}/members`, {
        userId: selectedUserId,
        role: selectedRole,
      });
      
      setShowAddDialog(false);
      setSelectedUserId('');
      setSelectedRole('member');
      loadMembers();
    } catch (error: any) {
      console.error('Add member error:', error.response?.data);
      const errorMsg = error.response?.data?.message 
        || error.response?.data?.title
        || error.response?.data
        || 'Thêm member thất bại';
      alert(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
    }
  };

  const handleUpdateRole = async (userId: string, newRole: ProjectRole) => {
    try {
      await api.put(`/Projects/${projectId}/members/${userId}`, {
        role: newRole,
      });
      
      setEditingMember(null);
      loadMembers();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Cập nhật role thất bại');
    }
  };

  const handleRemoveMember = async (userId: string, member: ProjectMember) => {
    const memberName = getMemberName(member);
    if (!confirm(`Xóa ${memberName} khỏi dự án?`)) return;
    
    try {
      await api.delete(`/Projects/${projectId}/members/${userId}`);
      loadMembers();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Xóa member thất bại');
    }
  };

  const getRoleBadgeColor = (role: ProjectRole) => {
    switch (role) {
      case 'manager': return '#7c3aed';
      case 'member': return '#2563eb';
      case 'viewer': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getRoleLabel = (role: ProjectRole) => {
    switch (role) {
      case 'manager': return 'Quản lý';
      case 'member': return 'Thành viên';
      case 'viewer': return 'Xem';
      default: return role;
    }
  };

  const getMemberName = (member: ProjectMember) => {
    return member.user?.displayName || member.user?.email?.split('@')[0] || 'Unknown User';
  };

  const getInitials = (name: string) => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600 }}>
          Thành viên dự án ({members.length})
        </h2>
        {canManage && (
          <button
            onClick={() => {
              loadAvailableUsers();
              setShowAddDialog(true);
            }}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <UserPlus size={16} />
            Thêm thành viên
          </button>
        )}
      </div>

      {/* Members List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {members.map((member) => (
          <div
            key={member.userId}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 16,
              border: '1px solid #e5e7eb',
              borderRadius: 8,
              background: '#f9fafb',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: '#2563eb',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                {getInitials(getMemberName(member))}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 14 }}>
                  {getMemberName(member)}
                </div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  {member.user?.email || 'No email'}
                </div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>
                  Tham gia: {new Date(member.joinedAt).toLocaleDateString('vi-VN')}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {editingMember === member.userId ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as ProjectRole)}
                    className="input"
                    style={{ padding: '4px 8px', fontSize: 13 }}
                  >
                    <option value="manager">Quản lý</option>
                    <option value="member">Thành viên</option>
                    <option value="viewer">Xem</option>
                  </select>
                  <button
                    onClick={() => handleUpdateRole(member.userId, editRole)}
                    className="btn btn-primary"
                    style={{ padding: '4px 12px', fontSize: 13 }}
                  >
                    Lưu
                  </button>
                  <button
                    onClick={() => setEditingMember(null)}
                    className="btn btn-secondary"
                    style={{ padding: '4px 12px', fontSize: 13 }}
                  >
                    Hủy
                  </button>
                </div>
              ) : (
                <>
                  <span
                    style={{
                      padding: '4px 12px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 500,
                      background: `${getRoleBadgeColor(member.role)}20`,
                      color: getRoleBadgeColor(member.role),
                    }}
                  >
                    {getRoleLabel(member.role)}
                  </span>
                  
                  {canManage && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => {
                          setEditingMember(member.userId);
                          setEditRole(member.role);
                        }}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          color: '#6b7280',
                          padding: 4,
                        }}
                        title="Sửa role"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleRemoveMember(member.userId, member)}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          color: '#dc2626',
                          padding: 4,
                        }}
                        title="Xóa khỏi dự án"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Member Dialog */}
      {showAddDialog && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div className="card" style={{ width: 450, maxHeight: '80vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>Thêm thành viên</h3>
              <button
                onClick={() => setShowAddDialog(false)}
                style={{ border: 'none', background: 'none', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Chọn người dùng
              </label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="input"
              >
                <option value="">-- Chọn người dùng --</option>
                {availableUsers.map((user) => (
                  <option key={user.userId} value={user.userId}>
                    {user.displayName} ({user.email})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Vai trò
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as ProjectRole)}
                className="input"
              >
                <option value="manager">Quản lý</option>
                <option value="member">Thành viên</option>
                <option value="viewer">Xem</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowAddDialog(false)}
                className="btn btn-secondary"
              >
                Hủy
              </button>
              <button
                onClick={handleAddMember}
                className="btn btn-primary"
                disabled={!selectedUserId}
              >
                Thêm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
