// Thêm vào ApplicationDbContext.cs để support ActivityLogs

using Microsoft.EntityFrameworkCore;
using TaskMaestro.Models;

namespace TaskMaestro.Data
{
    public partial class ApplicationDbContext : DbContext
    {
        // Thêm DbSet cho ActivityLogs
        public DbSet<ActivityLog> ActivityLogs { get; set; }

        // Trong OnModelCreating method, thêm configuration cho ActivityLog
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

                // Indexes
                entity.HasIndex(e => new { e.ProjectId, e.CreatedAt })
                    .HasDatabaseName("IX_ActivityLogs_ProjectId_CreatedAt");

                entity.HasIndex(e => new { e.EntityId, e.EntityType })
                    .HasDatabaseName("IX_ActivityLogs_EntityId_EntityType");

                entity.HasIndex(e => new { e.UserId, e.CreatedAt })
                    .HasDatabaseName("IX_ActivityLogs_UserId_CreatedAt");

                entity.HasIndex(e => e.CreatedAt)
                    .HasDatabaseName("IX_ActivityLogs_CreatedAt");
            });

            base.OnModelCreating(modelBuilder);
        }
    }
}