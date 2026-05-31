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
    public class LeaveController : ControllerBase
    {
        private readonly ILeaveRepository _repository;
        private readonly WmsDbContext _context;

        public LeaveController(ILeaveRepository repository, WmsDbContext context)
        {
            _repository = repository;
            _context = context;
        }

        [HttpPost("apply")]
        [Authorize(Roles = "Admin,Manager,Employee")]
        public async Task<IActionResult> ApplyLeave([FromBody] ApplyLeaveRequest request)
        {
            var leave = new Leave
            {
                EmpId = request.EmpId,
                FromDate = request.FromDate,
                ToDate = request.ToDate,
                Reason = request.Reason,
                LeaveType = "General",
                AppliedOn = DateTime.Now,
                Status = "Pending"
            };

            await _repository.AddAsync(leave);

            return Ok(new { message = "Leave applied successfully" });
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] int? empId = null)
        {
            var leaves = await _repository.GetAllAsync();

            var query = leaves.AsQueryable();
            if (empId.HasValue)
                query = query.Where(l => l.EmpId == empId.Value);

            var dtos = query.Select(l => new LeaveDto
            {
                LeaveId = l.LeaveId,
                EmpId = l.EmpId,
                FromDate = l.FromDate,
                ToDate = l.ToDate,
                Reason = l.Reason,
                Status = l.Status
            }).ToList();

            return Ok(dtos);
        }

        [HttpPost("approve/{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> ApproveLeave(int id)
        {
            var leave = await _context.Leaves.FindAsync(id);

            if (leave == null)
                return NotFound("Leave not found");

            leave.Status = "Approved";
            leave.ApprovedOn = DateTime.Now;
            leave.ApprovedBy = 1;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Leave approved successfully" });
        }

        [HttpPost("reject/{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> RejectLeave(int id)
        {
            var leave = await _context.Leaves.FindAsync(id);

            if (leave == null)
                return NotFound("Leave not found");

            leave.Status = "Rejected";
            leave.ApprovedOn = DateTime.Now;
            leave.ApprovedBy = 1;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Leave rejected successfully" });
        }

        [HttpPut("cancel/{id}")]
        public async Task<IActionResult> CancelLeave(int id)
        {
            var leave = await _context.Leaves.FindAsync(id);

            if (leave == null)
                return NotFound("Leave not found");

            if (leave.Status != "Pending")
                return BadRequest("Only pending leaves can be cancelled");

            leave.Status = "Cancelled";

            await _context.SaveChangesAsync();

            return Ok("Leave cancelled successfully");
        }
    }
}
