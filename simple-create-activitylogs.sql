-- Script siêu đơn giản để tạo ActivityLogs table
USE [Data_TaskMaestro]
GO

PRINT '🏗️ CREATING ActivityLogs table - Simple version'
PRINT '================================================'

-- 1. Tạo table cơ bản trước
PRINT '📋 Step 1: Creating basic table structure...'
CREATE TABLE [dbo].[ActivityLogs](
    [ActivityLogId] [bigint] IDENTITY(1,1) NOT NULL PRIMARY KEY,
    [UserId] [uniqueidentifier] NULL,
    [ActivityType] [varchar](50) NOT NULL,
    [EntityType] [varchar](50) NOT NULL,
    [EntityId] [nvarchar](50) NOT NULL,
    [ProjectId] [uniqueidentifier] NULL,
    [Description] [nvarchar](500) NOT NULL,
    [OldValues] [nvarchar](max) NULL,
    [NewValues] [nvarchar](max) NULL,
    [CreatedAt] [datetime2](3) NOT NULL DEFAULT (sysutcdatetime())
)
PRINT '✅ Basic table created'

-- 2. Test insert ngay
PRINT ''
PRINT '🧪 Step 2: Testing basic functionality...'
BEGIN TRY
    INSERT INTO ActivityLogs (
        ActivityType, 
        EntityType, 
        EntityId, 
        Description
    ) VALUES (
        'test_create',
        'System',
        'test-123',
        'Test tạo bảng thành công!'
    )
    
    DECLARE @TestId BIGINT = SCOPE_IDENTITY()
    PRINT '✅ Insert test SUCCESS (ID: ' + CAST(@TestId AS VARCHAR) + ')'
    
    -- Test select
    SELECT 
        ActivityLogId,
        ActivityType,
        EntityType,
        Description,
        CreatedAt
    FROM ActivityLogs 
    WHERE ActivityLogId = @TestId
    
    -- Clean up
    DELETE FROM ActivityLogs WHERE ActivityLogId = @TestId
    PRINT '✅ Select and Delete test SUCCESS'
    
END TRY
BEGIN CATCH
    PRINT '❌ Basic test FAILED: ' + ERROR_MESSAGE()
END CATCH

-- 3. Thêm indexes từng cái một
PRINT ''
PRINT '📊 Step 3: Adding indexes one by one...'

-- Index 1
BEGIN TRY
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_CreatedAt_Simple] 
        ON [dbo].[ActivityLogs] ([CreatedAt] DESC)
    PRINT '✅ CreatedAt index created'
END TRY
BEGIN CATCH
    PRINT '⚠️ CreatedAt index failed: ' + ERROR_MESSAGE()
END CATCH

-- Index 2
BEGIN TRY
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_ProjectId_Simple] 
        ON [dbo].[ActivityLogs] ([ProjectId])
    PRINT '✅ ProjectId index created'
END TRY
BEGIN CATCH
    PRINT '⚠️ ProjectId index failed: ' + ERROR_MESSAGE()
END CATCH

-- Index 3
BEGIN TRY
    CREATE NONCLUSTERED INDEX [IX_ActivityLogs_EntityId_Simple] 
        ON [dbo].[ActivityLogs] ([EntityId], [EntityType])
    PRINT '✅ EntityId index created'
END TRY
BEGIN CATCH
    PRINT '⚠️ EntityId index failed: ' + ERROR_MESSAGE()
END CATCH

-- 4. Thêm foreign keys (optional)
PRINT ''
PRINT '🔗 Step 4: Adding foreign keys (if possible)...'

-- FK to Users
IF OBJECT_ID('Users', 'U') IS NOT NULL
BEGIN
    BEGIN TRY
        ALTER TABLE [dbo].[ActivityLogs] 
        ADD CONSTRAINT [FK_ActivityLogs_Users_Simple] 
        FOREIGN KEY([UserId]) REFERENCES [dbo].[Users] ([UserId])
        PRINT '✅ FK to Users added'
    END TRY
    BEGIN CATCH
        PRINT '⚠️ FK to Users failed: ' + ERROR_MESSAGE()
    END CATCH
END
ELSE
    PRINT '⚠️ Users table not found - FK skipped'

-- FK to Projects
IF OBJECT_ID('Projects', 'U') IS NOT NULL
BEGIN
    BEGIN TRY
        ALTER TABLE [dbo].[ActivityLogs] 
        ADD CONSTRAINT [FK_ActivityLogs_Projects_Simple] 
        FOREIGN KEY([ProjectId]) REFERENCES [dbo].[Projects] ([ProjectId])
        PRINT '✅ FK to Projects added'
    END TRY
    BEGIN CATCH
        PRINT '⚠️ FK to Projects failed: ' + ERROR_MESSAGE()
    END CATCH
END
ELSE
    PRINT '⚠️ Projects table not found - FK skipped'

-- 5. Final test
PRINT ''
PRINT '🎯 Step 5: Final comprehensive test...'
BEGIN TRY
    -- Insert with all fields
    INSERT INTO ActivityLogs (
        UserId,
        ActivityType, 
        EntityType, 
        EntityId, 
        ProjectId,
        Description,
        OldValues,
        NewValues
    ) VALUES (
        NULL,
        'final_test',
        'System',
        'final-test-456',
        NULL,
        'Final test - ActivityLogs hoạt động hoàn hảo!',
        '{"old": "value"}',
        '{"new": "value"}'
    )
    
    DECLARE @FinalTestId BIGINT = SCOPE_IDENTITY()
    PRINT '✅ Final insert test SUCCESS (ID: ' + CAST(@FinalTestId AS VARCHAR) + ')'
    
    -- Query test
    SELECT 
        ActivityLogId,
        UserId,
        ActivityType,
        EntityType,
        EntityId,
        ProjectId,
        Description,
        OldValues,
        NewValues,
        CreatedAt
    FROM ActivityLogs 
    WHERE ActivityLogId = @FinalTestId
    
    -- Cleanup
    DELETE FROM ActivityLogs WHERE ActivityLogId = @FinalTestId
    PRINT '✅ Final test completed successfully'
    
END TRY
BEGIN CATCH
    PRINT '❌ Final test FAILED: ' + ERROR_MESSAGE()
END CATCH

-- 6. Show final structure
PRINT ''
PRINT '📋 FINAL STRUCTURE:'
SELECT 
    COLUMN_NAME as [Column],
    DATA_TYPE as [Type],
    IS_NULLABLE as [Nullable],
    CHARACTER_MAXIMUM_LENGTH as [MaxLength]
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ActivityLogs'
ORDER BY ORDINAL_POSITION

PRINT ''
PRINT '🎉 ActivityLogs table created successfully!'
PRINT '🚀 Ready for Activity Logs MVP!'
PRINT '================================================'

GO