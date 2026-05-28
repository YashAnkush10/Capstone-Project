using System.ComponentModel.DataAnnotations;

namespace WMS.Application.DTOs
{
    public class ProjectDto
    {
        public int ProjectId { get; set; }

        [Required]
        public string ProjectName { get; set; } = null!;

        public int? ClientId { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string Status { get; set; } = "Active";
    }
}
