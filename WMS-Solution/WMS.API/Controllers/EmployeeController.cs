using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WMS.Application.DTOs;
using WMS.Domain.Entities;
using WMS.Infrastructure.Data;

namespace WMS.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class EmployeeController : ControllerBase
    {
        private readonly WmsDbContext _context;

        public EmployeeController(WmsDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> GetAll()
        {
            var employees = await _context.Employees
                .Include(e => e.Department)
                .Include(e => e.Role)
                .Select(e => new EmployeeDto
                {
                    EmployeeId = e.EmployeeId,
                    FirstName = e.FirstName,
                    LastName = e.LastName,
                    Email = e.Email,
                    PhoneNumber = e.PhoneNumber,
                    Gender = e.Gender,
                    DOB = e.DOB,
                    DOJ = e.DOJ,
                    DepartmentId = e.DepartmentId,
                    RoleId = e.RoleId,
                    DepartmentName = e.Department != null ? e.Department.DepartmentName : null,
                    RoleName = e.Role != null ? e.Role.RoleName : null
                })
                .ToListAsync();

            return Ok(employees);
        }

        [HttpGet("available")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAvailable()
        {
            var employees = await _context.Employees
                .Where(e => !_context.UserLogins
                    .Any(u => u.EmployeeId == e.EmployeeId))
                .Include(e => e.Department)
                .Include(e => e.Role)
                .Select(e => new EmployeeDto
                {
                    EmployeeId = e.EmployeeId,
                    FirstName = e.FirstName,
                    LastName = e.LastName,
                    Email = e.Email,
                    PhoneNumber = e.PhoneNumber,
                    Gender = e.Gender,
                    DOB = e.DOB,
                    DOJ = e.DOJ,
                    DepartmentId = e.DepartmentId,
                    RoleId = e.RoleId,
                    DepartmentName = e.Department != null ? e.Department.DepartmentName : null,
                    RoleName = e.Role != null ? e.Role.RoleName : null
                })
                .ToListAsync();

            return Ok(employees);
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetById(int id)
        {
            var employee = await _context.Employees
                .Include(e => e.Department)
                .Include(e => e.Role)
                .Where(e => e.EmployeeId == id)
                .Select(e => new EmployeeDto
                {
                    EmployeeId = e.EmployeeId,
                    FirstName = e.FirstName,
                    LastName = e.LastName,
                    Email = e.Email,
                    PhoneNumber = e.PhoneNumber,
                    Gender = e.Gender,
                    DOB = e.DOB,
                    DOJ = e.DOJ,
                    DepartmentId = e.DepartmentId,
                    RoleId = e.RoleId,
                    DepartmentName = e.Department != null ? e.Department.DepartmentName : null,
                    RoleName = e.Role != null ? e.Role.RoleName : null
                })
                .FirstOrDefaultAsync();

            if (employee == null)
                return NotFound();

            return Ok(employee);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] EmployeeDto dto)
        {
            try
            {
                Console.WriteLine("Incoming DTO:");
                Console.WriteLine(JsonSerializer.Serialize(dto));

                if (dto == null)
                    return BadRequest("DTO is null");

                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                if (!await _context.Departments.AnyAsync(d => d.DepartmentId == dto.DepartmentId))
                    return BadRequest("Invalid DepartmentId");

                if (!await _context.Roles.AnyAsync(r => r.RoleId == dto.RoleId))
                    return BadRequest("Invalid RoleId");

                var employee = new Employee
                {
                    FirstName = dto.FirstName,
                    LastName = dto.LastName,
                    Email = dto.Email,
                    PhoneNumber = dto.PhoneNumber,
                    Gender = dto.Gender,
                    DOB = dto.DOB,
                    DOJ = dto.DOJ,
                    DepartmentId = dto.DepartmentId,
                    RoleId = dto.RoleId,
                    Status = "Active",
                    CreatedOn = DateTime.Now
                };

                _context.Employees.Add(employee);
                await _context.SaveChangesAsync();

                return Ok(employee);
            }
            catch (Exception ex)
            {
                Console.WriteLine("ERROR: " + ex.Message);
                Console.WriteLine("STACK: " + ex.StackTrace);
                return StatusCode(500, ex.Message);
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] EmployeeDto dto)
        {
            try
            {
                Console.WriteLine("Incoming DTO (Update):");
                Console.WriteLine(JsonSerializer.Serialize(dto));

                if (dto == null)
                    return BadRequest("DTO is null");

                if (id != dto.EmployeeId)
                    return BadRequest("ID mismatch between URL and body");

                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                if (!await _context.Departments.AnyAsync(d => d.DepartmentId == dto.DepartmentId))
                    return BadRequest("Invalid DepartmentId");

                if (!await _context.Roles.AnyAsync(r => r.RoleId == dto.RoleId))
                    return BadRequest("Invalid RoleId");

                var employee = await _context.Employees.FindAsync(id);

                if (employee == null)
                    return NotFound();

                employee.FirstName = dto.FirstName;
                employee.LastName = dto.LastName;
                employee.Email = dto.Email;
                employee.PhoneNumber = dto.PhoneNumber;
                employee.Gender = dto.Gender;
                employee.DOB = dto.DOB;
                employee.DOJ = dto.DOJ;
                employee.DepartmentId = dto.DepartmentId;
                employee.RoleId = dto.RoleId;
                employee.UpdatedOn = DateTime.Now;

                await _context.SaveChangesAsync();

                return Ok(employee);
            }
            catch (Exception ex)
            {
                Console.WriteLine("ERROR: " + ex.Message);
                Console.WriteLine("STACK: " + ex.StackTrace);
                return StatusCode(500, ex.Message);
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var employee = await _context.Employees.FindAsync(id);

                if (employee == null)
                    return NotFound();

                _context.Employees.Remove(employee);
                await _context.SaveChangesAsync();

                return Ok();
            }
            catch (Exception ex)
            {
                Console.WriteLine("ERROR: " + ex.Message);
                Console.WriteLine("STACK: " + ex.StackTrace);
                return StatusCode(500, ex.Message);
            }
        }
    }
}
