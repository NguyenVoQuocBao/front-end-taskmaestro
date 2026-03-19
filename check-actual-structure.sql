-- Kiểm tra structure thực tế của bảng ActivityLogs hiện tại
USE [Data_TaskMaestro]
GO

PRINT '🔍 ACTUAL STRUCTURE của bảng ActivityLogs hiện tại:'
PRINT '================================================'

-- 1. Xem tất cả columns hiện tại
SELECT 
    ORDINAL_POSITION as [#],
    COLUMN_NAME as [Column Name],
    DATA_TYPE as [Data Type],
    IS_NULLABLE as [Nullable],
    CHARACTER_MAXIMUM_LENGTH as [Max Length],
    COLUMN_DEFAULT as [Default Value]
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'ActivityLogs'
ORDER BY ORDINAL_POSITION

PRINT ''
PRINT '📊 Sample data từ bảng hiện tại (nếu có):'

-- 2. Xem sample data để hiểu structure
BEGIN TRY
    -- Lấy top 3 records để xem data
    DECLARE @sql NVARCHAR(MAX)
    SET @sql = 'SELECT TOP 3 * FROM ActivityLogs'
    EXEC sp_executesql @sql
END TRY
BEGIN CATCH
    PRINT 'Không có data hoặc lỗi khi query: ' + ERROR_MESSAGE()
END CATCH

PRINT ''
PRINT '🔢 Tổng số records:'
SELECT COUNT(*) as [Total Records] FROM ActivityLogs

PRINT ''
PRINT '================================================'