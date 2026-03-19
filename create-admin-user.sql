-- Tạo user admin mặc định
-- Password: admin123 (cần hash bằng bcrypt hoặc thuật toán backend dùng)

USE [Data_TaskMaestro]
GO

-- Tạo admin user
INSERT INTO [dbo].[Users] (
    [UserId],
    [Username],
    [PasswordHash],
    [Email],
    [FullName],
    [DisplayName],
    [Role],
    [IsActive],
    [CreatedAt]
)
VALUES (
    NEWID(),
    'admin',
    '$2a$10$YourHashedPasswordHere', -- Thay bằng password hash thật
    'admin@taskmaestro.com',
    'Administrator',
    'Admin',
    'admin',
    1,
    SYSUTCDATETIME()
);

-- Hoặc nếu backend dùng plain text (KHÔNG NÊN dùng trong production):
-- PasswordHash = 'admin123'

GO

-- Kiểm tra user đã tạo
SELECT UserId, Username, Email, DisplayName, Role, IsActive
FROM [dbo].[Users]
WHERE Username = 'admin';
