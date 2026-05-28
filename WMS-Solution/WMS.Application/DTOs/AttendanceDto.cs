using System.ComponentModel.DataAnnotations;

namespace WMS.Application.DTOs
{
    public class AttendanceDto
    {
        public int AttendanceId { get; set; }

        [Required]
        public int EmpId { get; set; }

        public DateTime CheckIn { get; set; }
        public DateTime? CheckOut { get; set; }
        public float? TotalHours { get; set; }
        public string? WorkMode { get; set; }
        public DateTime AttendanceDate { get; set; }
    }
}
