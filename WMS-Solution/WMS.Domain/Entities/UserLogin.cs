namespace WMS.Domain.Entities
{
    public class UserLogin
    {
        public int UserId { get; set; }
        public string? Username { get; set; }
        public string PasswordHash { get; set; } = null!;
        public int RoleId { get; set; }
        public int? EmployeeId { get; set; }
        public DateTime? LastLogin { get; set; }
        public Role? Role { get; set; }
    }
}
