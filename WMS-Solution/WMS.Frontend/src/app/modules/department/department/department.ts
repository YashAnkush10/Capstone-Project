import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DepartmentService } from '../../../core/services/department.service';

@Component({
  selector: 'app-department',
  imports: [FormsModule],
  templateUrl: './department.html',
  styleUrl: './department.css',
})
export class Department implements OnInit {
  departments: any[] = [];
  loading = true;
  departmentName = '';
  description = '';

  constructor(private departmentService: DepartmentService) {}

  ngOnInit() {
    this.loadDepartments();
  }

  loadDepartments() {
    this.loading = true;
    this.departmentService.getDepartments().subscribe({
      next: (res) => {
        this.departments = res;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  onSubmit() {
    if (!this.departmentName.trim()) return;

    this.departmentService
      .addDepartment({ departmentName: this.departmentName, description: this.description })
      .subscribe({
        next: () => {
          this.departmentName = '';
          this.description = '';
          this.loadDepartments();
        },
        error: (err: any) => console.error('Failed to create department', err),
      });
  }

  deleteDepartment(id: number) {
    if (confirm('Are you sure you want to delete this department?')) {
      this.departmentService.deleteDepartment(id).subscribe({
        next: () => this.loadDepartments(),
        error: (err: any) => console.error('Failed to delete department', err),
      });
    }
  }
}
