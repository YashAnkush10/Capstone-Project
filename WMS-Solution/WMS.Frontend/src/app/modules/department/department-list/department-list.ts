import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DepartmentService } from '../../../core/services/department.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/toast.service';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './department-list.html',
  styleUrl: './department-list.css',
})
export class DepartmentList implements OnInit {
  departments: any[] = [];
  filteredDepartments: any[] = [];
  selectedDepartment: any = {
    departmentName: '',
    description: '',
  };
  isEditMode = false;
  showForm = false;
  role: number = 0;
  loading = false;
  submitting = false;
  searchTerm = '';
  sortField = '';
  sortDir: 'asc' | 'desc' = 'asc';

  constructor(
    private departmentService: DepartmentService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.role = this.authService.getRole();
    this.loadDepartments();
  }

  loadDepartments() {
    this.loading = true;
    this.departmentService.getDepartments().subscribe({
      next: (res: any) => {
        this.departments = res;
        this.applyFilter();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toastService.error('Failed to load departments');
      },
    });
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  editDepartment(dept: any) {
    this.selectedDepartment = { ...dept };
    this.isEditMode = true;
    this.showForm = true;
  }

  saveDepartment() {
    if (!this.selectedDepartment.departmentName?.trim()) return;
    this.submitting = true;

    if (this.isEditMode) {
      this.departmentService.updateDepartment(this.selectedDepartment).subscribe({
        next: () => {
          this.resetForm();
          this.loadDepartments();
          this.submitting = false;
          this.toastService.success('Department updated successfully');
        },
        error: () => {
          this.submitting = false;
          this.toastService.error('Failed to update department');
        },
      });
    } else {
      this.departmentService.addDepartment(this.selectedDepartment).subscribe({
        next: () => {
          this.resetForm();
          this.loadDepartments();
          this.submitting = false;
          this.toastService.success('Department added successfully');
        },
        error: () => {
          this.submitting = false;
          this.toastService.error('Failed to add department');
        },
      });
    }
  }

  deleteDepartment(id: number) {
    if (!confirm('Are you sure you want to delete this department?')) return;
    this.departmentService.deleteDepartment(id).subscribe({
      next: () => {
        this.loadDepartments();
        this.toastService.success('Department deleted successfully');
      },
      error: () => this.toastService.error('Failed to delete department'),
    });
  }

  resetForm() {
    this.selectedDepartment = { departmentName: '', description: '' };
    this.isEditMode = false;
    this.showForm = false;
  }

  applyFilter(): void {
    let result = [...this.departments];
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(d =>
        (d.departmentName?.toLowerCase() || '').includes(term) ||
        (d.description?.toLowerCase() || '').includes(term)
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
    this.filteredDepartments = result;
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
