using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WMS.Application.DTOs;
using WMS.Application.Interfaces;
using WMS.Domain.Entities;
using WMS.Infrastructure.Data;

namespace WMS.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AttendanceController : ControllerBase
    {
        private readonly IAttendanceRepository _repository;
        private readonly WmsDbContext _context;

        public AttendanceController(IAttendanceRepository repository, WmsDbContext context)
        {
            _repository = repository;
            _context = context;
        }

        [HttpPost("check-in")]
        [Authorize(Roles = "Admin,Manager,Employee")]
        public async Task<IActionResult> CheckIn(int empId)
        {
            var today = DateTime.Today;

            var existing = await _context.Attendances
                .FirstOrDefaultAsync(a => a.EmpId == empId && a.AttendanceDate == today);

            if (existing != null)
                return BadRequest(new { message = "You have already checked in today" });

            var attendance = new Attendance
            {
                EmpId = empId,
                AttendanceDate = today,
                CheckIn = DateTime.Now,
                WorkMode = "Office"
            };

            _context.Attendances.Add(attendance);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Check-in successful" });
        }

        [HttpPost("check-out")]
        [Authorize(Roles = "Admin,Manager,Employee")]
        public async Task<IActionResult> CheckOut(int empId)
        {
            var today = DateTime.Today;

            var existing = await _context.Attendances
                .FirstOrDefaultAsync(a => a.EmpId == empId && a.AttendanceDate == today);

            if (existing == null)
                return BadRequest(new { message = "Check-in not found for today" });

            if (existing.CheckOut != null)
                return BadRequest(new { message = "You have already checked out today" });

            existing.CheckOut = DateTime.Now;
            existing.TotalHours = (float)(existing.CheckOut.Value - existing.CheckIn).TotalHours;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Check-out successful", totalHours = existing.TotalHours });
        }

        [HttpGet("last7days")]
        public async Task<IActionResult> GetLast7DaysAttendance()
        {
            var last7Days = DateTime.Now.AddDays(-7);

            var data = await _context.Attendances
                .Where(a => a.CheckIn >= last7Days)
                .GroupBy(a => a.CheckIn.Date)
                .Select(g => new
                {
                    date = g.Key,
                    totalHours = g.Sum(x => x.TotalHours)
                })
                .OrderBy(x => x.date)
                .ToListAsync();

            return Ok(data);
        }

        [HttpGet("monthly")]
        public async Task<IActionResult> GetMonthlyAttendance(int empId, int month, int year)
        {
            var records = await _context.Attendances
                .Where(a => a.EmpId == empId &&
                            a.AttendanceDate.Month == month &&
                            a.AttendanceDate.Year == year)
                .OrderByDescending(a => a.AttendanceDate)
                .Select(a => new AttendanceDto
                {
                    AttendanceId = a.AttendanceId,
                    EmpId = a.EmpId,
                    CheckIn = a.CheckIn,
                    CheckOut = a.CheckOut,
                    TotalHours = a.TotalHours,
                    WorkMode = a.WorkMode,
                    AttendanceDate = a.AttendanceDate
                })
                .ToListAsync();

            return Ok(records);
        }
    }
}
