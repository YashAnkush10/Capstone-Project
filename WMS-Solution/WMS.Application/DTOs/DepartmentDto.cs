using System.ComponentModel.DataAnnotations;

namespace WMS.Application.DTOs
{
    public class DepartmentDto
    {
        public int DepartmentId { get; set; }

        [Required]
        public string DepartmentName { get; set; } = null!;

        public string? Description { get; set; }
        public DateTime CreatedOn { get; set; }
    }
}
