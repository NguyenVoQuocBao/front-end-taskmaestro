# TaskMaestro Frontend

Frontend cho hệ thống quản lý công việc TaskMaestro.

## Công nghệ

- React 18 + TypeScript
- Vite
- React Router v6
- Zustand (state management)
- Axios (API calls)
- Lucide React (icons)

## Cài đặt

```bash
npm install
```

## Chạy development

```bash
npm run dev
```

Ứng dụng sẽ chạy tại http://localhost:3000

## Build production

```bash
npm run build
```

## Cấu trúc dự án

```
src/
├── components/     # Các component dùng chung
├── pages/          # Các trang chính
├── store/          # Zustand stores
├── types/          # TypeScript types
├── lib/            # Utilities (API client, etc)
├── App.tsx         # Root component
└── main.tsx        # Entry point
```

## Tính năng

- ✅ Đăng nhập/Đăng xuất
- ✅ Dashboard với thống kê
- ✅ Quản lý dự án
- ✅ Quản lý công việc
- ✅ Chi tiết công việc với bình luận
- ✅ Quản lý nhóm & phòng ban
- ✅ Quản lý người dùng (admin)

## API Backend

Frontend này cần kết nối với backend API tại `http://localhost:5000/api`

Các endpoint cần thiết:
- POST /api/auth/login
- GET /api/auth/me
- GET /api/dashboard/stats
- GET /api/projects
- GET /api/tasks
- GET /api/teams
- GET /api/users
- ...và nhiều endpoint khác

## Lưu ý

- Token được lưu trong localStorage
- API proxy được cấu hình trong vite.config.ts
- Cần có backend API để ứng dụng hoạt động đầy đủ
