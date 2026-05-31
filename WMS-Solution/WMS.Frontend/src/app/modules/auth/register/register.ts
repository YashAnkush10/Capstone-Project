import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { ToastService } from '../../../shared/toast.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  username = '';
  password = '';
  roleId = 3;
  employeeId = 0;
  errorMessage = '';
  successMessage = '';
  employees: any[] = [];
  loading = false;

  constructor(
    private authService: AuthService,
    private employeeService: EmployeeService,
    private router: Router,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.employeeService.getAvailable().subscribe({
      next: (data) => {
        this.employees = data;
      },
      error: () => {
        this.errorMessage = 'Failed to load employees';
      }
    });
  }

  onSubmit(): void {
    if (!this.username.trim() || !this.password || !this.employeeId) return;
    this.errorMessage = '';
    this.successMessage = '';
    this.loading = true;

    this.authService.register(this.username, this.password, this.roleId, this.employeeId).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'Registration successful! Redirecting to login...';
        this.toastService.success('Registration successful!');
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error || 'Registration failed';
      }
    });
  }
}
