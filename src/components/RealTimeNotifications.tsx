import { useEffect, useState } from 'react';
import { Bell, X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

interface ThongBaoRealTime {
  id: string;
  tieuDe: string;
  noiDung: string;
  loai: 'success' | 'info' | 'warning' | 'error';
  thoiGian: Date;
  daDoc: boolean;
}

export default function ThongBaoRealTime() {
  const [danhSachThongBao, setDanhSachThongBao] = useState<ThongBaoRealTime[]>([]);
  const [hienThiPanel, setHienThiPanel] = useState(false);
  const [soThongBaoChuaDoc, setSoThongBaoChuaDoc] = useState(0);

  // Hàm thêm thông báo mới
  const themThongBao = (thongBao: Omit<ThongBaoRealTime, 'id' | 'thoiGian' | 'daDoc'>) => {
    const thongBaoMoi: ThongBaoRealTime = {
      ...thongBao,
      id: Date.now().toString(),
      thoiGian: new Date(),
      daDoc: false,
    };

    setDanhSachThongBao(prev => [thongBaoMoi, ...prev.slice(0, 19)]); // Giữ tối đa 20 thông báo
    setSoThongBaoChuaDoc(prev => prev + 1);

    // Phát âm thanh thông báo
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
      audio.volume = 0.2;
      audio.play().catch(() => {});
    } catch (e) {
      console.log('Không thể phát âm thanh:', e);
    }
  };

  // Đánh dấu đã đọc
  const danhDauDaDoc = (id: string) => {
    setDanhSachThongBao(prev => 
      prev.map(tb => tb.id === id ? { ...tb, daDoc: true } : tb)
    );
    setSoThongBaoChuaDoc(prev => Math.max(0, prev - 1));
  };

  // Đánh dấu tất cả đã đọc
  const danhDauTatCaDaDoc = () => {
    setDanhSachThongBao(prev => prev.map(tb => ({ ...tb, daDoc: true })));
    setSoThongBaoChuaDoc(0);
  };

  // Xóa thông báo
  const xoaThongBao = (id: string) => {
    setDanhSachThongBao(prev => prev.filter(tb => tb.id !== id));
  };

  // Lắng nghe sự kiện từ ActivityLogs
  useEffect(() => {
    const handleActivityUpdate = (event: CustomEvent) => {
      const { hoatDong } = event.detail;
      themThongBao({
        tieuDe: 'Hoạt động mới',
        noiDung: `${hoatDong.userName} ${hoatDong.description}`,
        loai: 'info',
      });
    };

    window.addEventListener('activityUpdate' as any, handleActivityUpdate);
    
    // Test thông báo ban đầu
    setTimeout(() => {
      themThongBao({
        tieuDe: 'Hệ thống thông báo',
        noiDung: 'Thông báo real-time đã sẵn sàng!',
        loai: 'success',
      });
    }, 2000);

    return () => {
      window.removeEventListener('activityUpdate' as any, handleActivityUpdate);
    };
  }, []);

  const layBieuTuongLoai = (loai: string) => {
    switch (loai) {
      case 'success': return <CheckCircle size={16} color="#10b981" />;
      case 'warning': return <AlertTriangle size={16} color="#f59e0b" />;
      case 'error': return <AlertCircle size={16} color="#dc2626" />;
      default: return <Info size={16} color="#2563eb" />;
    }
  };

  const layMauLoai = (loai: string) => {
    switch (loai) {
      case 'success': return '#dcfce7';
      case 'warning': return '#fef3c7';
      case 'error': return '#fecaca';
      default: return '#dbeafe';
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Nút thông báo */}
      <button
        onClick={() => setHienThiPanel(!hienThiPanel)}
        style={{
          position: 'relative',
          padding: '8px 12px',
          background: hienThiPanel ? '#2563eb' : '#f3f4f6',
          color: hienThiPanel ? 'white' : '#374151',
          border: '1px solid #d1d5db',
          borderRadius: '6px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          transition: 'all 0.2s',
        }}
      >
        <Bell size={16} />
        Thông báo
        {soThongBaoChuaDoc > 0 && (
          <span style={{
            position: 'absolute',
            top: '-6px',
            right: '-6px',
            background: '#dc2626',
            color: 'white',
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            fontSize: '11px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
          }}>
            {soThongBaoChuaDoc > 99 ? '99+' : soThongBaoChuaDoc}
          </span>
        )}
      </button>

      {/* Panel thông báo */}
      {hienThiPanel && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          width: '400px',
          maxHeight: '500px',
          background: 'white',
          border: '1px solid #d1d5db',
          borderRadius: '8px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
          zIndex: 1000,
          marginTop: '8px',
        }}>
          {/* Header */}
          <div style={{
            padding: '16px',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
              Thông báo ({danhSachThongBao.length})
            </h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              {soThongBaoChuaDoc > 0 && (
                <button
                  onClick={danhDauTatCaDaDoc}
                  style={{
                    padding: '4px 8px',
                    background: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Đánh dấu tất cả đã đọc
                </button>
              )}
              <button
                onClick={() => setHienThiPanel(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Danh sách thông báo */}
          <div style={{
            maxHeight: '400px',
            overflowY: 'auto',
          }}>
            {danhSachThongBao.length === 0 ? (
              <div style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: '#6b7280',
              }}>
                <Bell size={32} color="#d1d5db" />
                <p style={{ margin: '8px 0 0 0' }}>Chưa có thông báo nào</p>
              </div>
            ) : (
              danhSachThongBao.map(thongBao => (
                <div
                  key={thongBao.id}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #f3f4f6',
                    background: thongBao.daDoc ? 'white' : layMauLoai(thongBao.loai),
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                  }}
                  onClick={() => danhDauDaDoc(thongBao.id)}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '8px',
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '4px',
                      }}>
                        {layBieuTuongLoai(thongBao.loai)}
                        <span style={{
                          fontSize: '14px',
                          fontWeight: thongBao.daDoc ? 'normal' : '600',
                        }}>
                          {thongBao.tieuDe}
                        </span>
                        {!thongBao.daDoc && (
                          <div style={{
                            width: '8px',
                            height: '8px',
                            background: '#2563eb',
                            borderRadius: '50%',
                          }} />
                        )}
                      </div>
                      <p style={{
                        margin: 0,
                        fontSize: '13px',
                        color: '#6b7280',
                        lineHeight: '1.4',
                      }}>
                        {thongBao.noiDung}
                      </p>
                      <div style={{
                        fontSize: '11px',
                        color: '#9ca3af',
                        marginTop: '4px',
                      }}>
                        {thongBao.thoiGian.toLocaleString('vi-VN')}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        xoaThongBao(thongBao.id);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '2px',
                        opacity: 0.5,
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}