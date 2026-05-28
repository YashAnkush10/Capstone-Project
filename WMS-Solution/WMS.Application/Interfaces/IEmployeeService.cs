using WMS.Application.DTOs;

namespace WMS.Application.Interfaces
{
    public interface IEmployeeService
    {
        Task<IEnumerable<EmployeeDto>> GetAllAsync();
        Task<EmployeeDto?> GetByIdAsync(int id);
        Task CreateAsync(CreateEmployeeDto dto);
        Task UpdateAsync(int id, CreateEmployeeDto dto);
        Task DeleteAsync(int id);
    }
}
