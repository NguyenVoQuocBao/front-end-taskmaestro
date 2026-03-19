-- =============================================
-- Task Comments System - Database Schema
-- =============================================

-- 1. Tạo bảng TaskComments
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'TaskComments')
BEGIN
    CREATE TABLE TaskComments (
        CommentId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        TaskId UNIQUEIDENTIFIER NOT NULL,
        UserId UNIQUEIDENTIFIER NOT NULL,
        Content NVARCHAR(MAX) NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        UpdatedAt DATETIME2 NULL,
        CONSTRAINT FK_TaskComments_Tasks FOREIGN KEY (TaskId) REFERENCES Tasks(TaskId) ON DELETE CASCADE,
        CONSTRAINT FK_TaskComments_Users FOREIGN KEY (UserId) REFERENCES Users(UserId)
    );
    
    CREATE INDEX IX_TaskComments_TaskId ON TaskComments(TaskId);
    CREATE INDEX IX_TaskComments_UserId ON TaskComments(UserId);
    
    PRINT 'Table TaskComments created successfully';
END
ELSE
BEGIN
    PRINT 'Table TaskComments already exists';
END
GO

-- 2. Tạo bảng TaskCommentLikes
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'TaskCommentLikes')
BEGIN
    CREATE TABLE TaskCommentLikes (
        LikeId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        CommentId UNIQUEIDENTIFIER NOT NULL,
        UserId UNIQUEIDENTIFIER NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT FK_TaskCommentLikes_Comments FOREIGN KEY (CommentId) REFERENCES TaskComments(CommentId) ON DELETE CASCADE,
        CONSTRAINT FK_TaskCommentLikes_Users FOREIGN KEY (UserId) REFERENCES Users(UserId),
        CONSTRAINT UQ_TaskCommentLikes_User UNIQUE (CommentId, UserId)
    );
    
    CREATE INDEX IX_TaskCommentLikes_CommentId ON TaskCommentLikes(CommentId);
    CREATE INDEX IX_TaskCommentLikes_UserId ON TaskCommentLikes(UserId);
    
    PRINT 'Table TaskCommentLikes created successfully';
END
ELSE
BEGIN
    PRINT 'Table TaskCommentLikes already exists';
END
GO

-- 3. Thêm workflow columns vào Tasks table
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Tasks') AND name = 'AcceptedAt')
BEGIN
    ALTER TABLE Tasks ADD AcceptedAt DATETIME2 NULL;
    PRINT 'Column AcceptedAt added to Tasks';
END
ELSE
BEGIN
    PRINT 'Column AcceptedAt already exists in Tasks';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Tasks') AND name = 'ConfirmedAt')
BEGIN
    ALTER TABLE Tasks ADD ConfirmedAt DATETIME2 NULL;
    PRINT 'Column ConfirmedAt added to Tasks';
END
ELSE
BEGIN
    PRINT 'Column ConfirmedAt already exists in Tasks';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Tasks') AND name = 'ConfirmedBy')
BEGIN
    ALTER TABLE Tasks ADD ConfirmedBy UNIQUEIDENTIFIER NULL;
    ALTER TABLE Tasks ADD CONSTRAINT FK_Tasks_ConfirmedBy FOREIGN KEY (ConfirmedBy) REFERENCES Users(UserId);
    PRINT 'Column ConfirmedBy added to Tasks';
END
ELSE
BEGIN
    PRINT 'Column ConfirmedBy already exists in Tasks';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Tasks') AND name = 'IsLocked')
BEGIN
    ALTER TABLE Tasks ADD IsLocked BIT NOT NULL DEFAULT 0;
    PRINT 'Column IsLocked added to Tasks';
END
ELSE
BEGIN
    PRINT 'Column IsLocked already exists in Tasks';
END
GO

-- 4. Insert sample comments (optional - for testing)
-- Uncomment để test
/*
DECLARE @TaskId UNIQUEIDENTIFIER = (SELECT TOP 1 TaskId FROM Tasks);
DECLARE @UserId UNIQUEIDENTIFIER = (SELECT TOP 1 UserId FROM Users WHERE Email = 'admin@taskmaestro.com');

IF @TaskId IS NOT NULL AND @UserId IS NOT NULL
BEGIN
    INSERT INTO TaskComments (TaskId, UserId, Content)
    VALUES 
        (@TaskId, @UserId, 'Đây là comment test đầu tiên'),
        (@TaskId, @UserId, 'Comment thứ hai để test like functionality');
    
    PRINT 'Sample comments inserted';
END
*/

PRINT '✅ Task Comments System schema created successfully!';
GO
