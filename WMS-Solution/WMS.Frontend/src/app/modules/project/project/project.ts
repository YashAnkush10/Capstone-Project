import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-project',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project.html',
  styleUrl: './project.css',
})
export class Project implements OnInit {
  projects: any[] = [];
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
  selectedProjectId: number | null = null;

  role: number = 0;
  assignment = {
    projectId: '',
    employeeId: '',
  };

  constructor(
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.role = this.authService.getRole();
    this.loadProjects();
    this.loadEmployees();
    this.loadAllocations();
    this.loadClients();
  }

  loadProjects() {
    this.projectService.getAll().subscribe({
      next: (res: any) => {
        this.projects = res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading projects:', err),
    });
  }

  loadEmployees() {
    this.projectService.getEmployees().subscribe({
      next: (res: any) => {
        this.employees = res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading employees:', err),
    });
  }

  loadAllocations() {
    this.projectService.getAllocations().subscribe({
      next: (res: any) => {
        this.allocations = res;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading allocations:', err),
    });
  }

  loadClients() {
    this.projectService.getClients().subscribe({
      next: (res: any) => {
        this.clients = res;
      },
      error: (err) => {
        console.error('Error loading clients', err);
      },
    });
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
  }

  saveProject() {
    if (this.isEditMode) {
      const payload = { ...this.selectedProject, projectId: this.selectedProjectId };
      this.projectService.updateProject(this.selectedProjectId!, payload).subscribe({
        next: () => {
          this.resetForm();
          this.loadProjects();
        },
        error: (err) => console.error('Error updating project:', err),
      });
    } else {
      this.projectService.create(this.selectedProject).subscribe({
        next: () => {
          this.resetForm();
          this.loadProjects();
        },
        error: (err) => console.error('Error creating project:', err),
      });
    }
  }

  assignEmployeeToProject() {
    if (!this.assignment.projectId || !this.assignment.employeeId) return;

    this.projectService.assignEmployee(this.assignment).subscribe({
      next: () => {
        alert('Employee assigned successfully');
        this.assignment = { projectId: '', employeeId: '' };
        this.loadAllocations();
      },
      error: (err) => {
        const msg = err.status === 409
          ? 'This employee is already assigned to this project.'
          : 'Assignment failed';
        alert(msg);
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
        this.loadProjects();
        this.loadAllocations();
      },
      error: (err) => console.error('Error deleting project:', err),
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
  }
}
