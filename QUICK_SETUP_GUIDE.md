# 🚀 Activity Logs MVP - Quick Setup Guide

## 📁 Files Cần Copy

### 1. Copy Code từ `ACTIVITY_LOGS_ALL_CODE.cs`
- Section 1 → `Models/ActivityLog.cs`
- Section 2 → `DTOs/ActivityLogDto.cs` 
- Section 3 → `Services/IActivityCaptureService.cs`
- Section 4 → `Services/IActivityService.cs`

### 2. Copy Implementation từ các files riêng:
- `ActivityCaptureService_Complete.cs` → `Services/ActivityCaptureService.cs`
- `ActivityService_Complete.cs` → `Services/ActivityService.cs`
- `ActivityController_Complete.cs` → `Controllers/ActivityController.cs`

## ⚙️ Configuration

### ApplicationDbContext.cs - Thêm vào class:
```csharp
public DbSet<ActivityLog> ActivityLogs { get; set; }

// Thêm vào OnModelCreating method:
modelBuilder.Entity<ActivityLog>(entity =>
{
    entity.HasKey(e => e.ActivityLogId);
    entity.Property(e => e.ActivityType).IsRequired().HasMaxLength(50);
    entity.Property(e => e.EntityType).IsRequired().HasMaxLength(50);
    entity.Property(e => e.EntityId).IsRequired().HasMaxLength(50);
    entity.Property(e => e.Description).IsRequired().HasMaxLength(500);
    entity.Property(e => e.CreatedAt).HasDefaultValueSql("sysutcdatetime()");
    
    entity.HasOne(e => e.User).WithMany().HasForeignKey(e => e.UserId).OnDelete(DeleteBehavior.SetNull);
    entity.HasOne(e => e.Project).WithMany().HasForeignKey(e => e.ProjectId).OnDelete(DeleteBehavior.SetNull);
});
```

### Program.cs - Thêm services:
```csharp
builder.Services.AddScoped<IActivityCaptureService, ActivityCaptureService>();
builder.Services.AddScoped<IActivityService, ActivityService>();
```

## 🧪 Test

```bash
dotnet build
dotnet run

# Test API
curl -X GET "http://localhost:5000/api/activity?page=1&pageSize=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## ✅ Checklist
- [ ] Copy Models/ActivityLog.cs
- [ ] Copy DTOs/ActivityLogDto.cs
- [ ] Copy Services interfaces
- [ ] Copy Services implementations  
- [ ] Copy Controllers/ActivityController.cs
- [ ] Update ApplicationDbContext
- [ ] Update Program.cs
- [ ] Build & Run
- [ ] Test API

## 🎉 Done!
Activity Logs MVP ready! 🚀