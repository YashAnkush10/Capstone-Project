import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeesService } from './employees.service';
import { DepartmentService } from '../../core/services/department.service';
import { EmployeeService } from '../../core/services/employee.service';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employees.component.html',
})
export class EmployeesComponent implements OnInit {
  employees: any[] = [];
  departments: any[] = [];
  roles: any[] = [];

  showForm = false;
  isEditMode = false;
  selectedEmployee: any = {};

  constructor(
    private employeesService: EmployeesService,
    private departmentService: DepartmentService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
    this.loadDepartments();
    this.loadRoles();
  }

  loadEmployees(): void {
    this.employeesService.getEmployees().subscribe({
      next: (res) => this.employees = res,
      error: (err) => console.error('Error fetching employees:', err)
    });
  }

  loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: (res) => this.departments = res,
      error: (err) => console.error('Error fetching departments:', err)
    });
  }

  loadRoles(): void {
    this.employeeService.getRoles().subscribe({
      next: (res) => this.roles = res,
      error: (err) => console.error('Error fetching roles:', err)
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
    if (this.isEditMode) {
      this.employeesService.updateEmployee(this.selectedEmployee.employeeId, this.selectedEmployee).subscribe({
        next: () => {
          this.loadEmployees();
          this.cancelForm();
        },
        error: (err) => {
          console.error('Error updating employee:', err);
          alert('Failed to update employee');
        }
      });
    } else {
      this.employeesService.addEmployee(this.selectedEmployee).subscribe({
        next: () => {
          this.loadEmployees();
          this.cancelForm();
        },
        error: (err) => {
          console.error('Error adding employee:', err);
          alert('Failed to add employee');
        }
      });
    }
  }

  deleteEmployee(id: number): void {
    if (!confirm('Are you sure?')) return;

    this.employeesService.deleteEmployee(id).subscribe({
      next: () => this.loadEmployees(),
      error: (err) => {
        console.error('Error deleting employee:', err);
        alert('Failed to delete employee');
      }
    });
  }
}
