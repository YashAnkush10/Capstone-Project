using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WMS.Application.DTOs;
using WMS.Application.Interfaces;
using WMS.Domain.Entities;

namespace WMS.API.Controllers
{
    [Authorize(Roles = "Admin,Manager")]
    [ApiController]
    [Route("api/[controller]")]
    public class ProjectController : ControllerBase
    {
        private readonly IProjectRepository _projectRepo;
        private readonly IGenericRepository<EmployeeProjectAllocation> _allocationRepo;

        public ProjectController(
            IProjectRepository projectRepo,
            IGenericRepository<EmployeeProjectAllocation> allocationRepo)
        {
            _projectRepo = projectRepo;
            _allocationRepo = allocationRepo;
        }

        [HttpPost]
        public async Task<IActionResult> Create(ProjectDto dto)
        {
            var project = new Project
            {
                ProjectName = dto.ProjectName,
                ClientId = dto.ClientId,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                Status = dto.Status
            };

            await _projectRepo.AddAsync(project);

            return Ok("Project created");
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var projects = await _projectRepo.GetAllAsync();

            var dtos = projects.Select(p => new ProjectDto
            {
                ProjectId = p.ProjectId,
                ProjectName = p.ProjectName,
                ClientId = p.ClientId,
                StartDate = p.StartDate,
                EndDate = p.EndDate,
                Status = p.Status
            }).ToList();

            return Ok(dtos);
        }

        [HttpPost("assign")]
        public async Task<IActionResult> AssignEmployee(int empId, int projectId)
        {
            var existing = await _allocationRepo.GetAllAsync();
            if (existing.Any(a => a.EmpId == empId && a.ProjectId == projectId))
                return Conflict("Employee is already assigned to this project");

            var allocation = new EmployeeProjectAllocation
            {
                EmpId = empId,
                ProjectId = projectId,
                AssignedOn = DateTime.Now,
                CreateDate = DateTime.Now,
                CreatedBy = "Admin"
            };

            await _allocationRepo.AddAsync(allocation);

            return Ok("Employee assigned to project");
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProject(int id, ProjectDto dto)
        {
            if (id != dto.ProjectId)
                return BadRequest();

            var existing = await _projectRepo.GetByIdAsync(id);
            if (existing == null)
                return NotFound();

            existing.ProjectName = dto.ProjectName;
            existing.ClientId = dto.ClientId;
            existing.StartDate = dto.StartDate;
            existing.EndDate = dto.EndDate;
            existing.Status = dto.Status;

            await _projectRepo.UpdateAsync(existing);

            return Ok(existing);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var project = await _projectRepo.GetByIdAsync(id);
            if (project == null)
                return NotFound();

            await _projectRepo.DeleteAsync(project);

            return Ok("Project deleted");
        }

        [HttpGet("allocations")]
        public async Task<IActionResult> GetAllocations()
        {
            var data = await _allocationRepo.GetAllAsync();

            var result = data.Select(a => new
            {
                a.AllocationId,
                a.EmpId,
                a.ProjectId,
                a.AssignedOn,
                a.Status
            }).ToList();

            return Ok(result);
        }
    }
}
