import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/toast.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
})
export class EmployeeList implements OnInit {
  employees: any[] = [];
  filteredEmployees: any[] = [];
  loading = true;
  role: number = 0;
  searchTerm = '';
  sortField = '';
  sortDir: 'asc' | 'desc' = 'asc';

  constructor(
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private toastService: ToastService,
  ) {}

  ngOnInit() {
    this.role = this.authService.getRole();
    this.loadEmployees();
  }

  loadEmployees() {
    this.loading = true;
    this.employeeService.getAll().subscribe({
      next: (data) => {
        this.employees = [...data];
        this.applyFilter();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toastService.error('Failed to load employees');
        this.cdr.detectChanges();
      }
    });
  }

  deleteEmployee(id: number): void {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        this.toastService.success('Employee deleted successfully');
        this.loadEmployees();
      },
      error: () => this.toastService.error('Failed to delete employee'),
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
        (e.phoneNumber?.toLowerCase() || '').includes(term) ||
        (e.departmentName?.toLowerCase() || '').includes(term)
      );
    }
    if (this.sortField) {
      result.sort((a, b) => {
        const aVal = (a[this.sortField] || '').toString().toLowerCase();
        const bVal = (b[this.sortField] || '').toString().toLowerCase();
        return this.sortDir === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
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
}
