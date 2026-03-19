// ApplicationDbContext.cs - Cập nhật để thêm ActivityLogs
// Thêm các dòng code này vào ApplicationDbContext hiện tại

using Microsoft.EntityFrameworkCore;
using TaskMaestro.Models;

namespace TaskMaestro.Data
{
    public partial class ApplicationDbContext : DbContext
    {
        // Thêm DbSet cho ActivityLogs
        public DbSet<ActivityLog> ActivityLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // ... existing configurations ...
            
            // ActivityLog configuration
            modelBuilder.Entity<ActivityLog>(entity =>
            {
                entity.HasKey(e => e.ActivityLogId);
                
                entity.Property(e => e.ActivityType)
                    .IsRequired()
                    .HasMaxLength(50);
                    
                entity.Property(e => e.EntityType)
                    .IsRequired()
                    .HasMaxLength(50);
                    
                entity.Property(e => e.EntityId)
                    .IsRequired()
                    .HasMaxLength(50);
                    
                entity.Property(e => e.Description)
                    .IsRequired()
                    .HasMaxLength(500);
                    
                entity.Property(e => e.CreatedAt)
                    .HasDefaultValueSql("sysutcdatetime()");
                    
                // Foreign key relationships
                entity.HasOne(e => e.User)
                    .WithMany()
                    .HasForeignKey(e => e.UserId)
                    .OnDelete(DeleteBehavior.SetNull);
                    
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            // ... rest of existing configurations ...
        }
    }
}