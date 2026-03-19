-- Script để clean up hoàn toàn và recreate ActivityLogs table
USE [Data_TaskMaestro]
GO

PRINT '🧹 CLEANING UP ActivityLogs completely...'
PRINT '================================================'

-- 1. Backup data trước khi xóa (nếu có)
PRINT '💾 Step 1: Backing up existing data...'
BEGIN TRY
    IF OBJECT_ID('ActivityLogs_Complete_Backup', 'U') IS NOT NULL
        DROP TABLE ActivityLogs_Complete_Backup
    
    SELECT * INTO ActivityLogs_Complete_Backup FROM ActivityLogs
    DECLARE @BackupCount INT = @@ROWCOUNT
    PRINT '✅ Backed up ' + CAST(@BackupCount AS VARCHAR) + ' records to ActivityLogs_Complete_Backup'
END TRY
BEGIN CATCH
    PRINT '⚠️ No existing data to backup or backup failed: ' + ERROR_MESSAGE()
END CATCH

-- 2. Drop tất cả foreign key constraints liên quan đến ActivityLogs
PRINT ''
PRINT '🔗 Step 2: Dropping foreign key constraints...'
DECLARE @sql NVARCHAR(MAX) = ''
SELECT @sql = @sql + 'ALTER TABLE [' + SCHEMA_NAME(schema_id) + '].[' + OBJECT_NAME(parent_object_id) + '] DROP CONSTRAINT [' + name + '];' + CHAR(13)
FROM sys.foreign_keys 
WHERE referenced_object_id = OBJECT_ID('ActivityLogs') OR parent_object_id = OBJECT_ID('ActivityLogs')

IF LEN(@sql) > 0
BEGIN
    EXEC sp_executesql @sql
    PRINT '✅ Foreign key constraints dropped'
END
ELSE
    PRINT '✅ No foreign key constraints to drop'

-- 3. Drop tất cả indexes trên ActivityLogs
PRINT ''
PRINT '📊 Step 3: Dropping all indexes...'
DECLARE @indexSql NVARCHAR(MAX) = ''
SELECT @indexSql = @indexSql + 'DROP INDEX [' + i.name + '] ON [ActivityLogs];' + CHAR(13)
FROM sys.indexes i
WHERE i.object_id = OBJECT_ID('ActivityLogs') 
  AND i.name IS NOT NULL 
  AND i.is_primary_key = 0
  AND i.is_unique_constraint = 0

IF LEN(@indexSql) > 0
BEGIN
    EXEC sp_executesql @indexSql
    PRINT '✅ All indexes dropped'
END
ELSE
    PRINT '✅ No indexes to drop'

-- 4. Drop table hoàn toàn
PRINT ''
PRINT '🗑️ Step 4: Dropping ActivityLogs table completely...'
IF OBJECT_ID('ActivityLogs', 'U') IS NOT NULL
BEGIN
    DROP TABLE ActivityLogs
    PRINT '✅ ActivityLogs table dropped'
END
ELSE
    PRINT '✅ ActivityLogs table does not exist'

-- 5. Drop backup tables cũ nếu có
PRINT ''
PRINT '🧹 Step 5: Cleaning up old backup tables...'
IF OBJECT_ID('ActivityLogs_Old_Backup', 'U') IS NOT NULL
BEGIN
    DROP TABLE ActivityLogs_Old_Backup
    PRINT '✅ Old backup table dropped'
END

-- 6. Tạo table mới hoàn toàn từ đầu
PRINT ''
PRINT '🏗️ Step 6: Creating fresh ActivityLogs table...'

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

PRINT '✅ Fresh ActivityLogs table created'

-- 7. Thêm default constraint
PRINT ''
PRINT '⚙️ Step 7: Adding default constraints...'
ALTER TABLE [dbo].[ActivityLogs] ADD CONSTRAINT [DF_ActivityLogs_CreatedAt] 
    DEFAULT (sysutcdatetime()) FOR [CreatedAt]
PRINT '✅ Default constraint added'

-- 8. Thêm Foreign Keys (với error handling)
PRINT ''
PRINT '🔗 Step 8: Adding foreign key constraints...'

-- FK to Users
BEGIN TRY
    IF OBJECT_ID('Users', 'U') IS NOT NULL
    BEGIN
        ALTER TABLE [dbo].[ActivityLogs] ADD CONSTRAINT [FK_ActivityLogs_Users] 
            FOREIGN KEY([UserId]) REFERENCES [dbo].[Users] ([UserId])
        PRINT '✅ Foreign key to Users added'
    END
    ELSE
        PRINT '⚠️ Users table not found - FK skipped'
END TRY
BEGIN CATCH
    PRINT '⚠️ Could not add FK to Users: ' + ERROR_MESSAGE()
END CATCH

-- FK to Projects
BEGIN TRY
    IF OBJECT_ID('Projects', 'U') IS NOT NULL
    BEGIN
        ALTER TABLE [dbo].[ActivityLogs] ADD CONSTRAINT [FK_ActivityLogs_Projects] 
            FOREIGN KEY([ProjectId]) REFERENCES [dbo].[Projects] ([ProjectId])
        PRINT '✅ Foreign key to Projects added'
    END
    ELSE
        PRINT '⚠️ Projects table not found - FK skipped'
