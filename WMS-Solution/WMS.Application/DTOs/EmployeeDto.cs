using System.ComponentModel.DataAnnotations;

namespace WMS.Application.DTOs
{
    public class EmployeeDto
    {
        public int EmployeeId { get; set; }

        [Required]
        public string FirstName { get; set; } = null!;

        [Required]
        public string LastName { get; set; } = null!;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = null!;

        [Required]
        public string PhoneNumber { get; set; } = null!;

        [Required]
        public char Gender { get; set; }

        public DateTime? DOB { get; set; }
        public DateTime? DOJ { get; set; }

        public int DepartmentId { get; set; }
        public int RoleId { get; set; }

        public string? DepartmentName { get; set; }
        public string? RoleName { get; set; }
    }
}
