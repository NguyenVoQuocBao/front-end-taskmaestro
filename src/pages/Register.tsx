import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { UserPlus } from 'lucide-react';

interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
}

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const password = watch('password');

  const onSubmit = async (data: RegisterForm) => {
    setIsSubmitting(true);
    setError('');
    try {
      await api.post('/Auth/register', {
        username: data.username,
        email: data.email,
        password: data.password,
        fullName: data.fullName,
      });
      navigate('/login', { state: { message: 'Đăng ký thành công! Vui lòng đăng nhập.' } });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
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

      {/* Right side - Register Form */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: 40
      }}>
        <div className="card" style={{ width: 450, maxWidth: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <UserPlus size={48} color="#667eea" style={{ marginBottom: 16 }} />
            <h2 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Tạo tài khoản</h2>
            <p style={{ color: '#6b7280' }}>Đăng ký để bắt đầu sử dụng TaskMaestro</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Họ tên <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                {...register('fullName', { required: 'Họ tên là bắt buộc' })}
                className="input"
                placeholder="Nguyễn Văn A"
              />
              {errors.fullName && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.fullName.message}</span>}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Tên đăng nhập <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                {...register('username', { 
                  required: 'Tên đăng nhập là bắt buộc',
                  minLength: { value: 3, message: 'Tối thiểu 3 ký tự' }
                })}
                className="input"
                placeholder="username"
              />
              {errors.username && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.username.message}</span>}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Email <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="email"
                {...register('email', { 
                  required: 'Email là bắt buộc',
                  pattern: { value: /^\S+@\S+$/i, message: 'Email không hợp lệ' }
                })}
                className="input"
                placeholder="email@example.com"
              />
              {errors.email && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.email.message}</span>}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Mật khẩu <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="password"
                {...register('password', { 
                  required: 'Mật khẩu là bắt buộc',
                  minLength: { value: 6, message: 'Mật khẩu tối thiểu 6 ký tự' }
                })}
                className="input"
                placeholder="••••••••"
              />
              {errors.password && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.password.message}</span>}
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 500 }}>
                Xác nhận mật khẩu <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="password"
                {...register('confirmPassword', { 
                  required: 'Vui lòng xác nhận mật khẩu',
                  validate: value => value === password || 'Mật khẩu không khớp'
                })}
                className="input"
                placeholder="••••••••"
              />
              {errors.confirmPassword && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.confirmPassword.message}</span>}
            </div>

            {error && <div style={{ color: '#dc2626', marginBottom: 20, fontSize: 14, textAlign: 'center' }}>{error}</div>}

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: 12 }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Đang đăng ký...' : 'Đăng ký'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14 }}>
            Đã có tài khoản?{' '}
            <Link to="/login" style={{ color: '#667eea', fontWeight: 500, textDecoration: 'none' }}>
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
