using WMS.Domain.Entities;

namespace WMS.Application.Interfaces
{
    public interface IEmployeeRepository : IGenericRepository<Employee>
    {
        Task<IEnumerable<Employee>> GetByDepartmentIdAsync(int departmentId);
    }
}