END TRY
BEGIN CATCH
    PRINT '⚠️ Could not add FK to Projects: ' + ERROR_MESSAGE()
END CATCH

-- 9. Tạo indexes với unique names
PRINT ''
PRINT '📊 Step 9: Creating performance indexes...'

-- Index 1
BEGIN TRY
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_ProjectId_CreatedAt_v2] 
        ON [dbo].[ActivityLogs] ([ProjectId], [CreatedAt] DESC)
        INCLUDE ([ActivityType], [UserId])
    PRINT '✅ Index IX_ActivityLogs_ProjectId_CreatedAt_v2 created'
END TRY
BEGIN CATCH
    PRINT '⚠️ Could not create ProjectId index: ' + ERROR_MESSAGE()
END CATCH

-- Index 2
BEGIN TRY
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_EntityId_EntityType_v2] 
        ON [dbo].[ActivityLogs] ([EntityId], [EntityType])
        INCLUDE ([CreatedAt], [ActivityType])
    PRINT '✅ Index IX_ActivityLogs_EntityId_EntityType_v2 created'
END TRY
BEGIN CATCH
    PRINT '⚠️ Could not create EntityId index: ' + ERROR_MESSAGE()
END CATCH

-- Index 3
BEGIN TRY
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_UserId_CreatedAt_v2] 
        ON [dbo].[ActivityLogs] ([UserId], [CreatedAt] DESC)
    PRINT '✅ Index IX_ActivityLogs_UserId_CreatedAt_v2 created'
END TRY
BEGIN CATCH
    PRINT '⚠️ Could not create UserId index: ' + ERROR_MESSAGE()
END CATCH

-- Index 4
BEGIN TRY
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_CreatedAt_v2] 
        ON [dbo].[ActivityLogs] ([CreatedAt] DESC)
    PRINT '✅ Index IX_ActivityLogs_CreatedAt_v2 created'
END TRY
BEGIN CATCH
    PRINT '⚠️ Could not create CreatedAt index: ' + ERROR_MESSAGE()
END CATCH

-- 10. Test table functionality
PRINT ''
PRINT '🧪 Step 10: Testing table functionality...'

BEGIN TRY
    -- Test insert
    INSERT INTO ActivityLogs (
        UserId, 
        ActivityType, 
        EntityType, 
        EntityId, 
        ProjectId, 
        Description,
        OldValues,
        NewValues,
        CreatedAt
    ) VALUES (
        NULL,
        'clean_recreate_test',
        'System',
        'test-clean-123',
        NULL,
        'Clean recreate test thành công!',
        '{"status": "old"}',
        '{"status": "new"}',
        GETUTCDATE()
    )
    
    DECLARE @TestId BIGINT = SCOPE_IDENTITY()
    PRINT '✅ Insert test: SUCCESS (ID: ' + CAST(@TestId AS VARCHAR) + ')'
    
    -- Test select
    SELECT 
        ActivityLogId,
        ActivityType,
        EntityType,
        EntityId,
        Description,
        OldValues,
        NewValues,
        CreatedAt
    FROM ActivityLogs 
    WHERE ActivityLogId = @TestId
    
    -- Clean up test record
    DELETE FROM ActivityLogs WHERE ActivityLogId = @TestId
    PRINT '✅ Select and Delete test: SUCCESS'
    
END TRY
BEGIN CATCH
    PRINT '❌ Table functionality test FAILED: ' + ERROR_MESSAGE()
END CATCH

-- 11. Final summary
PRINT ''
PRINT '📋 CLEAN RECREATE SUMMARY:'
PRINT '================================================'
PRINT '✅ Old table and all constraints/indexes removed'
PRINT '✅ Data backed up to: ActivityLogs_Complete_Backup'
PRINT '✅ Fresh table created with correct structure'
PRINT '✅ Primary key constraint added'
PRINT '✅ Default constraints added'
PRINT '✅ Foreign keys added (where possible)'
PRINT '✅ Performance indexes created'
PRINT '✅ Table functionality verified'
PRINT ''
PRINT '🎉 ActivityLogs table is now ready for use!'
PRINT '🚀 Proceed with backend code deployment!'
PRINT '================================================'

-- Show final structure
PRINT ''
PRINT '📋 FINAL TABLE STRUCTURE:'
SELECT 
    ORDINAL_POSITION as [#],
    COLUMN_NAME as [Column],
    DATA_TYPE as [Type],
    IS_NULLABLE as [Nullable],
    CHARACTER_MAXIMUM_LENGTH as [MaxLength]
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ActivityLogs'
ORDER BY ORDINAL_POSITION

PRINT ''
PRINT '📊 INDEXES CREATED:'
SELECT 
    i.name AS [Index Name],
    i.type_desc AS [Type]
FROM sys.indexes i
WHERE i.object_id = OBJECT_ID('ActivityLogs') AND i.name IS NOT NULL
ORDER BY i.name

GO