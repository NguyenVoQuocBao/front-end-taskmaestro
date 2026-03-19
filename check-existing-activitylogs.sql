-- Kiểm tra bảng ActivityLogs hiện tại
USE [Data_TaskMaestro]
GO

-- 1. Kiểm tra structure của bảng hiện tại
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE,
    CHARACTER_MAXIMUM_LENGTH,
    COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ActivityLogs'
ORDER BY ORDINAL_POSITION
GO

-- 2. Kiểm tra indexes hiện tại
SELECT 
    i.name AS IndexName,
    i.type_desc AS IndexType,
    c.name AS ColumnName,
    ic.is_included_column,
    ic.key_ordinal
FROM sys.indexes i
INNER JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
INNER JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
WHERE i.object_id = OBJECT_ID('ActivityLogs')
ORDER BY i.name, ic.key_ordinal
GO

-- 3. Kiểm tra foreign keys
SELECT 
    fk.name AS ForeignKeyName,
    tp.name AS ParentTable,
    cp.name AS ParentColumn,
    tr.name AS ReferencedTable,
    cr.name AS ReferencedColumn
FROM sys.foreign_keys fk
INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
INNER JOIN sys.tables tp ON fkc.parent_object_id = tp.object_id
INNER JOIN sys.columns cp ON fkc.parent_object_id = cp.object_id AND fkc.parent_column_id = cp.column_id
INNER JOIN sys.tables tr ON fkc.referenced_object_id = tr.object_id
INNER JOIN sys.columns cr ON fkc.referenced_object_id = cr.object_id AND fkc.referenced_column_id = cr.column_id
WHERE tp.name = 'ActivityLogs'
GO

-- 4. Kiểm tra dữ liệu hiện tại (nếu có)
SELECT COUNT(*) as TotalRecords FROM ActivityLogs
GO

-- 5. Xem sample data (top 5 records)
SELECT TOP 5 
    ActivityLogId,
    UserId,
    ActivityType,
    EntityType,
    EntityId,
    ProjectId,
    Description,
    CreatedAt
FROM ActivityLogs
ORDER BY CreatedAt DESC
GO

PRINT '✅ Kiểm tra bảng ActivityLogs hoàn tất!'