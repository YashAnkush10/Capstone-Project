using System;

namespace WMS.Domain.Entities
{
    public class Employee
    {
        public int EmployeeId { get; set; }
        public string FirstName { get; set; } = null!;
        public string LastName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string PhoneNumber { get; set; } = null!;
        public char Gender { get; set; }
        public DateTime? DOB { get; set; }
        public DateTime? DOJ { get; set; }
        public int DepartmentId { get; set; }
        public int RoleId { get; set; }
        public string Status { get; set; } = "Active";
        public DateTime CreatedOn { get; set; }
        public DateTime? UpdatedOn { get; set; }

        public Department? Department { get; set; }
        public Role? Role { get; set; }
    }
}
