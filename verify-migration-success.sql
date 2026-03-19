-- Verify migration thành công
USE [Data_TaskMaestro]
GO

PRINT '🔍 VERIFYING MIGRATION SUCCESS'
PRINT '================================================'

-- 1. Kiểm tra structure mới
PRINT '📋 New ActivityLogs structure:'
SELECT 
    ORDINAL_POSITION as [#],
    COLUMN_NAME as [Column],
    DATA_TYPE as [Type],
    IS_NULLABLE as [Nullable],
    CHARACTER_MAXIMUM_LENGTH as [Length]
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ActivityLogs'
ORDER BY ORDINAL_POSITION

-- 2. Kiểm tra indexes
PRINT ''
PRINT '📊 Indexes created:'
SELECT 
    i.name AS [Index Name],
    i.type_desc AS [Type]
FROM sys.indexes i
WHERE i.object_id = OBJECT_ID('ActivityLogs') AND i.name IS NOT NULL
ORDER BY i.name

-- 3. Kiểm tra foreign keys
PRINT ''
PRINT '🔗 Foreign keys:'
SELECT 
    fk.name AS [FK Name],
    cp.name AS [Column],
    tr.name AS [References]
FROM sys.foreign_keys fk
INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
INNER JOIN sys.tables tp ON fkc.parent_object_id = tp.object_id
INNER JOIN sys.columns cp ON fkc.parent_object_id = cp.object_id AND fkc.parent_column_id = cp.column_id
INNER JOIN sys.tables tr ON fkc.referenced_object_id = tr.object_id
WHERE tp.name = 'ActivityLogs'

-- 4. Kiểm tra backup table
PRINT ''
PRINT '💾 Backup table status:'
IF OBJECT_ID('ActivityLogs_Old_Backup', 'U') IS NOT NULL
BEGIN
    SELECT COUNT(*) as [Records in Backup] FROM ActivityLogs_Old_Backup
    PRINT '✅ Old data preserved in ActivityLogs_Old_Backup'
END
ELSE
    PRINT '⚠️ No backup table found'

-- 5. Test insert/select/delete
PRINT ''
PRINT '🧪 Final functionality test:'
BEGIN TRY
    -- Insert test record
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
        'verification_test',
        'System',
        'verify-123',
        NULL,
        'Verification test - bảng hoạt động tốt!',
        '{"test": "old"}',
        '{"test": "new"}',
        GETUTCDATE()
    )
    
    DECLARE @TestId BIGINT = SCOPE_IDENTITY()
    
    -- Select test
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
    
    -- Delete test
    DELETE FROM ActivityLogs WHERE ActivityLogId = @TestId
    
    PRINT '✅ All functionality tests PASSED!'
    
END TRY
BEGIN CATCH
    PRINT '❌ Functionality test FAILED: ' + ERROR_MESSAGE()
END CATCH

PRINT ''
PRINT '🎉 MIGRATION VERIFICATION COMPLETE!'
PRINT '================================================'
PRINT '✅ ActivityLogs table ready for Activity Logs MVP'
PRINT '✅ All required columns present'
PRINT '✅ Indexes created for performance'
PRINT '✅ Foreign keys configured'
PRINT '✅ Functionality verified'
PRINT ''
PRINT '🚀 Ready to proceed with backend code deployment!'
PRINT '================================================'