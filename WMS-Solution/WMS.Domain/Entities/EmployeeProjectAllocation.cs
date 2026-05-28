using System;

namespace WMS.Domain.Entities
{
    public class EmployeeProjectAllocation
    {
        public int AllocationId { get; set; }
        public int EmpId { get; set; }
        public int ProjectId { get; set; }
        public DateTime AssignedOn { get; set; }
        public DateTime CreateDate { get; set; }
        public string CreatedBy { get; set; } = null!;
        public bool Status { get; set; } = true;
        public string? UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }
}
