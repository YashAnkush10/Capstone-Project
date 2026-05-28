import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DepartmentService } from '../../../core/services/department.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './department-list.html',
  styleUrl: './department-list.css',
})
export class DepartmentList implements OnInit {
  departments: any[] = [];
  selectedDepartment: any = {
    departmentName: '',
    description: '',
  };
  isEditMode = false;
  role: number = 0;

  constructor(
    private departmentService: DepartmentService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.role = this.authService.getRole();
    this.loadDepartments();
  }

  loadDepartments() {
    this.departmentService.getDepartments().subscribe({
      next: (res: any) => {
        this.departments = res;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching departments:', err);
      },
    });
  }

  editDepartment(dept: any) {
    this.selectedDepartment = { ...dept };
    this.isEditMode = true;
  }

  saveDepartment() {
    if (this.isEditMode) {
      this.departmentService.updateDepartment(this.selectedDepartment).subscribe({
        next: () => {
          this.resetForm();
          this.loadDepartments();
        },
      });
    } else {
      this.departmentService.addDepartment(this.selectedDepartment).subscribe({
        next: () => {
          this.resetForm();
          this.loadDepartments();
        },
      });
    }
  }

  deleteDepartment(id: number) {
    if (confirm('Are you sure you want to delete this department?')) {
      this.departmentService.deleteDepartment(id).subscribe({
        next: () => {
          this.loadDepartments();
        },
      });
    }
  }

  resetForm() {
    this.selectedDepartment = { departmentName: '', description: '' };
    this.isEditMode = false;
  }
}
