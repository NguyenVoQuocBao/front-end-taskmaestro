import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Task, Project } from '@/types';
import { CheckSquare, FolderKanban, Clock, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import NhatKyHoatDong from '@/components/ActivityLogs';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [workload, setWorkload] = useState<any[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');

  useEffect(() => {
    loadDashboard();
    loadProjects();
  }, []);

  useEffect(() => {
    loadWorkload();
  }, [selectedProjectId]);

  const loadDashboard = async () => {
    try {
      const [statsRes, tasksRes] = await Promise.all([
        api.get('/Statistics/dashboard'),
        api.get('/Tasks?limit=5'),
      ]);
      setStats(statsRes.data);
      setRecentTasks(tasksRes.data);
    } catch (error) {
      console.error('Failed to load dashboard', error);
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

  const loadWorkload = async () => {
    try {
      const url = selectedProjectId 
        ? `/Statistics/member-workload?projectId=${selectedProjectId}`
        : '/Statistics/member-workload';
      const { data } = await api.get(url);
      setWorkload(data);
    } catch (error) {
      console.error('Failed to load workload', error);
    }
  };

  if (!stats) return <div>Đang tải...</div>;

  // Task distribution by status from backend
  const statusData = [
    { name: 'Pending', value: stats.tasksByStatus?.pending || 0, color: '#f59e0b' },
    { name: 'In Progress', value: stats.tasksByStatus?.inProgress || 0, color: '#2563eb' },
    { name: 'Completed', value: stats.tasksByStatus?.completed || 0, color: '#10b981' },
    { name: 'Cancelled', value: stats.tasksByStatus?.cancelled || 0, color: '#6b7280' },
  ].filter(item => item.value > 0);

  // Task distribution by priority from backend
  const priorityData = [
    { name: 'High', value: stats.tasksByPriority?.high || 0, color: '#dc2626' },
    { name: 'Medium', value: stats.tasksByPriority?.medium || 0, color: '#f59e0b' },
    { name: 'Low', value: stats.tasksByPriority?.low || 0, color: '#10b981' },
  ].filter(item => item.value > 0);

  // Member workload data from backend
  const workloadData = workload.slice(0, 10).map(w => ({
    name: w.userName,
    total: w.totalTasks,
    completed: w.completedTasks,
    inProgress: w.inProgressTasks,
    pending: w.pendingTasks,
  }));

  return (
    <div>
      <h1 style={{ marginBottom: 30, fontSize: 28 }}>Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 30 }}>
        <StatCard icon={<CheckSquare />} label="Tổng công việc" value={stats.totalTasks} color="#2563eb" />
        <StatCard icon={<FolderKanban />} label="Dự án" value={stats.totalProjects} color="#7c3aed" />
        <StatCard icon={<Clock />} label="Đang chờ" value={stats.pendingTasks} color="#f59e0b" />
        <StatCard icon={<TrendingUp />} label="Đang làm" value={stats.inProgressTasks} color="#10b981" />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 30 }}>
        {/* Task Status Distribution */}
        <div className="card">
          <h2 style={{ marginBottom: 20, fontSize: 18, fontWeight: 600 }}>Phân bổ theo trạng thái</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', color: '#6b7280', padding: 40 }}>Chưa có dữ liệu</div>
          )}
        </div>

        {/* Task Priority Distribution */}
        <div className="card">
          <h2 style={{ marginBottom: 20, fontSize: 18, fontWeight: 600 }}>Phân bổ theo độ ưu tiên</h2>
          {priorityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', color: '#6b7280', padding: 40 }}>Chưa có dữ liệu</div>
          )}
        </div>
      </div>

      {/* Member Workload Chart */}
      {workloadData.length > 0 && (
        <div className="card" style={{ marginBottom: 30 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600 }}>Khối lượng công việc theo thành viên</h2>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="input"
              style={{ width: 200 }}
            >
              <option value="">Tất cả dự án</option>
              {projects.map(p => (
                <option key={`project-select-${p.projectId}`} value={p.projectId}>{p.name}</option>
              ))}
            </select>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={workloadData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" stackId="a" fill="#10b981" name="Hoàn thành" />
              <Bar dataKey="inProgress" stackId="a" fill="#2563eb" name="Đang làm" />
              <Bar dataKey="pending" stackId="a" fill="#f59e0b" name="Chờ xử lý" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Project Progress Overview */}
      {projects.length > 0 && (
        <div className="card" style={{ marginBottom: 30 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>
            Tiến độ dự án
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
            {projects.slice(0, 6).map(project => (
              <div
                key={`project-overview-${project.projectId}`}
                style={{
                  padding: 16,
                  border: '1px solid #e5e7eb',
                  borderRadius: 8,
                  background: '#fafafa',
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 8 }}>{project.name}</div>
                <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>
                  {project.code}
                </div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  {project.startDate && `Bắt đầu: ${new Date(project.startDate).toLocaleDateString('vi-VN')}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h2 style={{ marginBottom: 20, fontSize: 20 }}>Công việc gần đây</h2>
        {recentTasks.length === 0 ? (
          <p style={{ color: '#6b7280' }}>Chưa có công việc nào</p>
        ) : (
          <div>
            {recentTasks.map((task) => (
              <div key={`recent-task-${task.taskId}`} style={{ padding: '12px 0', borderBottom: '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 500, marginBottom: 4 }}>{task.title}</div>
                    <div style={{ fontSize: 14, color: '#6b7280' }}>
                      {task.dueDate && `Hạn: ${new Date(task.dueDate).toLocaleDateString('vi-VN')}`}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority}</span>
                    <span className={`badge badge-${task.status.toLowerCase()}`}>{task.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity Logs Section */}
      <div style={{ marginTop: 30 }}>
        <div className="card">
          <h2 style={{ fontSize: 20, marginBottom: 20 }}>Nhật ký hoạt động gần đây</h2>
          <NhatKyHoatDong />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: any) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ padding: 12, borderRadius: 8, background: `${color}20`, color }}>{icon}</div>
      <div>
        <div style={{ fontSize: 24, fontWeight: 600 }}>{value}</div>
        <div style={{ fontSize: 14, color: '#6b7280' }}>{label}</div>
      </div>
    </div>
  );
}
