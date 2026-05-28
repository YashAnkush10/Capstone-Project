using System.ComponentModel.DataAnnotations;

namespace WMS.Application.DTOs
{
    public class RegisterRequest
    {
        [Required] public string Username { get; set; } = null!;
        [Required] public string Password { get; set; } = null!;
        [Required] public int RoleId { get; set; }
        [Required] public int EmployeeId { get; set; }
    }
}
