import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { User } from '@/types';
import { UserCircle } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data } = await api.get('/Users');
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users', error);
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: 30, fontSize: 28 }}>Người dùng</h1>

      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e5e7eb', textAlign: 'left' }}>
              <th style={{ padding: '12px 0' }}>Người dùng</th>
              <th style={{ padding: '12px 0' }}>Email</th>
              <th style={{ padding: '12px 0' }}>Vai trò</th>
              <th style={{ padding: '12px 0' }}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.userId} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '12px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="" style={{ width: 40, height: 40, borderRadius: '50%' }} />
                    ) : (
                      <UserCircle size={40} color="#9ca3af" />
                    )}
                    <div>
                      <div style={{ fontWeight: 500 }}>{user.displayName}</div>
                      <div style={{ fontSize: 14, color: '#6b7280' }}>@{user.username}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px 0', color: '#6b7280' }}>{user.email}</td>
                <td style={{ padding: '12px 0' }}>
                  <span className="badge" style={{ background: '#dbeafe', color: '#1e40af' }}>
                    {user.role}
                  </span>
                </td>
                <td style={{ padding: '12px 0' }}>
                  <span className={`badge ${user.isActive ? 'badge-completed' : 'badge-cancelled'}`}>
                    {user.isActive ? 'Hoạt động' : 'Không hoạt động'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
