import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeesService } from './employees.service';
import { DepartmentService } from '../../core/services/department.service';
import { EmployeeService } from '../../core/services/employee.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employees.component.html',
})
export class EmployeesComponent implements OnInit {
  employees: any[] = [];
  filteredEmployees: any[] = [];
  departments: any[] = [];
  roles: any[] = [];

  showForm = false;
  isEditMode = false;
  selectedEmployee: any = {};
  loading = false;
  submitting = false;

  role = 0;
  searchTerm = '';
  sortField = '';
  sortDir: 'asc' | 'desc' = 'asc';

  constructor(
    private employeesService: EmployeesService,
    private departmentService: DepartmentService,
    private employeeService: EmployeeService,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.role = this.authService.getRole();
  }

  ngOnInit(): void {
    this.loadEmployees();
    this.loadDepartments();
    this.loadRoles();
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeesService.getEmployees().subscribe({
      next: (res) => {
        this.employees = res;
        this.applyFilter();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toastService.error('Failed to load employees');
      }
    });
  }

  loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: (res) => this.departments = res,
      error: () => this.toastService.error('Failed to load departments')
    });
  }

  loadRoles(): void {
    this.employeeService.getRoles().subscribe({
      next: (res) => this.roles = res,
      error: () => this.toastService.error('Failed to load roles')
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    this.isEditMode = false;
    this.selectedEmployee = {};
  }

  editEmployee(emp: any): void {
    this.showForm = true;
    this.isEditMode = true;
    this.selectedEmployee = { ...emp };
  }

  cancelForm(): void {
    this.showForm = false;
    this.selectedEmployee = {};
  }

  submitForm(): void {
    this.submitting = true;
    if (this.isEditMode) {
      this.employeesService.updateEmployee(this.selectedEmployee.employeeId, this.selectedEmployee).subscribe({
        next: () => {
          this.loadEmployees();
          this.cancelForm();
          this.submitting = false;
          this.toastService.success('Employee updated successfully');
        },
        error: () => {
          this.submitting = false;
          this.toastService.error('Failed to update employee');
        }
      });
    } else {
      this.employeesService.addEmployee(this.selectedEmployee).subscribe({
        next: () => {
          this.loadEmployees();
          this.cancelForm();
          this.submitting = false;
          this.toastService.success('Employee added successfully');
        },
        error: () => {
          this.submitting = false;
          this.toastService.error('Failed to add employee');
        }
      });
    }
  }

  deleteEmployee(id: number): void {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    this.employeesService.deleteEmployee(id).subscribe({
      next: () => {
        this.loadEmployees();
        this.toastService.success('Employee deleted successfully');
      },
      error: () => this.toastService.error('Failed to delete employee')
    });
  }

  applyFilter(): void {
    let result = [...this.employees];
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(e =>
        (e.firstName?.toLowerCase() || '').includes(term) ||
        (e.lastName?.toLowerCase() || '').includes(term) ||
        (e.email?.toLowerCase() || '').includes(term) ||
        (e.departmentName?.toLowerCase() || '').includes(term) ||
        (e.roleName?.toLowerCase() || '').includes(term)
      );
    }
    if (this.sortField) {
      result.sort((a, b) => {
        const aVal = (a[this.sortField] || '').toString().toLowerCase();
        const bVal = (b[this.sortField] || '').toString().toLowerCase();
        const cmp = aVal.localeCompare(bVal);
        return this.sortDir === 'asc' ? cmp : -cmp;
      });
    }
    this.filteredEmployees = result;
  }

  onSearchChange(): void {
    this.applyFilter();
  }

  toggleSort(field: string): void {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = 'asc';
    }
    this.applyFilter();
  }

  sortClass(field: string): string {
    if (this.sortField !== field) return 'sortable';
    return `sortable sort-${this.sortDir}`;
  }

  formInvalid(): boolean {
    return !this.selectedEmployee.firstName?.trim() ||
           !this.selectedEmployee.lastName?.trim() ||
           !this.selectedEmployee.email?.trim();
  }
}
