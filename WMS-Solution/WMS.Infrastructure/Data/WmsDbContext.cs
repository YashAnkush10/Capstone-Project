using Microsoft.EntityFrameworkCore;
using WMS.Domain.Entities;

namespace WMS.Infrastructure.Data
{
    public class WmsDbContext : DbContext
    {
        public WmsDbContext(DbContextOptions<WmsDbContext> options)
            : base(options)
        {
        }

        public DbSet<Employee> Employees { get; set; }
        public DbSet<Department> Departments { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Attendance> Attendances { get; set; }
        public DbSet<Leave> Leaves { get; set; }
        public DbSet<Announcement> Announcements { get; set; }
        public DbSet<Project> Projects { get; set; }
        public DbSet<Client> Clients { get; set; }
        public DbSet<EmployeeProjectAllocation> EmployeeProjectAllocations { get; set; }
        public DbSet<UserLogin> UserLogins { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            //------------------------------------
            // EMPLOYEE
            //------------------------------------
            modelBuilder.Entity<Employee>(entity =>
            {
                entity.HasKey(e => e.EmployeeId);

                entity.Property(e => e.FirstName).IsRequired().HasMaxLength(50);
                entity.Property(e => e.LastName).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(80);
                entity.HasIndex(e => e.Email).IsUnique();

                entity.Property(e => e.PhoneNumber).IsRequired().HasMaxLength(15);
                entity.Property(e => e.Gender).IsRequired();

                entity.Property(e => e.Status).HasDefaultValue("Active");
                entity.Property(e => e.CreatedOn).HasDefaultValueSql("GETDATE()");

                entity.HasOne(e => e.Department)
                      .WithMany()
                      .HasForeignKey(e => e.DepartmentId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Role)
                      .WithMany()
                      .HasForeignKey(e => e.RoleId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            //------------------------------------
            // DEPARTMENT
            //------------------------------------
            modelBuilder.Entity<Department>(entity =>
            {
                entity.HasKey(d => d.DepartmentId);
                entity.Property(d => d.DepartmentName).IsRequired().HasMaxLength(100);
                entity.Property(d => d.CreatedOn).HasDefaultValueSql("GETDATE()");
            });

            //------------------------------------
            // ROLE
            //------------------------------------
            modelBuilder.Entity<Role>(entity =>
            {
                entity.HasKey(r => r.RoleId);
                entity.Property(r => r.RoleName).IsRequired().HasMaxLength(50);
            });

            //------------------------------------
            // ATTENDANCE
            //------------------------------------
            modelBuilder.Entity<Attendance>(entity =>
            {
                entity.HasKey(a => a.AttendanceId);

                entity.Property(a => a.CheckIn).IsRequired();
                entity.Property(a => a.AttendanceDate).IsRequired();

                entity.HasOne<Employee>()
                      .WithMany()
                      .HasForeignKey(a => a.EmpId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            //------------------------------------
            // LEAVE
            //------------------------------------
            modelBuilder.Entity<Leave>(entity =>
            {
                entity.HasKey(l => l.LeaveId);

                entity.Property(l => l.LeaveType).IsRequired().HasMaxLength(30);
                entity.Property(l => l.Status).HasDefaultValue("Pending");
                entity.Property(l => l.AppliedOn).HasDefaultValueSql("GETDATE()");

                entity.HasOne<Employee>()
                      .WithMany()
                      .HasForeignKey(l => l.EmpId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            //------------------------------------
            // ANNOUNCEMENT
            //------------------------------------
            modelBuilder.Entity<Announcement>(entity =>
            {
                entity.HasKey(a => a.AnnouncementId);

                entity.Property(a => a.Title).IsRequired().HasMaxLength(100);
                entity.Property(a => a.Message).IsRequired();
                entity.Property(a => a.IsActive).HasDefaultValue(true);
                entity.Property(a => a.CreatedOn).HasDefaultValueSql("GETDATE()");
            });

            //------------------------------------
            // PROJECT
            //------------------------------------
            modelBuilder.Entity<Project>(entity =>
            {
                entity.HasKey(p => p.ProjectId);

                entity.Property(p => p.ProjectName).IsRequired().HasMaxLength(100);
                entity.Property(p => p.Status).HasDefaultValue("Active");

                entity.HasOne<Client>()
                      .WithMany()
                      .HasForeignKey(p => p.ClientId)
                      .OnDelete(DeleteBehavior.SetNull);
            });

            //------------------------------------
            // CLIENT
            //------------------------------------
            modelBuilder.Entity<Client>(entity =>
            {
                entity.HasKey(c => c.ClientId);

                entity.Property(c => c.ClientName).IsRequired().HasMaxLength(100);
                entity.Property(c => c.Status).HasDefaultValue(true);
            });

            //------------------------------------
            // EMPLOYEE PROJECT ALLOCATION
            //------------------------------------
            modelBuilder.Entity<EmployeeProjectAllocation>(entity =>
            {
                entity.HasKey(e => e.AllocationId);

                entity.Property(e => e.CreatedBy).IsRequired();
                entity.Property(e => e.Status).HasDefaultValue(true);

                entity.HasIndex(e => new { e.ProjectId, e.EmpId }).IsUnique();

                entity.HasOne<Employee>()
                      .WithMany()
                      .HasForeignKey(e => e.EmpId);

                entity.HasOne<Project>()
                      .WithMany()
                      .HasForeignKey(e => e.ProjectId);
            });

            //------------------------------------
            // USER LOGIN
            //------------------------------------
            modelBuilder.Entity<UserLogin>(entity =>
            {
                entity.HasKey(u => u.UserId);

                entity.Property(u => u.Username).HasMaxLength(50);
                entity.HasIndex(u => u.Username).IsUnique();

                entity.Property(u => u.PasswordHash).IsRequired();

                entity.HasOne<Role>()
                      .WithMany()
                      .HasForeignKey(u => u.RoleId);

                entity.HasOne<Employee>()
                      .WithMany()
                      .HasForeignKey(u => u.EmployeeId)
                      .OnDelete(DeleteBehavior.SetNull);
            });

            //------------------------------------
            // AUDIT LOG
            //------------------------------------
            modelBuilder.Entity<AuditLog>(entity =>
            {
                entity.HasKey(a => a.AuditId);

                entity.Property(a => a.EntityName).HasMaxLength(255);
                entity.Property(a => a.Action).HasMaxLength(20);
                entity.Property(a => a.CreatedOn).HasDefaultValueSql("GETDATE()");
            });

            //------------------------------------
            // DATA SEEDING
            //------------------------------------
            modelBuilder.Entity<Role>().HasData(
                new Role { RoleId = 1, RoleName = "Admin", Description = "System Admin" },
                new Role { RoleId = 2, RoleName = "Manager", Description = "Manager Role" },
                new Role { RoleId = 3, RoleName = "Employee", Description = "Employee Role" }
            );

            modelBuilder.Entity<Department>().HasData(
                new Department { DepartmentId = 1, DepartmentName = "IT", Description = "Tech Department", CreatedOn = new DateTime(2025, 1, 1) },
                new Department { DepartmentId = 2, DepartmentName = "HR", Description = "Human Resources", CreatedOn = new DateTime(2025, 1, 1) }
            );

            modelBuilder.Entity<UserLogin>().HasData(
                new UserLogin
                {
                    UserId = 1,
                    Username = "admin",
                    PasswordHash = "$2a$11$RjU295VeiYHh556.3n7yUuvrZ59NwKzVCJPOuLvUMKLt9gA7RcwzC",
                    RoleId = 1
                }
            );
        }
    }
}
