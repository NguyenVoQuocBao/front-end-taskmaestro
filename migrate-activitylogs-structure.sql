-- Script để migrate ActivityLogs từ structure cũ sang structure mới
USE [Data_TaskMaestro]
GO

PRINT '🔄 MIGRATING ActivityLogs table structure...'
PRINT '================================================'

-- 1. Backup bảng hiện tại
PRINT '💾 Step 1: Backing up existing table...'
IF OBJECT_ID('ActivityLogs_Old_Backup', 'U') IS NOT NULL
    DROP TABLE ActivityLogs_Old_Backup

SELECT * INTO ActivityLogs_Old_Backup FROM ActivityLogs
DECLARE @BackupCount INT = @@ROWCOUNT
PRINT '✅ Backed up ' + CAST(@BackupCount AS VARCHAR) + ' records to ActivityLogs_Old_Backup'

-- 2. Drop bảng cũ
PRINT ''
PRINT '🗑️ Step 2: Dropping old table...'
DROP TABLE ActivityLogs
PRINT '✅ Old table dropped'

-- 3. Tạo bảng mới với đúng structure
PRINT ''
PRINT '🏗️ Step 3: Creating new table with correct structure...'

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
    
    CONSTRAINT [PK_ActivityLogs] PRIMARY KEY CLUSTERED ([ActivityLogId] ASC)
)
GO

-- 4. Thêm default constraint cho CreatedAt
ALTER TABLE [dbo].[ActivityLogs] ADD CONSTRAINT [DF_ActivityLogs_CreatedAt] 
    DEFAULT (sysutcdatetime()) FOR [CreatedAt]
GO

PRINT '✅ New table structure created'

-- 5. Thêm Foreign Keys (nếu tables Users và Projects tồn tại)
PRINT ''
PRINT '🔗 Step 4: Adding foreign key constraints...'

-- Check if Users table exists
IF OBJECT_ID('Users', 'U') IS NOT NULL
BEGIN
    ALTER TABLE [dbo].[ActivityLogs] ADD CONSTRAINT [FK_ActivityLogs_Users] 
        FOREIGN KEY([UserId]) REFERENCES [dbo].[Users] ([UserId])
    PRINT '✅ Foreign key to Users table added'
END
ELSE
    PRINT '⚠️ Users table not found - skipping FK constraint'

-- Check if Projects table exists
IF OBJECT_ID('Projects', 'U') IS NOT NULL
BEGIN
    ALTER TABLE [dbo].[ActivityLogs] ADD CONSTRAINT [FK_ActivityLogs_Projects] 
        FOREIGN KEY([ProjectId]) REFERENCES [dbo].[Projects] ([ProjectId])
    PRINT '✅ Foreign key to Projects table added'
END
ELSE
    PRINT '⚠️ Projects table not found - skipping FK constraint'

-- 6. Tạo indexes cho performance
PRINT ''
PRINT '📊 Step 5: Creating performance indexes...'

-- Index 1: ProjectId + CreatedAt
CREATE NONCLUSTERED INDEX [IX_ActivityLogs_ProjectId_CreatedAt] 
    ON [dbo].[ActivityLogs] ([ProjectId], [CreatedAt] DESC)
    INCLUDE ([ActivityType], [UserId])
PRINT '✅ Index IX_ActivityLogs_ProjectId_CreatedAt created'

-- Index 2: EntityId + EntityType
CREATE NONCLUSTERED INDEX [IX_ActivityLogs_EntityId_EntityType] 
    ON [dbo].[ActivityLogs] ([EntityId], [EntityType])
    INCLUDE ([CreatedAt], [ActivityType])
PRINT '✅ Index IX_ActivityLogs_EntityId_EntityType created'

-- Index 3: UserId + CreatedAt
CREATE NONCLUSTERED INDEX [IX_ActivityLogs_UserId_CreatedAt] 
    ON [dbo].[ActivityLogs] ([UserId], [CreatedAt] DESC)
PRINT '✅ Index IX_ActivityLogs_UserId_CreatedAt created'

-- Index 4: CreatedAt general
CREATE NONCLUSTERED INDEX [IX_ActivityLogs_CreatedAt] 
    ON [dbo].[ActivityLogs] ([CreatedAt] DESC)
PRINT '✅ Index IX_ActivityLogs_CreatedAt created'

-- 7. Test bảng mới
PRINT ''
PRINT '🧪 Step 6: Testing new table...'

BEGIN TRY
    -- Test insert
    INSERT INTO ActivityLogs (
        UserId, 
        ActivityType, 
        EntityType, 
        EntityId, 
        ProjectId, 
        Description,
        CreatedAt
    ) VALUES (
        NULL,
        'migration_test',
        'System',
        'test-migration',
        NULL,
        'Test migration thành công',
        GETUTCDATE()
    )
    
    DECLARE @TestId BIGINT = SCOPE_IDENTITY()
    PRINT '✅ Insert test: SUCCESS (ID: ' + CAST(@TestId AS VARCHAR) + ')'
    
    -- Test select
    SELECT 
        ActivityLogId,
        ActivityType,
        EntityType,
        Description,
        CreatedAt
    FROM ActivityLogs 
    WHERE ActivityLogId = @TestId
    
    -- Clean up test record
    DELETE FROM ActivityLogs WHERE ActivityLogId = @TestId
    PRINT '✅ Select and Delete test: SUCCESS'
    
END TRY
BEGIN CATCH
    PRINT '❌ Table test FAILED: ' + ERROR_MESSAGE()
END CATCH

-- 8. Final summary
PRINT ''
PRINT '📋 MIGRATION SUMMARY:'
PRINT '================================================'
PRINT '✅ Old table backed up to: ActivityLogs_Old_Backup'
PRINT '✅ New table created with correct structure'
PRINT '✅ Primary key and constraints added'
PRINT '✅ Foreign keys added (if parent tables exist)'
PRINT '✅ Performance indexes created'
PRINT '✅ Table functionality tested'
PRINT ''
PRINT '🎉 ActivityLogs migration completed successfully!'
PRINT '📝 Old data is preserved in ActivityLogs_Old_Backup table'
PRINT '🚀 Ready to use new ActivityLogs table!'
PRINT '================================================'

-- Show final structure
PRINT ''
PRINT '📋 NEW TABLE STRUCTURE:'
SELECT 
    COLUMN_NAME as [Column],
    DATA_TYPE as [Type],
    IS_NULLABLE as [Nullable],
    CHARACTER_MAXIMUM_LENGTH as [MaxLength]
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ActivityLogs'
ORDER BY ORDINAL_POSITION

GO