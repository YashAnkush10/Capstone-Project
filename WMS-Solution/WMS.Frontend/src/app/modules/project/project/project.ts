import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/toast.service';

@Component({
  selector: 'app-project',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project.html',
  styleUrl: './project.css',
})
export class Project implements OnInit {
  projects: any[] = [];
  filteredProjects: any[] = [];
  employees: any[] = [];
  allocations: any[] = [];
  clients: any[] = [];
  selectedProject: any = {
    projectName: '',
    clientId: null,
    startDate: '',
    endDate: '',
    status: 'Active',
  };
  isEditMode = false;
  showForm = false;
  selectedProjectId: number | null = null;

  role: number = 0;
  loading = false;
  submitting = false;
  assignment = {
    projectId: '',
    employeeId: '',
  };
  searchTerm = '';
  sortField = '';
  sortDir: 'asc' | 'desc' = 'asc';

  constructor(
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.role = this.authService.getRole();
    this.loadProjects();
    this.loadEmployees();
    this.loadAllocations();
    this.loadClients();
  }

  loadProjects() {
    this.loading = true;
    this.projectService.getAll().subscribe({
      next: (res: any) => {
        this.projects = res;
        this.applyFilter();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toastService.error('Failed to load projects');
      },
    });
  }

  loadEmployees() {
    this.projectService.getEmployees().subscribe({
      next: (res: any) => {
        this.employees = res;
        this.cdr.detectChanges();
      },
      error: () => this.toastService.error('Failed to load employees'),
    });
  }

  loadAllocations() {
    this.projectService.getAllocations().subscribe({
      next: (res: any) => {
        this.allocations = res;
        this.cdr.detectChanges();
      },
      error: () => this.toastService.error('Failed to load allocations'),
    });
  }

  loadClients() {
    this.projectService.getClients().subscribe({
      next: (res: any) => {
        this.clients = res;
      },
      error: () => this.toastService.error('Failed to load clients'),
    });
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  editProject(project: any) {
    this.selectedProjectId = project.projectId;
    this.selectedProject = {
      projectName: project.projectName,
      clientId: project.clientId,
      startDate: project.startDate ? project.startDate.substring(0, 10) : '',
      endDate: project.endDate ? project.endDate.substring(0, 10) : '',
      status: project.status,
    };
    this.isEditMode = true;
    this.showForm = true;
  }

  saveProject() {
    if (!this.selectedProject.projectName?.trim()) return;
    this.submitting = true;

    if (this.isEditMode) {
      const payload = { ...this.selectedProject, projectId: this.selectedProjectId };
      this.projectService.updateProject(this.selectedProjectId!, payload).subscribe({
        next: () => {
          this.resetForm();
          this.loadProjects();
          this.submitting = false;
          this.toastService.success('Project updated successfully');
        },
        error: () => {
          this.submitting = false;
          this.toastService.error('Failed to update project');
        },
      });
    } else {
      this.projectService.create(this.selectedProject).subscribe({
        next: () => {
          this.resetForm();
          this.loadProjects();
          this.submitting = false;
          this.toastService.success('Project created successfully');
        },
        error: () => {
          this.submitting = false;
          this.toastService.error('Failed to create project');
        },
      });
    }
  }

  assignEmployeeToProject() {
    if (!this.assignment.projectId || !this.assignment.employeeId) return;

    this.projectService.assignEmployee(this.assignment).subscribe({
      next: () => {
        this.toastService.success('Employee assigned successfully');
        this.assignment = { projectId: '', employeeId: '' };
        this.loadAllocations();
      },
      error: (err) => {
        const msg = err.status === 409
          ? 'This employee is already assigned to this project.'
          : 'Assignment failed';
        this.toastService.error(msg);
      },
    });
  }

  getClientName(clientId: number): string {
    const client = this.clients.find((c: any) => c.clientId === clientId);
    return client ? client.clientName : `Client #${clientId}`;
  }

  getAllocatedEmployees(projectId: number): any[] {
    return this.allocations.filter((a: any) => a.projectId === projectId);
  }

  getEmployeeName(empId: number): string {
    const emp = this.employees.find((e: any) => e.employeeId === empId);
    return emp ? `${emp.firstName} ${emp.lastName}` : `Employee #${empId}`;
  }

  getAvailableEmployees(): any[] {
    const assigned = this.allocations
      .filter((a: any) => a.projectId === Number(this.assignment.projectId))
      .map((a: any) => a.empId);
    return this.employees.filter((e: any) => !assigned.includes(e.employeeId));
  }

  deleteProject(id: number) {
    if (!confirm('Are you sure you want to delete this project?')) return;
    this.projectService.deleteProject(id).subscribe({
      next: () => {
        this.toastService.success('Project deleted successfully');
        this.loadProjects();
        this.loadAllocations();
      },
      error: () => this.toastService.error('Failed to delete project'),
    });
  }

  resetForm() {
    this.selectedProject = {
      projectName: '',
      clientId: null,
      startDate: '',
      endDate: '',
      status: 'Active',
    };
    this.isEditMode = false;
    this.selectedProjectId = null;
    this.showForm = false;
  }

  applyFilter(): void {
    let result = [...this.projects];
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(p =>
        (p.projectName?.toLowerCase() || '').includes(term) ||
        (p.status?.toLowerCase() || '').includes(term) ||
        this.getClientName(p.clientId).toLowerCase().includes(term)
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
    this.filteredProjects = result;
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
