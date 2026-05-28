import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [NgIf, RouterLink],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
})
export class EmployeeList implements OnInit {
  employees: any[] = [];
  loading = true;
  role: number = 0;

  constructor(
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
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
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  deleteEmployee(id: number): void {
    if (!confirm('Delete?')) return;

    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        alert('Deleted successfully');
        this.loadEmployees();
      },
      error: () => alert('Delete failed'),
    });
  }
}
