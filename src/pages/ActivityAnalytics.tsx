import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, Activity, Users, Calendar, Filter, Download } from 'lucide-react';

interface ThongKeHoatDong {
  totalLogs: number;
  logsToday: number;
  logsThisWeek: number;
  logsThisMonth: number;
  topEntityTypes: Array<{ entityType: string; count: number }>;
  topActivityTypes: Array<{ activityType: string; count: number }>;
  topUsers: Array<{ userName: string; count: number }>;
  dailyActivity: Array<{ date: string; count: number }>;
  hourlyActivity: Array<{ hour: number; count: number }>;
}

export default function PhanTichHoatDong() {
  const [thongKe, setThongKe] = useState<ThongKeHoatDong | null>(null);
  const [dangTai, setDangTai] = useState(true);
  const [khoangThoiGian, setKhoangThoiGian] = useState('7'); // 7 ngày, 30 ngày, 90 ngày

  useEffect(() => {
    taiThongKe();
  }, [khoangThoiGian]);

  const taiThongKe = async () => {
    try {
      setDangTai(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`http://localhost:5000/api/activitylogs/analytics?days=${khoangThoiGian}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setThongKe(data);
      }
    } catch (error) {
      console.error('Lỗi khi tải thống kê:', error);
    } finally {
      setDangTai(false);
    }
  };

  const xuatBaoCao = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`http://localhost:5000/api/activitylogs/export?days=${khoangThoiGian}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `activity-report-${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Lỗi khi xuất báo cáo:', error);
    }
  };

  if (dangTai) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Activity size={48} color="#6b7280" />
        <p style={{ marginTop: 16, color: '#6b7280' }}>Đang tải dữ liệu phân tích...</p>
      </div>
    );
  }

  if (!thongKe) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <p style={{ color: '#6b7280' }}>Không thể tải dữ liệu thống kê</p>
      </div>
    );
  }

  const mauSac = ['#2563eb', '#10b981', '#f59e0b', '#dc2626', '#7c3aed', '#ec4899', '#06b6d4', '#84cc16'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <div>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>📊 Phân Tích Hoạt Động</h1>
          <p style={{ color: '#6b7280', margin: 0 }}>Thống kê và phân tích chi tiết các hoạt động trong hệ thống</p>
        </div>
        
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Filter size={16} />
            <select
              value={khoangThoiGian}
              onChange={(e) => setKhoangThoiGian(e.target.value)}
              className="input"
              style={{ width: 150 }}
            >
              <option value="7">7 ngày qua</option>
              <option value="30">30 ngày qua</option>
              <option value="90">90 ngày qua</option>
              <option value="365">1 năm qua</option>
            </select>
          </div>
          
          <button
            onClick={xuatBaoCao}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <Download size={16} />
            Xuất báo cáo
          </button>
        </div>
      </div>

      {/* Thống kê tổng quan */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 30 }}>
        <ThongKeCard 
          icon={<Activity size={24} />} 
          label="Tổng hoạt động" 
          value={thongKe?.totalLogs || 0} 
          color="#2563eb" 
        />
        <ThongKeCard 
          icon={<Calendar size={24} />} 
          label="Hôm nay" 
          value={thongKe?.logsToday || 0} 
          color="#10b981" 
        />
        <ThongKeCard 
          icon={<TrendingUp size={24} />} 
          label="Tuần này" 
          value={thongKe?.logsThisWeek || 0} 
          color="#f59e0b" 
        />
        <ThongKeCard 
          icon={<Users size={24} />} 
          label="Tháng này" 
          value={thongKe?.logsThisMonth || 0} 
          color="#7c3aed" 
        />
      </div>

      {/* Biểu đồ hoạt động theo ngày */}
      {thongKe?.dailyActivity && thongKe.dailyActivity.length > 0 && (
        <div className="card" style={{ marginBottom: 30 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>
            📈 Hoạt động theo ngày
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={thongKe.dailyActivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString('vi-VN')}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                labelFormatter={(value) => new Date(value).toLocaleDateString('vi-VN')}
                formatter={(value) => [value, 'Số hoạt động']}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#2563eb" 
                strokeWidth={3}
                dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 30 }}>
        {/* Top loại hoạt động */}
        {thongKe?.topActivityTypes && thongKe.topActivityTypes.length > 0 && (
          <div className="card">
            <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>
              🎯 Top loại hoạt động
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={thongKe.topActivityTypes}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ activityType, percent }: any) => `${activityType}: ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {thongKe.topActivityTypes.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={mauSac[index % mauSac.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Top đối tượng */}
        {thongKe?.topEntityTypes && thongKe.topEntityTypes.length > 0 && (
          <div className="card">
            <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>
              📋 Top đối tượng
            </h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={thongKe.topEntityTypes}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="entityType" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Top người dùng hoạt động */}
      {thongKe?.topUsers && thongKe.topUsers.length > 0 && (
        <div className="card" style={{ marginBottom: 30 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>
            👥 Top người dùng hoạt động
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={thongKe.topUsers} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="userName" type="category" tick={{ fontSize: 12 }} width={100} />
              <Tooltip />
              <Bar dataKey="count" fill="#7c3aed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Hoạt động theo giờ */}
      {thongKe?.hourlyActivity && thongKe.hourlyActivity.length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>
            🕐 Hoạt động theo giờ trong ngày
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={thongKe.hourlyActivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="hour" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `${value}:00`}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                labelFormatter={(value) => `${value}:00 - ${value + 1}:00`}
                formatter={(value) => [value, 'Số hoạt động']}
              />
              <Bar dataKey="count" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function ThongKeCard({ icon, label, value, color }: any) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ 
        padding: 12, 
        borderRadius: 8, 
        background: `${color}20`, 
        color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 24, fontWeight: 600, color: '#1f2937' }}>{(value || 0).toLocaleString('vi-VN')}</div>
        <div style={{ fontSize: 14, color: '#6b7280' }}>{label}</div>
      </div>
    </div>
  );
}