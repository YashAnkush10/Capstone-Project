using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WMS.Application.DTOs;
using WMS.Application.Services;
using WMS.Domain.Entities;
using WMS.Infrastructure.Data;

namespace WMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly WmsDbContext _context;
        private readonly TokenService _tokenService;

        public AuthController(WmsDbContext context, TokenService tokenService)
        {
            _context = context;
            _tokenService = tokenService;
        }

        [HttpPost("login")]
        public IActionResult Login([FromQuery] string username, [FromQuery] string password)
        {
            var user = _context.UserLogins
                .Include(u => u.Role)
                .FirstOrDefault(u => u.Username == username);

            if (user == null)
                return Unauthorized("Invalid username");

            if (!BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
                return Unauthorized("Invalid password");

            var token = _tokenService.CreateToken(user);

            return Ok(new { Token = token });
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (request.RoleId == 1)
                return BadRequest("Cannot register as Admin");

            if (await _context.UserLogins.AnyAsync(u => u.Username == request.Username))
                return BadRequest("Username already exists");

            if (!await _context.Employees.AnyAsync(e => e.EmployeeId == request.EmployeeId))
                return BadRequest("Invalid Employee");

            if (!await _context.Roles.AnyAsync(r => r.RoleId == request.RoleId))
                return BadRequest("Invalid Role");

            var user = new UserLogin
            {
                Username = request.Username,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                RoleId = request.RoleId,
                EmployeeId = request.EmployeeId
            };

            _context.UserLogins.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Registration successful" });
        }
    }
}
