# 🔔 Hướng Dẫn Tích Hợp Notification Khi Tạo Task

## Cách 1: Gọi Refresh Ngay Lập Tức

Sau khi tạo task thành công, gọi function này để refresh activity logs ngay:

```javascript
// Trong component tạo task, sau khi tạo thành công:
const handleCreateTask = async (taskData) => {
  try {
    // Tạo task
    const response = await api.post('/tasks', taskData);
    
    // Refresh activity logs ngay lập tức
    if (window.refreshActivityLogs) {
      setTimeout(() => {
        window.refreshActivityLogs();
      }, 1000); // Đợi 1 giây để backend xử lý xong
    }
    
    // Hiển thị thông báo thành công
    alert('Tạo task thành công!');
  } catch (error) {
    console.error('Lỗi tạo task:', error);
  }
};
```

## Cách 2: Sử dụng Custom Hook

Tạo custom hook để quản lý notifications:

```javascript
// hooks/useActivityNotification.js
import { useCallback } from 'react';

export const useActivityNotification = () => {
  const triggerActivityRefresh = useCallback(() => {
    if (window.refreshActivityLogs) {
      setTimeout(() => {
        window.refreshActivityLogs();
      }, 1000);
    }
  }, []);

  return { triggerActivityRefresh };
};

// Sử dụng trong component:
import { useActivityNotification } from '@/hooks/useActivityNotification';

const TaskForm = () => {
  const { triggerActivityRefresh } = useActivityNotification();
  
  const handleSubmit = async (data) => {
    // Tạo task
    await createTask(data);
    
    // Trigger notification
    triggerActivityRefresh();
  };
};
```

## Cách 3: Event-Based System

Tạo hệ thống event để giao tiếp giữa components:

```javascript
// utils/eventBus.js
class EventBus {
  constructor() {
    this.events = {};
  }

  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  emit(event, data) {
    if (this.events[event]) {
      this.events[event].forEach(callback => callback(data));
    }
  }

  off(event, callback) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
  }
}

export const eventBus = new EventBus();

// Trong ActivityLogs component:
useEffect(() => {
  const handleNewActivity = () => {
    refreshNgayLapTuc();
  };

  eventBus.on('newActivity', handleNewActivity);
  
  return () => {
    eventBus.off('newActivity', handleNewActivity);
  };
}, []);

// Trong TaskForm component:
const handleCreateTask = async (data) => {
  await createTask(data);
  
  // Emit event
  eventBus.emit('newActivity', { type: 'task_created' });
};
```

## Cách 4: WebSocket Real-time (Nâng cao)

Để có notification real-time hoàn hảo:

```javascript
// services/websocket.js
class WebSocketService {
  constructor() {
    this.ws = null;
    this.callbacks = {};
  }

  connect() {
    this.ws = new WebSocket('ws://localhost:5000/ws');
    
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (this.callbacks[data.type]) {
        this.callbacks[data.type](data);
      }
    };
  }

  on(event, callback) {
    this.callbacks[event] = callback;
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

export const wsService = new WebSocketService();

// Trong ActivityLogs component:
useEffect(() => {
  wsService.connect();
  
  wsService.on('activity_created', (data) => {
    // Hiển thị notification ngay lập tức
    themThongBao(`🎉 ${data.userName} đã tạo ${data.entityType}: ${data.entityName}`, 'success');
    
    // Refresh danh sách
    taiDanhSachHoatDong();
  });

  return () => {
    wsService.disconnect();
  };
}, []);
```

## Khuyến Nghị

**Cho development nhanh:** Sử dụng Cách 1 (gọi window.refreshActivityLogs)

**Cho production:** Sử dụng Cách 3 (Event Bus) hoặc Cách 4 (WebSocket)

## Test Ngay

1. Mở Dashboard
2. Click nút "⚡ Refresh Ngay" để test
3. Tạo task mới và xem notification xuất hiện trong 5 giây
4. Hoặc gọi `window.refreshActivityLogs()` trong console để test