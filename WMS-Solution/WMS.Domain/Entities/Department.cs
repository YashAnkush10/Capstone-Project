using System;

namespace WMS.Domain.Entities
{
    public class Department
    {
        public int DepartmentId { get; set; }
        public string DepartmentName { get; set; } = null!;
        public string? Description { get; set; }
        public DateTime CreatedOn { get; set; }
    }
}
