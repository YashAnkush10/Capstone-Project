using System.ComponentModel.DataAnnotations;

namespace WMS.Application.DTOs
{
    public class ApplyLeaveRequest
    {
        [Required]
        public int EmpId { get; set; }

        [Required]
        public DateTime FromDate { get; set; }

        [Required]
        public DateTime ToDate { get; set; }

        [Required]
        public string Reason { get; set; } = string.Empty;
    }
}
