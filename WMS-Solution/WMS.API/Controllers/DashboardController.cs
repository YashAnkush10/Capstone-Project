using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WMS.Application.Interfaces;
using WMS.Infrastructure.Data;

namespace WMS.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly WmsDbContext _context;

        public DashboardController(WmsDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var summary = new
            {
                totalEmployees = await _context.Employees.CountAsync(),
                totalDepartments = await _context.Departments.CountAsync(),
                totalLeaves = await _context.Leaves.CountAsync(),
                totalProjects = await _context.Projects.CountAsync(),
                totalAttendance = await _context.Attendances.CountAsync()
            };

            return Ok(summary);
        }

        [HttpGet("leave-stats")]
        public async Task<IActionResult> GetLeaveStats()
        {
            var result = new
            {
                Pending = await _context.Leaves.CountAsync(l => l.Status == "Pending"),
                Approved = await _context.Leaves.CountAsync(l => l.Status == "Approved"),
                Rejected = await _context.Leaves.CountAsync(l => l.Status == "Rejected")
            };

            return Ok(result);
        }
    }
}
