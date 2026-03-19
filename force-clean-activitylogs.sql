-- Script siêu đơn giản để force clean ActivityLogs
USE [Data_TaskMaestro]
GO

PRINT '🔥 FORCE CLEANING ActivityLogs - Xóa tất cả mọi thứ!'
PRINT '================================================'

-- 1. Disable all constraints để có thể drop
EXEC sp_msforeachtable "ALTER TABLE ? NOCHECK CONSTRAINT all"

-- 2. Drop tất cả foreign keys có liên quan đến ActivityLogs
DECLARE @sql NVARCHAR(MAX) = ''

-- Drop FK constraints
SELECT @sql = @sql + 'ALTER TABLE [' + SCHEMA_NAME(fk.schema_id) + '].[' + OBJECT_NAME(fk.parent_object_id) + '] DROP CONSTRAINT [' + fk.name + '];' + CHAR(13)
FROM sys.foreign_keys fk
WHERE fk.referenced_object_id = OBJECT_ID('ActivityLogs') OR fk.parent_object_id = OBJECT_ID('ActivityLogs')

IF LEN(@sql) > 0
BEGIN
    PRINT '🔗 Dropping foreign keys...'
    EXEC sp_executesql @sql
    PRINT '✅ Foreign keys dropped'
END

-- 3. Drop tất cả indexes
SET @sql = ''
SELECT @sql = @sql + 'DROP INDEX [' + i.name + '] ON [dbo].[ActivityLogs];' + CHAR(13)
FROM sys.indexes i
WHERE i.object_id = OBJECT_ID('ActivityLogs') 
  AND i.name IS NOT NULL 
  AND i.is_primary_key = 0

IF LEN(@sql) > 0
BEGIN
    PRINT '📊 Dropping indexes...'
    BEGIN TRY
        EXEC sp_executesql @sql
        PRINT '✅ Indexes dropped'
    END TRY
    BEGIN CATCH
        PRINT '⚠️ Some indexes could not be dropped: ' + ERROR_MESSAGE()
    END CATCH
END

-- 4. Drop table với IF EXISTS
PRINT '🗑️ Dropping ActivityLogs table...'
DROP TABLE IF EXISTS [dbo].[ActivityLogs]
PRINT '✅ ActivityLogs table dropped'

-- 5. Drop tất cả backup tables
DROP TABLE IF EXISTS [dbo].[ActivityLogs_Old_Backup]
DROP TABLE IF EXISTS [dbo].[ActivityLogs_Complete_Backup]
DROP TABLE IF EXISTS [dbo].[ActivityLogs_Backup]
PRINT '✅ All backup tables dropped'

-- 6. Re-enable constraints
EXEC sp_msforeachtable "ALTER TABLE ? WITH CHECK CHECK CONSTRAINT all"

PRINT ''
PRINT '🎉 FORCE CLEAN COMPLETED!'
PRINT '✅ All ActivityLogs related objects removed'
PRINT '🚀 Ready for fresh creation!'
PRINT '================================================'

GO