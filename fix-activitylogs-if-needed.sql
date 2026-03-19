-- Script để fix/update bảng ActivityLogs nếu cần
USE [Data_TaskMaestro]
GO

-- Kiểm tra xem bảng có đúng structure không
DECLARE @NeedsUpdate BIT = 0

-- Kiểm tra các columns cần thiết
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'ActivityLogId')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'UserId')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'ActivityType')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'EntityType')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'EntityId')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'ProjectId')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'Description')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'OldValues')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'NewValues')
    SET @NeedsUpdate = 1

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ActivityLogs' AND COLUMN_NAME = 'CreatedAt')
    SET @NeedsUpdate = 1

IF @NeedsUpdate = 1
BEGIN
    PRINT '❌ Bảng ActivityLogs thiếu columns hoặc có structure không đúng!'
    PRINT '🔧 Cần chạy script update...'
    
    -- Backup data nếu có
    IF EXISTS (SELECT 1 FROM ActivityLogs)
    BEGIN
        PRINT '💾 Backing up existing data...'
        SELECT * INTO ActivityLogs_Backup FROM ActivityLogs
        PRINT '✅ Data backed up to ActivityLogs_Backup table'
    END
    
    -- Drop và recreate table
    PRINT '🗑️ Dropping existing table...'
    DROP TABLE ActivityLogs
    
    PRINT '🏗️ Creating new table with correct structure...'
    
    -- Tạo lại bảng với đúng structure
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
    
    -- Thêm default constraint
    ALTER TABLE [dbo].[ActivityLogs] ADD CONSTRAINT [DF_ActivityLogs_CreatedAt] 
        DEFAULT (sysutcdatetime()) FOR [CreatedAt]
    
    PRINT '✅ Table recreated successfully!'
END
ELSE
BEGIN
    PRINT '✅ Bảng ActivityLogs đã có đúng structure!'
END

-- Kiểm tra và tạo indexes nếu chưa có
PRINT '🔍 Checking indexes...'

-- Index 1: ProjectId + CreatedAt
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_ActivityLogs_ProjectId_CreatedAt' AND object_id = OBJECT_ID('ActivityLogs'))
BEGIN
    PRINT '🏗️ Creating index: IX_ActivityLogs_ProjectId_CreatedAt'
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_ProjectId_CreatedAt] 
        ON [dbo].[ActivityLogs] ([ProjectId], [CreatedAt] DESC)
        INCLUDE ([ActivityType], [UserId])
END
ELSE
    PRINT '✅ Index IX_ActivityLogs_ProjectId_CreatedAt already exists'

-- Index 2: EntityId + EntityType
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_ActivityLogs_EntityId_EntityType' AND object_id = OBJECT_ID('ActivityLogs'))
BEGIN
    PRINT '🏗️ Creating index: IX_ActivityLogs_EntityId_EntityType'
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_EntityId_EntityType] 
        ON [dbo].[ActivityLogs] ([EntityId], [EntityType])
        INCLUDE ([CreatedAt], [ActivityType])
END
ELSE
    PRINT '✅ Index IX_ActivityLogs_EntityId_EntityType already exists'

-- Index 3: UserId + CreatedAt
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_ActivityLogs_UserId_CreatedAt' AND object_id = OBJECT_ID('ActivityLogs'))
BEGIN
    PRINT '🏗️ Creating index: IX_ActivityLogs_UserId_CreatedAt'
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_UserId_CreatedAt] 
        ON [dbo].[ActivityLogs] ([UserId], [CreatedAt] DESC)
END
ELSE
    PRINT '✅ Index IX_ActivityLogs_UserId_CreatedAt already exists'

-- Index 4: CreatedAt general
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_ActivityLogs_CreatedAt' AND object_id = OBJECT_ID('ActivityLogs'))
BEGIN
    PRINT '🏗️ Creating index: IX_ActivityLogs_CreatedAt'
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_CreatedAt] 
        ON [dbo].[ActivityLogs] ([CreatedAt] DESC)
END
ELSE
    PRINT '✅ Index IX_ActivityLogs_CreatedAt already exists'

PRINT '🎉 ActivityLogs table setup complete!'

-- Final verification
SELECT 
    'Table Structure' as CheckType,
    COUNT(*) as ColumnCount
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ActivityLogs'

UNION ALL

SELECT 
    'Indexes' as CheckType,
    COUNT(*) as IndexCount
FROM sys.indexes 
WHERE object_id = OBJECT_ID('ActivityLogs') AND name IS NOT NULL

UNION ALL

SELECT 
    'Records' as CheckType,
    COUNT(*) as RecordCount
FROM ActivityLogs

GO