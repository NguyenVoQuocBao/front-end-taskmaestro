-- Final verification sau khi fix
USE [Data_TaskMaestro]
GO

PRINT '🔍 FINAL VERIFICATION - ActivityLogs Table'
PRINT '================================================'

-- 1. Table structure
PRINT '📋 Table Structure:'
SELECT 
    COLUMN_NAME as [Column],
    DATA_TYPE as [Type],
    IS_NULLABLE as [Nullable],
    CHARACTER_MAXIMUM_LENGTH as [MaxLength],
    COLUMN_DEFAULT as [Default]
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ActivityLogs'
ORDER BY ORDINAL_POSITION

-- 2. Indexes
PRINT ''
PRINT '📊 Indexes:'
SELECT 
    i.name AS [Index Name],
    i.type_desc AS [Type],
    STRING_AGG(c.name, ', ') AS [Columns]
FROM sys.indexes i
INNER JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
INNER JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
WHERE i.object_id = OBJECT_ID('ActivityLogs') AND i.name IS NOT NULL
GROUP BY i.name, i.type_desc
ORDER BY i.name

-- 3. Foreign Keys
PRINT ''
PRINT '🔗 Foreign Keys:'
SELECT 
    fk.name AS [FK Name],
    cp.name AS [Column],
    tr.name AS [References Table],
    cr.name AS [References Column]
FROM sys.foreign_keys fk
INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
INNER JOIN sys.tables tp ON fkc.parent_object_id = tp.object_id
INNER JOIN sys.columns cp ON fkc.parent_object_id = cp.object_id AND fkc.parent_column_id = cp.column_id
INNER JOIN sys.tables tr ON fkc.referenced_object_id = tr.object_id
INNER JOIN sys.columns cr ON fkc.referenced_object_id = cr.object_id AND fkc.referenced_column_id = cr.column_id
WHERE tp.name = 'ActivityLogs'

-- 4. Record count
PRINT ''
PRINT '📊 Data:'
SELECT COUNT(*) as [Total Records] FROM ActivityLogs

-- 5. Test insert (để verify table hoạt động)
PRINT ''
PRINT '🧪 Testing table functionality...'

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
        'test_activity',
        'Test',
        'test-123',
        NULL,
        'Test activity log entry',
        GETUTCDATE()
    )
    
    DECLARE @TestId BIGINT = SCOPE_IDENTITY()
    PRINT '✅ Insert test: SUCCESS (ID: ' + CAST(@TestId AS VARCHAR) + ')'
    
    -- Test select
    SELECT TOP 1 
        ActivityLogId,
        ActivityType,
        Description,
        CreatedAt
    FROM ActivityLogs 
    WHERE ActivityLogId = @TestId
    
    -- Clean up test record
    DELETE FROM ActivityLogs WHERE ActivityLogId = @TestId
    PRINT '✅ Select test: SUCCESS'
    PRINT '✅ Delete test: SUCCESS'
    
END TRY
BEGIN CATCH
    PRINT '❌ Table test FAILED: ' + ERROR_MESSAGE()
END CATCH

PRINT ''
PRINT '🎉 ActivityLogs table is ready for use!'
PRINT '================================================'