// components/ActivityLogs.tsx - Thành phần Nhật ký Hoạt động Nâng cao
import React, { useState, useEffect } from 'react';
import { RefreshCw, Filter, Search, Calendar, User, FileText, CheckSquare, FolderKanban, MessageSquare, Trash2, Edit, Plus } from 'lucide-react';
import './ActivityLogs.css';

interface NhatKyHoatDong {
  activityLogId: number;
  userId?: string;
  userName: string;
  activityType: string;
  entityType: string;
  entityId: string;
  entityName?: string;
  projectId?: string;
  projectName?: string;
  description: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  createdAt: string;
  relativeTime: string;
}

interface ThongKeHoatDong {
  totalLogs: number;
  logsToday: number;
  logsThisWeek: number;
  logsThisMonth: number;
  topEntityTypes?: Array<{ entityType: string; count: number }>;
  topActivityTypes?: Array<{ activityType: string; count: number }>;
}

interface PhanHoiAPI {
  items: NhatKyHoatDong[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface ThongBao {
  id: number;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: number;
}

interface DuAn {
  projectId: string;
  name: string;
}

interface NguoiDung {
  userId: string;
  displayName: string;
}

interface BoLocHoatDong {
  loaiHoatDong: string;
  loaiDoiTuong: string;
  duAnId: string;
  nguoiDungId: string;
  tuNgay: string;
  denNgay: string;
  tuKhoaTimKiem: string;
}

const NhatKyHoatDong: React.FC = () => {
  const [danhSachHoatDong, setDanhSachHoatDong] = useState<NhatKyHoatDong[]>([]);
  const [thongKe, setThongKe] = useState<ThongKeHoatDong | null>(null);
  const [dangTai, setDangTai] = useState<boolean>(true);
  const [loi, setLoi] = useState<string | null>(null);
  const [danhSachThongBao, setDanhSachThongBao] = useState<ThongBao[]>([]);
  const [idHoatDongCuoi, setIdHoatDongCuoi] = useState<number>(0);
  
  // Thêm state cho tính năng mới
  const [hienThiBoLoc, setHienThiBoLoc] = useState<boolean>(false);
  const [danhSachDuAn, setDanhSachDuAn] = useState<DuAn[]>([]);
  const [danhSachNguoiDung, setDanhSachNguoiDung] = useState<NguoiDung[]>([]);
  const [boLoc, setBoLoc] = useState<BoLocHoatDong>({
    loaiHoatDong: '',
    loaiDoiTuong: '',
    duAnId: '',
    nguoiDungId: '',
    tuNgay: '',
    denNgay: '',
    tuKhoaTimKiem: ''
  });

  // Tải danh sách dự án và người dùng cho bộ lọc
  const taiDuLieuBoLoc = async (): Promise<void> => {
    try {
      const token = layTokenXacThuc();
      if (!token) return;

      const [duAnRes, nguoiDungRes] = await Promise.all([
        fetch('http://localhost:5000/api/Projects', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('http://localhost:5000/api/Users', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (duAnRes.ok) {
        const duAnData = await duAnRes.json();
        setDanhSachDuAn(duAnData);
      }

      if (nguoiDungRes.ok) {
        const nguoiDungData = await nguoiDungRes.json();
        setDanhSachNguoiDung(nguoiDungData);
      }
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu bộ lọc:', err);
      // Set mock data khi backend không available
      setDanhSachDuAn([
        { projectId: 'mock-project-1', name: 'Sample Project' }
      ]);
      setDanhSachNguoiDung([
        { userId: 'mock-user-1', displayName: 'Admin User' }
      ]);
    }
  };

  // Áp dụng bộ lọc
  const apDungBoLoc = async (): Promise<void> => {
    try {
      setDangTai(true);
      const token = layTokenXacThuc();
      if (!token) return;

      // Tạo query parameters từ bộ lọc
      const params = new URLSearchParams();
      if (boLoc.loaiHoatDong) params.append('activityType', boLoc.loaiHoatDong);
      if (boLoc.loaiDoiTuong) params.append('entityType', boLoc.loaiDoiTuong);
      if (boLoc.duAnId) params.append('projectId', boLoc.duAnId);
      if (boLoc.nguoiDungId) params.append('userId', boLoc.nguoiDungId);
      if (boLoc.tuNgay) params.append('fromDate', boLoc.tuNgay);
      if (boLoc.denNgay) params.append('toDate', boLoc.denNgay);
      if (boLoc.tuKhoaTimKiem) params.append('search', boLoc.tuKhoaTimKiem);

      const url = `http://localhost:5000/api/activitylogs?${params.toString()}`;
      console.log('🔍 Tìm kiếm với URL:', url);

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const duLieu: PhanHoiAPI = await response.json();
        setDanhSachHoatDong(duLieu.items || []);
        themThongBao(`🔍 Tìm thấy ${duLieu.items?.length || 0} kết quả`, 'info');
      }
    } catch (err) {
      console.error('Lỗi khi áp dụng bộ lọc:', err);
      themThongBao('❌ Lỗi khi tìm kiếm', 'error');
    } finally {
      setDangTai(false);
    }
  };

  // Xóa bộ lọc
  const xoaBoLoc = (): void => {
    setBoLoc({
      loaiHoatDong: '',
      loaiDoiTuong: '',
      duAnId: '',
      nguoiDungId: '',
      tuNgay: '',
      denNgay: '',
      tuKhoaTimKiem: ''
    });
    taiDanhSachHoatDong();
  };
  const refreshNgayLapTuc = async (): Promise<void> => {
    console.log('🔄 Refresh ngay lập tức do có hoạt động mới');
    await taiDanhSachHoatDong();
  };

  // Expose function để có thể gọi từ bên ngoài
  (window as any).refreshActivityLogs = refreshNgayLapTuc;

  // Thêm thông báo
  const themThongBao = (tinNhan: string, loai: 'success' | 'info' | 'warning' | 'error' = 'info'): void => {
    console.log('🔔 THÊM THÔNG BÁO:', tinNhan, 'Loại:', loai);
    
    const thongBao: ThongBao = {
      id: Date.now(),
      message: tinNhan,
      type: loai,
      timestamp: Date.now()
    };
    
    console.log('📝 Thông báo được tạo:', thongBao);
    
    setDanhSachThongBao(prev => {
      const newList = [thongBao, ...prev.slice(0, 4)];
      console.log('📋 Danh sách thông báo mới:', newList);
      return newList;
    });
    
    // Phát âm thanh thông báo (tùy chọn)
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
      audio.volume = 0.3;
      audio.play().catch(() => {}); // Bỏ qua lỗi nếu âm thanh thất bại
      console.log('🔊 Đã phát âm thanh thông báo');
    } catch (e) {
      console.log('🔇 Không thể phát âm thanh:', e);
    }
    
    // Tự động xóa thông báo sau 5 giây
    setTimeout(() => {
      console.log('⏰ Tự động xóa thông báo ID:', thongBao.id);
      setDanhSachThongBao(prev => prev.filter(n => n.id !== thongBao.id));
    }, 5000);
  };

  // Xóa thông báo thủ công
  const xoaThongBao = (id: number): void => {
    setDanhSachThongBao(prev => prev.filter(n => n.id !== id));
  };

  // Lấy token xác thực (điều chỉnh theo hệ thống auth của bạn)
  const layTokenXacThuc = (): string | null => {
    // Thử các khóa lưu trữ token có thể có
    const cacKhoaCo = [
      'authToken',
      'token', 
      'accessToken',
      'jwt',
      'auth_token',
      'access_token'
    ];
    
    // Kiểm tra localStorage trước
    for (const khoa of cacKhoaCo) {
      const token = localStorage.getItem(khoa);
      if (token) {
        console.log(`Tìm thấy token trong localStorage với khóa: ${khoa}`);
        return token;
      }
    }
    
    // Kiểm tra sessionStorage
    for (const khoa of cacKhoaCo) {
      const token = sessionStorage.getItem(khoa);
      if (token) {
        console.log(`Tìm thấy token trong sessionStorage với khóa: ${khoa}`);
        return token;
      }
    }
    
    console.warn('Không tìm thấy token xác thực trong bất kỳ bộ nhớ nào');
    return null;
  };

  const taiDanhSachHoatDong = async (): Promise<void> => {
    try {
      console.log('🔄 Bắt đầu tải danh sách hoạt động...');
      setDangTai(true);
      const token = layTokenXacThuc();
      
      if (!token) {
        console.log('❌ Không có token');
        setLoi('Không tìm thấy token xác thực. Vui lòng đăng nhập lại.');
        // Không reset danh sách khi không có token
        return;
      }
      
      console.log('🔑 Đang tải hoạt động với token:', token.substring(0, 20) + '...');
      console.log('📊 ID hoạt động cuối hiện tại:', idHoatDongCuoi);
      
      const response = await fetch('http://localhost:5000/api/ActivityLogs?page=1&pageSize=10', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('📡 Trạng thái phản hồi API:', response.status);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Token không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const duLieu: PhanHoiAPI = await response.json();
      console.log('📋 Dữ liệu hoạt động nhận được:', duLieu);
      console.log('📊 Số lượng items:', duLieu.items?.length || 0);
      
      // Kiểm tra hoạt động mới và hiển thị thông báo
      if (!dangTai && duLieu.items && duLieu.items.length > 0) {
        const hoatDongMoiNhat = duLieu.items[0];
        console.log('🆕 Hoạt động mới nhất:', hoatDongMoiNhat);
        console.log('🔍 So sánh ID:', hoatDongMoiNhat.activityLogId, 'vs', idHoatDongCuoi);
        
        // Kiểm tra xem đây có phải hoạt động mới không (theo ID và không phải lần tải đầu)
        if (idHoatDongCuoi > 0 && hoatDongMoiNhat.activityLogId > idHoatDongCuoi) {
          console.log('🎉 Phát hiện hoạt động mới!');
          const cacHoatDongMoi = duLieu.items.filter(hoatDong => hoatDong.activityLogId > idHoatDongCuoi);
          console.log('📝 Các hoạt động mới:', cacHoatDongMoi);
          
          cacHoatDongMoi.forEach(hoatDong => {
            const textLoaiHoatDong = layTextLoaiHoatDong(hoatDong.activityType);
            const tinNhan = `🎉 ${hoatDong.userName} ${textLoaiHoatDong}: ${hoatDong.entityName || hoatDong.description.substring(0, 50)}`;
            console.log('🔔 Tạo thông báo:', tinNhan);
            themThongBao(tinNhan, 'success');
          });
        } else {
          console.log('ℹ️ Không có hoạt động mới hoặc lần tải đầu');
        }
        
        // Cập nhật các biến theo dõi
        console.log('📌 Cập nhật ID hoạt động cuối:', hoatDongMoiNhat.activityLogId);
        setIdHoatDongCuoi(hoatDongMoiNhat.activityLogId);
      } else {
        console.log('⏳ Đang tải hoặc không có dữ liệu');
      }
      
      setDanhSachHoatDong(duLieu.items || []);
      setLoi(null);
      console.log('✅ Tải hoạt động thành công');
    } catch (err) {
      const tinNhanLoi = err instanceof Error ? err.message : 'Lỗi không xác định';
      console.error('❌ Lỗi khi tải hoạt động:', err);
      setLoi('Không thể tải nhật ký hoạt động: ' + tinNhanLoi);
      
      // Không reset danh sách khi có lỗi, chỉ hiển thị mock data nếu danh sách trống
      if (danhSachHoatDong.length === 0) {
        console.log('📝 Hiển thị mock data do backend không available');
        const mockActivities: NhatKyHoatDong[] = [
          {
            activityLogId: 1,
            userId: 'mock-user-1',
            userName: 'Admin User',
            activityType: 'task_created',
            entityType: 'Task',
            entityId: 'mock-task-1',
            entityName: 'Sample Task',
            projectId: 'mock-project-1',
            projectName: 'Sample Project',
            description: 'Tạo task mẫu để demo UI',
            createdAt: new Date().toISOString(),
            relativeTime: 'Vừa xong'
          },
          {
            activityLogId: 2,
            userId: 'mock-user-1',
            userName: 'Admin User',
            activityType: 'project_created',
            entityType: 'Project',
            entityId: 'mock-project-1',
            entityName: 'Sample Project',
            description: 'Tạo dự án mẫu để demo UI',
            createdAt: new Date(Date.now() - 60000).toISOString(),
            relativeTime: '1 phút trước'
          }
        ];
        setDanhSachHoatDong(mockActivities);
        themThongBao('ℹ️ Hiển thị dữ liệu mẫu - backend chưa sẵn sàng', 'info');
      }
    } finally {
      setDangTai(false);
    }
  };

  const taiThongKe = async (): Promise<void> => {
    try {
      const token = layTokenXacThuc();
      
      if (!token) return;
      
      const response = await fetch('http://localhost:5000/api/ActivityLogs/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const duLieu: ThongKeHoatDong = await response.json();
      setThongKe(duLieu);
    } catch (err) {
      console.error('Lỗi khi tải thống kê:', err);
      // Set mock stats khi backend không available
      setThongKe({
        totalLogs: 2,
        logsToday: 1,
        logsThisWeek: 2,
        logsThisMonth: 2
      });
    }
  };

  const taoLogThuNghiem = async (): Promise<void> => {
    try {
      const token = layTokenXacThuc();
      
      if (!token) {
        alert('Không tìm thấy token xác thực');
        return;
      }
      
      const response = await fetch('http://localhost:5000/api/activitylogs/test-log', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: 'Log thử nghiệm từ frontend nâng cao'
        })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      // Làm mới danh sách hoạt động sau khi tạo log thử nghiệm
      await taiDanhSachHoatDong();
      themThongBao('✅ Đã tạo log thử nghiệm thành công!', 'success');
    } catch (err) {
      const tinNhanLoi = err instanceof Error ? err.message : 'Lỗi không xác định';
      themThongBao('❌ Lỗi tạo log thử nghiệm: ' + tinNhanLoi, 'error');
      console.error('Lỗi khi tạo log thử nghiệm:', err);
    }
  };

  useEffect(() => {
    console.log('🚀 Component NhatKyHoatDong đã mount');
    
    taiDanhSachHoatDong();
    taiThongKe();
    taiDuLieuBoLoc(); // Thêm dòng này
    
    // Hiển thị thông báo chào mừng khi tải lần đầu
    setTimeout(() => {
      console.log('👋 Hiển thị thông báo chào mừng');
      themThongBao('📋 Nhật ký Hoạt động đã sẵn sàng! Click "Làm Mới" để cập nhật.', 'info');
    }, 2000);
    
    // Tắt auto-refresh để tránh reset liên tục khi backend không available
    // TODO: Bật lại khi backend sẵn sàng
    /*
    // Tự động làm mới mỗi 30 giây (tăng từ 5 giây để giảm spam)
    const interval = setInterval(() => {
      console.log('⏰ Auto refresh mỗi 30 giây');
      taiDanhSachHoatDong();
    }, 30000);
    
    return () => {
      console.log('🔄 Cleanup interval');
      clearInterval(interval);
    };
    */
  }, []);

  const layTextLoaiHoatDong = (loaiHoatDong: string): string => {
    const cacTextLoai: Record<string, string> = {
      'task_created': 'đã tạo nhiệm vụ',
      'task_updated': 'đã cập nhật nhiệm vụ',
      'task_deleted': 'đã xóa nhiệm vụ',
      'task_status_changed': 'đã thay đổi trạng thái nhiệm vụ',
      'task_assigned': 'đã gán nhiệm vụ',
      'task_accepted': 'đã chấp nhận nhiệm vụ',
      'task_confirmed': 'đã xác nhận nhiệm vụ',
      'project_created': 'đã tạo dự án',
      'project_updated': 'đã cập nhật dự án',
      'project_deleted': 'đã xóa dự án',
      'comment_added': 'đã thêm bình luận',
      'comment_updated': 'đã cập nhật bình luận',
      'comment_deleted': 'đã xóa bình luận',
      'comment_liked': 'đã thích bình luận',
      'user_added_to_project': 'đã thêm thành viên vào dự án',
      'user_removed_from_project': 'đã xóa thành viên khỏi dự án',
      'user_role_changed': 'đã thay đổi vai trò người dùng'
    };
    return cacTextLoai[loaiHoatDong] || 'đã thực hiện hoạt động';
  };

  const layBieuTuongHoatDong = (loaiHoatDong: string): React.ReactNode => {
    const cacBieuTuong: Record<string, React.ReactNode> = {
      'task_created': <Plus size={16} color="#10b981" />,
      'task_updated': <Edit size={16} color="#f59e0b" />,
      'task_deleted': <Trash2 size={16} color="#dc2626" />,
      'task_status_changed': <CheckSquare size={16} color="#2563eb" />,
      'task_assigned': <User size={16} color="#7c3aed" />,
      'task_accepted': <CheckSquare size={16} color="#10b981" />,
      'task_confirmed': <CheckSquare size={16} color="#059669" />,
      'project_created': <FolderKanban size={16} color="#10b981" />,
      'project_updated': <Edit size={16} color="#f59e0b" />,
      'project_deleted': <Trash2 size={16} color="#dc2626" />,
      'comment_added': <MessageSquare size={16} color="#2563eb" />,
      'comment_updated': <Edit size={16} color="#f59e0b" />,
      'comment_deleted': <Trash2 size={16} color="#dc2626" />,
      'comment_liked': <MessageSquare size={16} color="#ec4899" />,
      'user_added_to_project': <User size={16} color="#10b981" />,
      'user_removed_from_project': <User size={16} color="#dc2626" />,
      'user_role_changed': <User size={16} color="#f59e0b" />
    };
    return cacBieuTuong[loaiHoatDong] || <FileText size={16} color="#6b7280" />;
  };

  if (dangTai) return <div className="loading">Đang tải nhật ký hoạt động...</div>;

  console.log('🎨 RENDER - Số thông báo hiện tại:', danhSachThongBao.length);
  console.log('📋 RENDER - Danh sách thông báo:', danhSachThongBao);

  return (
    <div className="activity-logs">
      {/* Thông báo */}
      <div className="notifications-container">
        {danhSachThongBao.map(thongBao => (
          <div 
            key={`notification-${thongBao.id}-${thongBao.timestamp}`} 
            className={`notification notification-${thongBao.type}`}
          >
            <div className="notification-content">
              <span className="notification-message">{thongBao.message}</span>
              <button 
                className="notification-close"
                onClick={() => xoaThongBao(thongBao.id)}
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="activity-header">
        <h2>📋 Nhật Ký Hoạt Động Nâng Cao</h2>
        <div className="activity-actions">
          <button onClick={taiDanhSachHoatDong} className="refresh-btn">
            <RefreshCw size={16} />
            Làm Mới
          </button>
          <button 
            onClick={() => setHienThiBoLoc(!hienThiBoLoc)} 
            className={`filter-btn ${hienThiBoLoc ? 'active' : ''}`}
          >
            <Filter size={16} />
            Bộ Lọc
          </button>
          <button onClick={taoLogThuNghiem} className="test-btn">
            <Plus size={16} />
            Tạo Log Test
          </button>
        </div>
      </div>

      {/* Bộ lọc nâng cao */}
      {hienThiBoLoc && (
        <div className="filter-panel">
          <div className="filter-row">
            <div className="filter-group">
              <label>🔍 Tìm kiếm:</label>
              <div className="search-input">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Tìm kiếm trong mô tả..."
                  value={boLoc.tuKhoaTimKiem}
                  onChange={(e) => setBoLoc({...boLoc, tuKhoaTimKiem: e.target.value})}
                />
              </div>
            </div>
            <div className="filter-group">
              <label>📅 Từ ngày:</label>
              <input
                type="date"
                value={boLoc.tuNgay}
                onChange={(e) => setBoLoc({...boLoc, tuNgay: e.target.value})}
              />
            </div>
            <div className="filter-group">
              <label>📅 Đến ngày:</label>
              <input
                type="date"
                value={boLoc.denNgay}
                onChange={(e) => setBoLoc({...boLoc, denNgay: e.target.value})}
              />
            </div>
          </div>
          
          <div className="filter-row">
            <div className="filter-group">
              <label>🎯 Loại hoạt động:</label>
              <select
                value={boLoc.loaiHoatDong}
                onChange={(e) => setBoLoc({...boLoc, loaiHoatDong: e.target.value})}
              >
                <option value="">Tất cả</option>
                <option value="task_created">Tạo nhiệm vụ</option>
                <option value="task_updated">Cập nhật nhiệm vụ</option>
                <option value="task_deleted">Xóa nhiệm vụ</option>
                <option value="task_status_changed">Thay đổi trạng thái</option>
                <option value="task_assigned">Gán nhiệm vụ</option>
                <option value="project_created">Tạo dự án</option>
                <option value="project_updated">Cập nhật dự án</option>
                <option value="comment_added">Thêm bình luận</option>
              </select>
            </div>
            
            <div className="filter-group">
              <label>📁 Dự án:</label>
              <select
                value={boLoc.duAnId}
                onChange={(e) => setBoLoc({...boLoc, duAnId: e.target.value})}
              >
                <option value="">Tất cả dự án</option>
                {danhSachDuAn.map(duAn => (
                  <option key={`project-${duAn.projectId}`} value={duAn.projectId}>
                    {duAn.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="filter-group">
              <label>👤 Người dùng:</label>
              <select
                value={boLoc.nguoiDungId}
                onChange={(e) => setBoLoc({...boLoc, nguoiDungId: e.target.value})}
              >
                <option value="">Tất cả người dùng</option>
                {danhSachNguoiDung.map(nguoiDung => (
                  <option key={`user-${nguoiDung.userId}`} value={nguoiDung.userId}>
                    {nguoiDung.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="filter-actions">
            <button onClick={apDungBoLoc} className="apply-filter-btn">
              <Search size={16} />
              Áp Dụng Bộ Lọc
            </button>
            <button onClick={xoaBoLoc} className="clear-filter-btn">
              Xóa Bộ Lọc
            </button>
          </div>
        </div>
      )}

      {loi && <div className="error">{loi}</div>}

      {thongKe && (
        <div className="stats-summary">
          <div className="stat-item">
            <span className="stat-label">Tổng:</span>
            <span className="stat-value">{thongKe.totalLogs}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Hôm nay:</span>
            <span className="stat-value">{thongKe.logsToday}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Tuần này:</span>
            <span className="stat-value">{thongKe.logsThisWeek}</span>
          </div>
        </div>
      )}

      <div className="activity-list">
        {danhSachHoatDong.length === 0 ? (
          <div className="no-activities">
            <FileText size={48} color="#9ca3af" />
            <h3>Chưa có hoạt động nào</h3>
            <p>Hãy tạo nhiệm vụ mới hoặc thực hiện các thao tác để xem nhật ký hoạt động!</p>
          </div>
        ) : (
          danhSachHoatDong.map(hoatDong => (
            <div key={`activity-${hoatDong.activityLogId}-${hoatDong.createdAt}`} className="activity-item-enhanced">
              <div className="activity-icon-enhanced">
                {layBieuTuongHoatDong(hoatDong.activityType)}
              </div>
              <div className="activity-content-enhanced">
                <div className="activity-main">
                  <div className="activity-description-enhanced">
                    <strong>{hoatDong.userName}</strong> {layTextLoaiHoatDong(hoatDong.activityType)}
                    {hoatDong.entityName && (
                      <span className="entity-name"> "{hoatDong.entityName}"</span>
                    )}
                  </div>
                  <div className="activity-time-enhanced">
                    <Calendar size={12} />
                    {hoatDong.relativeTime}
                  </div>
                </div>
                
                {hoatDong.description && (
                  <div className="activity-description-detail">
                    {hoatDong.description}
                  </div>
                )}
                
                <div className="activity-meta-enhanced">
                  {hoatDong.entityType && (
                    <span className={`entity-badge entity-${hoatDong.entityType.toLowerCase()}`}>
                      {hoatDong.entityType}
                    </span>
                  )}
                  {hoatDong.projectName && (
                    <span className="project-badge">
                      <FolderKanban size={12} />
                      {hoatDong.projectName}
                    </span>
                  )}
                </div>
                
                {/* Hiển thị thay đổi chi tiết nếu có */}
                {(hoatDong.oldValues || hoatDong.newValues) && (
                  <div className="activity-changes">
                    <details>
                      <summary>Xem chi tiết thay đổi</summary>
                      <div className="changes-content">
                        {hoatDong.oldValues && (
                          <div className="old-values">
                            <strong>Giá trị cũ:</strong>
                            <pre>{JSON.stringify(hoatDong.oldValues, null, 2)}</pre>
                          </div>
                        )}
                        {hoatDong.newValues && (
                          <div className="new-values">
                            <strong>Giá trị mới:</strong>
                            <pre>{JSON.stringify(hoatDong.newValues, null, 2)}</pre>
                          </div>
                        )}
                      </div>
                    </details>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NhatKyHoatDong;