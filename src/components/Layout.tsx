import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { LayoutDashboard, FolderKanban, CheckSquare, LayoutGrid, Users, LogOut, BarChart3 } from 'lucide-react';
import NotificationCenter from '@/components/NotificationCenter';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 250, background: '#1f2937', color: 'white', padding: 20 }}>
        <h1 style={{ marginBottom: 30, fontSize: 24 }}>TaskMaestro</h1>
        <nav>
          <NavLink to="/" icon={<LayoutDashboard size={20} />}>Dashboard</NavLink>
          <NavLink to="/projects" icon={<FolderKanban size={20} />}>Dự án</NavLink>
          <NavLink to="/tasks" icon={<CheckSquare size={20} />}>Công việc</NavLink>
          <NavLink to="/kanban" icon={<LayoutGrid size={20} />}>Kanban</NavLink>
          <NavLink to="/activity-analytics" icon={<BarChart3 size={20} />}>Phân tích</NavLink>
          <NavLink to="/teams" icon={<Users size={20} />}>Nhóm</NavLink>
          {user?.role === 'admin' && (
            <>
              <NavLink to="/users" icon={<Users size={20} />}>Người dùng</NavLink>
              <NavLink to="/pending-users" icon={<Users size={20} />}>Chờ duyệt</NavLink>
            </>
          )}
        </nav>
        <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <NotificationCenter />
          </div>
          <div style={{ marginBottom: 10, fontSize: 14 }}>{user?.displayName}</div>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%' }}>
            <LogOut size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Đăng xuất
          </button>
        </div>
      </aside>
      <main style={{ flex: 1, padding: 30, background: '#f5f5f5' }}>
        <Outlet />
      </main>
    </div>
  );
}

function NavLink({ to, icon, children }: { to: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        color: 'white',
        textDecoration: 'none',
        borderRadius: 6,
        marginBottom: 8,
        transition: 'background 0.2s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#374151')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      {icon}
      {children}
    </Link>
  );
}
