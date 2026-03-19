import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { LogIn, Mail } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuthStore();
  const location = useLocation();
  const message = (location.state as any)?.message;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
    } catch {
      setError('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      {/* Left side - Branding */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '60px',
        color: 'white'
      }}>
        <h1 style={{ fontSize: 48, fontWeight: 700, marginBottom: 20 }}>TaskMaestro</h1>
        <p style={{ fontSize: 20, opacity: 0.9, lineHeight: 1.6 }}>
          Quản lý công việc hiệu quả<br />
          Theo dõi tiến độ dự án<br />
          Làm việc nhóm dễ dàng
        </p>
      </div>

      {/* Right side - Login Form */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: 40
      }}>
        <div className="card" style={{ width: 450, maxWidth: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <LogIn size={48} color="#667eea" style={{ marginBottom: 16 }} />
            <h2 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Đăng nhập</h2>
            <p style={{ color: '#6b7280' }}>Chào mừng trở lại!</p>
          </div>

          {message && (
            <div style={{ 
              background: '#d1fae5', 
              color: '#065f46', 
              padding: 12, 
              borderRadius: 6, 
              marginBottom: 20,
              fontSize: 14,
              textAlign: 'center'
            }}>
              {message}
            </div>
          )}

          {/* Google Login - Tạm thời tắt vì Google chưa approve localhost origin
              Sẽ bật lại khi deploy lên production domain */}
          {/* 
          <div style={{ marginBottom: 24 }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Đăng nhập Google thất bại')}
              theme="outline"
              size="large"
              text="signin_with"
              width="100%"
            />
          </div>

          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 16, 
            marginBottom: 24,
            color: '#9ca3af',
            fontSize: 14
          }}>
            <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
            <span>hoặc</span>
            <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
          </div>
          */}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                <Mail size={16} style={{ verticalAlign: 'middle', marginRight: 8 }} />
                Email
              </label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@taskmaestro.com"
                required
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Mật khẩu</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            {error && <div style={{ color: '#dc2626', marginBottom: 20, fontSize: 14, textAlign: 'center' }}>{error}</div>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: 12 }}>
              Đăng nhập
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14 }}>
            Chưa có tài khoản?{' '}
            <Link to="/register" style={{ color: '#667eea', fontWeight: 500, textDecoration: 'none' }}>
              Đăng ký ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
