# Hướng dẫn Setup Frontend + Backend

## Option 1: Tách riêng (Recommended) ✅

### Cấu trúc thư mục
```
taskmaestro/
├── backend/          # Backend code của bạn
│   ├── src/
│   ├── package.json
│   └── ...
└── frontend/         # Frontend code (thư mục này)
    ├── src/
    ├── package.json
    └── ...
```

### Cách setup:

1. **Di chuyển frontend vào thư mục riêng:**
```bash
# Từ thư mục cha
mkdir taskmaestro
cd taskmaestro
mv /path/to/current/frontend ./frontend
mv /path/to/your/backend ./backend
```

2. **Tạo root package.json** (trong thư mục `taskmaestro/`):
```json
{
  "name": "taskmaestro",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:backend": "cd backend && npm run dev",
    "dev:frontend": "cd frontend && npm run dev",
    "install:all": "cd backend && npm install && cd ../frontend && npm install"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

3. **Chạy cả 2:**
```bash
# Cài đặt dependencies cho cả 2
npm run install:all

# Chạy cả backend và frontend cùng lúc
npm run dev
```

---

## Option 2: Monorepo (Chung 1 repo)

### Cấu trúc thư mục
```
taskmaestro/
├── apps/
│   ├── backend/
│   └── frontend/
├── package.json
└── ...
```

### Cách setup với npm workspaces:

**Root package.json:**
```json
{
  "name": "taskmaestro-monorepo",
  "version": "1.0.0",
  "private": true,
  "workspaces": [
    "apps/backend",
    "apps/frontend"
  ],
  "scripts": {
    "dev": "npm run dev --workspaces",
    "dev:backend": "npm run dev --workspace=apps/backend",
    "dev:frontend": "npm run dev --workspace=apps/frontend"
  }
}
```

**Chạy:**
```bash
# Cài đặt tất cả
npm install

# Chạy cả 2
npm run dev
```

---

## So sánh

| Tiêu chí | Tách riêng | Monorepo |
|----------|------------|----------|
| Đơn giản | ✅ Dễ hiểu | ⚠️ Phức tạp hơn |
| Deploy | ✅ Độc lập | ⚠️ Cần config |
| Share code | ❌ Khó | ✅ Dễ dàng |
| Dependencies | ✅ Riêng biệt | ⚠️ Có thể conflict |
| Phù hợp | Team nhỏ, dự án đơn giản | Team lớn, nhiều packages |

---

## Recommendation cho bạn: **Tách riêng** ✅

Vì:
- Dễ quản lý
- Backend và Frontend deploy riêng
- Không cần share code giữa 2 bên
- Đơn giản hơn cho người mới

---

## Cấu hình kết nối

### Frontend → Backend

**Trong `frontend/vite.config.ts`:**
```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5000', // Port backend của bạn
      changeOrigin: true,
    },
  },
}
```

### Backend CORS

Backend cần enable CORS cho frontend:

**Nếu dùng Express.js:**
```javascript
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

**Nếu dùng .NET:**
```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy => policy.WithOrigins("http://localhost:3000")
                       .AllowAnyHeader()
                       .AllowAnyMethod()
                       .AllowCredentials());
});
```

---

## Chạy development

### Cách 1: Chạy riêng từng cái
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### Cách 2: Dùng concurrently (từ root)
```bash
npm run dev
```

---

## Production Build

```bash
# Build frontend
cd frontend
npm run build
# Output: frontend/dist/

# Deploy backend và frontend riêng
# Backend: Deploy như bình thường
# Frontend: Deploy folder dist/ lên hosting (Vercel, Netlify, etc.)
```
