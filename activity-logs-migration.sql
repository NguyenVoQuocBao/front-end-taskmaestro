-- Activity Logs Migration Script
-- Tạo bảng ActivityLogs cho tính năng Activity Logs MVP

USE [Data_TaskMaestro]
GO

-- Tạo bảng ActivityLogs
CREATE TABLE [dbo].[ActivityLogs](
    [ActivityLogId] [bigint] IDENTITY(1,1) NOT NULL,
    [UserId] [uniqueidentifier] NULL,
    [ActivityType] [varchar](50) NOT NULL,
    [EntityType] [varchar](50) NOT NULL,
    [EntityId] [nvarchar](50) NOT NULL,
    [ProjectId] [uniqueidentifier] NULL,
    [Description] [nvarchar](500) NOT NULL,
    [OldValues] [nvarchar](max) NULL,
    [NewValues] [nvarchar](max) NULL,
    [CreatedAt] [datetime2](3) NOT NULL,
    
    CONSTRAINT [PK_ActivityLogs] PRIMARY KEY CLUSTERED ([ActivityLogId] ASC),
    CONSTRAINT [FK_ActivityLogs_Users] FOREIGN KEY([UserId]) 
        REFERENCES [dbo].[Users] ([UserId]),
    CONSTRAINT [FK_ActivityLogs_Projects] FOREIGN KEY([ProjectId]) 
        REFERENCES [dbo].[Projects] ([ProjectId])
)
GO

-- Thêm default constraint cho CreatedAt
ALTER TABLE [dbo].[ActivityLogs] ADD CONSTRAINT [DF_ActivityLogs_CreatedAt] 
    DEFAULT (sysutcdatetime()) FOR [CreatedAt]
GO

-- Tạo essential indexes cho performance
CREATE NONCLUSTERED INDEX [IX_ActivityLogs_ProjectId_CreatedAt] 
    ON [dbo].[ActivityLogs] ([ProjectId], [CreatedAt] DESC)
    INCLUDE ([ActivityType], [UserId])
GO

CREATE NONCLUSTERED INDEX [IX_ActivityLogs_EntityId_EntityType] 
    ON [dbo].[ActivityLogs] ([EntityId], [EntityType])
    INCLUDE ([CreatedAt], [ActivityType])
GO

-- Index cho queries theo user
CREATE NONCLUSTERED INDEX [IX_ActivityLogs_UserId_CreatedAt] 
    ON [dbo].[ActivityLogs] ([UserId], [CreatedAt] DESC)
GO

-- Index tổng quát cho ordering
CREATE NONCLUSTERED INDEX [IX_ActivityLogs_CreatedAt] 
    ON [dbo].[ActivityLogs] ([CreatedAt] DESC)
GO

PRINT 'ActivityLogs table và indexes đã được tạo thành công!'
GO

-- Rollback script (comment out khi chạy)
/*
-- Rollback: Xóa bảng ActivityLogs
DROP TABLE IF EXISTS [dbo].[ActivityLogs]
GO
PRINT 'ActivityLogs table đã được xóa!'
*/