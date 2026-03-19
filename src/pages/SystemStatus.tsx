import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, RefreshCw, Server, Database, Wifi } from 'lucide-react';
import api from '@/lib/api';

interface SystemStatus {
  backend: 'online' | 'offline' | 'checking';
  database: 'online' | 'offline' | 'checking';
  auth: 'working' | 'failed' | 'checking';
  apis: {
    projects: 'working' | 'failed' | 'checking';
    tasks: 'working' | 'failed' | 'checking';
    activityLogs: 'working' | 'failed' | 'checking';
    notifications: 'working' | 'failed' | 'checking';
  };
  lastChecked: Date | null;
}

export default function TinhTrangHeThong() {
  const [status, setStatus] = useState<SystemStatus>({
    backend: 'checking',
    database: 'checking',
    auth: 'checking',
    apis: {
      projects: 'checking',
      tasks: 'checking',
      activityLogs: 'checking',
      notifications: 'checking'
    },
    lastChecked: null
  });

  const [isChecking, setIsChecking] = useState(false);

  const kiemTraHeThong = async () => {
    setIsChecking(true);
    const newStatus: SystemStatus = {
      backend: 'checking',
      database: 'checking', 
      auth: 'checking',
      apis: {
        projects: 'checking',
        tasks: 'checking',
        activityLogs: 'checking',
        notifications: 'checking'
      },
      lastChecked: new Date()
    };

    try {
      // Kiểm tra backend cơ bản
      const healthCheck = await fetch('http://localhost:5000/api/Auth/me', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (healthCheck.ok) {
        newStatus.backend = 'online';
        newStatus.auth = 'working';
        newStatus.database = 'online'; // Nếu auth work thì DB cũng work
      } else {
        newStatus.backend = 'offline';
        newStatus.auth = 'failed';
        newStatus.database = 'offline';
      }

      // Kiểm tra từng API
      const apiTests = [
        { name: 'projects', endpoint: '/Projects' },
        { name: 'tasks', endpoint: '/Tasks' },
        { name: 'activityLogs', endpoint: '/ActivityLogs' },
        { name: 'notifications', endpoint: '/Notifications' }
      ];

      for (const test of apiTests) {
        try {
          const response = await api.get(test.endpoint);
          newStatus.apis[test.name as keyof typeof newStatus.apis] = 'working';
        } catch (error) {
          newStatus.apis[test.name as keyof typeof newStatus.apis] = 'failed';
        }
      }

    } catch (error) {
      newStatus.backend = 'offline';
      newStatus.database = 'offline';
      newStatus.auth = 'failed';
      Object.keys(newStatus.apis).forEach(key => {
        newStatus.apis[key as keyof typeof newStatus.apis] = 'failed';
      });
    }

    setStatus(newStatus);
    setIsChecking(false);
  };

  useEffect(() => {
    kiemTraHeThong();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
      case 'working':
        return <CheckCircle size={20} className="text-green-500" />;
      case 'offline':
      case 'failed':
        return <XCircle size={20} className="text-red-500" />;
      case 'checking':
        return <AlertCircle size={20} className="text-yellow-500 animate-pulse" />;
      default:
        return <AlertCircle size={20} className="text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
        return 'Trực tuyến';
      case 'offline':
        return 'Ngoại tuyến';
      case 'working':
        return 'Hoạt động';
      case 'failed':
        return 'Lỗi';
      case 'checking':
        return 'Đang kiểm tra...';
      default:
        return 'Không xác định';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
      case 'working':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'offline':
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'checking':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">🔧 Tình Trạng Hệ Thống</h1>
          <p className="text-gray-600 mt-1">
            Kiểm tra tình trạng hoạt động của các thành phần hệ thống TaskMaestro
          </p>
        </div>
        
        <button
          onClick={kiemTraHeThong}
          disabled={isChecking}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw size={16} className={isChecking ? 'animate-spin' : ''} />
          {isChecking ? 'Đang kiểm tra...' : 'Kiểm tra lại'}
        </button>
      </div>

      {status.lastChecked && (
        <div className="mb-6 text-sm text-gray-500">
          Lần kiểm tra cuối: {status.lastChecked.toLocaleString('vi-VN')}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Backend Status */}
        <div className={`p-4 rounded-lg border-2 ${getStatusColor(status.backend)}`}>
          <div className="flex items-center gap-3 mb-2">
            <Server size={24} />
            <h3 className="font-semibold">Backend Server</h3>
          </div>
          <div className="flex items-center gap-2">
            {getStatusIcon(status.backend)}
            <span>{getStatusText(status.backend)}</span>
          </div>
          <div className="text-sm mt-2 opacity-75">
            http://localhost:5000/api
          </div>
        </div>

        {/* Database Status */}
        <div className={`p-4 rounded-lg border-2 ${getStatusColor(status.database)}`}>
          <div className="flex items-center gap-3 mb-2">
            <Database size={24} />
            <h3 className="font-semibold">Cơ sở dữ liệu</h3>
          </div>
          <div className="flex items-center gap-2">
            {getStatusIcon(status.database)}
            <span>{getStatusText(status.database)}</span>
          </div>
          <div className="text-sm mt-2 opacity-75">
            SQL Server Database
          </div>
        </div>

        {/* Auth Status */}
        <div className={`p-4 rounded-lg border-2 ${getStatusColor(status.auth)}`}>
          <div className="flex items-center gap-3 mb-2">
            <Wifi size={24} />
            <h3 className="font-semibold">Xác thực</h3>
          </div>
          <div className="flex items-center gap-2">
            {getStatusIcon(status.auth)}
            <span>{getStatusText(status.auth)}</span>
          </div>
          <div className="text-sm mt-2 opacity-75">
            JWT Authentication
          </div>
        </div>

        {/* API Status */}
        {Object.entries(status.apis).map(([apiName, apiStatus]) => (
          <div key={apiName} className={`p-4 rounded-lg border-2 ${getStatusColor(apiStatus)}`}>
            <div className="flex items-center gap-3 mb-2">
              <Wifi size={24} />
              <h3 className="font-semibold">API {apiName}</h3>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(apiStatus)}
              <span>{getStatusText(apiStatus)}</span>
            </div>
            <div className="text-sm mt-2 opacity-75">
              /api/{apiName}
            </div>
          </div>
        ))}
      </div>

      {/* Tổng quan */}
      <div className="mt-8 p-6 bg-gray-50 rounded-lg">
        <h2 className="text-lg font-semibold mb-4">📊 Tổng quan hệ thống</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {Object.values(status.apis).filter(s => s === 'working').length}
            </div>
            <div className="text-sm text-gray-600">API hoạt động</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {Object.values(status.apis).filter(s => s === 'failed').length}
            </div>
            <div className="text-sm text-gray-600">API lỗi</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {status.backend === 'online' ? '✓' : '✗'}
            </div>
            <div className="text-sm text-gray-600">Backend</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {status.database === 'online' ? '✓' : '✗'}
            </div>
            <div className="text-sm text-gray-600">Database</div>
          </div>
        </div>
      </div>

      {/* Hướng dẫn khắc phục */}
      {(status.backend === 'offline' || Object.values(status.apis).some(s => s === 'failed')) && (
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-semibold text-yellow-800 mb-2">🔧 Hướng dẫn khắc phục</h3>
          <ul className="text-sm text-yellow-700 space-y-1">
            {status.backend === 'offline' && (
              <li>• Kiểm tra backend server có đang chạy trên port 5000 không</li>
            )}
            {status.auth === 'failed' && (
              <li>• Kiểm tra token xác thực có hợp lệ không, thử đăng nhập lại</li>
            )}
            {Object.values(status.apis).some(s => s === 'failed') && (
              <li>• Một số API không hoạt động, kiểm tra backend logs để biết chi tiết</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}