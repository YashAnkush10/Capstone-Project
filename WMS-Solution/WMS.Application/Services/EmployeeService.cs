using AutoMapper;
using WMS.Application.DTOs;
using WMS.Application.Interfaces;
using WMS.Domain.Entities;

namespace WMS.Application.Services
{
    public class EmployeeService : IEmployeeService
    {
        private readonly IEmployeeRepository _repository;
        private readonly IDepartmentRepository _departmentRepository;
        private readonly IGenericRepository<Role> _roleRepository;
        private readonly IMapper _mapper;

        public EmployeeService(
            IEmployeeRepository repository,
            IDepartmentRepository departmentRepository,
            IGenericRepository<Role> roleRepository,
            IMapper mapper)
        {
            _repository = repository;
            _departmentRepository = departmentRepository;
            _roleRepository = roleRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<EmployeeDto>> GetAllAsync()
        {
            var employees = await _repository.GetAllAsync();
            var dtos = _mapper.Map<IEnumerable<EmployeeDto>>(employees);

            var departments = await _departmentRepository.GetAllAsync();
            var roles = await _roleRepository.GetAllAsync();

            foreach (var dto in dtos)
            {
                dto.DepartmentName = departments.FirstOrDefault(d => d.DepartmentId == dto.DepartmentId)?.DepartmentName;
                dto.RoleName = roles.FirstOrDefault(r => r.RoleId == dto.RoleId)?.RoleName;
            }

            return dtos;
        }

        public async Task<EmployeeDto?> GetByIdAsync(int id)
        {
            var e = await _repository.GetByIdAsync(id);
            if (e == null) return null;

            var dto = _mapper.Map<EmployeeDto>(e);

            var departments = await _departmentRepository.GetAllAsync();
            var roles = await _roleRepository.GetAllAsync();

            dto.DepartmentName = departments.FirstOrDefault(d => d.DepartmentId == dto.DepartmentId)?.DepartmentName;
            dto.RoleName = roles.FirstOrDefault(r => r.RoleId == dto.RoleId)?.RoleName;

            return dto;
        }

        public async Task CreateAsync(CreateEmployeeDto dto)
        {
            var entity = _mapper.Map<Employee>(dto);
            entity.CreatedOn = DateTime.Now;

            await _repository.AddAsync(entity);
        }

        public async Task UpdateAsync(int id, CreateEmployeeDto dto)
        {
            var entity = await _repository.GetByIdAsync(id);

            if (entity == null) return;

            entity.FirstName = dto.FirstName;
            entity.LastName = dto.LastName;
            entity.Email = dto.Email;
            entity.PhoneNumber = dto.PhoneNumber;
            entity.Gender = dto.Gender;
            entity.DOB = dto.DOB;
            entity.DOJ = dto.DOJ;
            entity.DepartmentId = dto.DepartmentId;
            entity.RoleId = dto.RoleId;

            await _repository.UpdateAsync(entity);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repository.GetByIdAsync(id);

            if (entity == null) return;

            await _repository.DeleteAsync(entity);
        }
    }
}
