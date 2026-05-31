import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee.service';
import { ToastService } from '../../../shared/toast.service';

@Component({
  selector: 'app-employee-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css',
})
export class EmployeeForm implements OnInit {
  isEdit = false;
  submitting = false;

  employee = {
    employeeId: null as number | null,
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    gender: 'M',
    dob: null as string | null,
    doj: null as string | null,
    departmentId: 1,
    roleId: 2,
  };

  constructor(
    private employeeService: EmployeeService,
    private route: ActivatedRoute,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.employeeService.getById(+id).subscribe({
        next: (emp) => {
          this.employee.employeeId = emp.employeeId;
          this.employee.firstName = emp.firstName;
          this.employee.lastName = emp.lastName;
          this.employee.email = emp.email;
          this.employee.phoneNumber = emp.phoneNumber;
          this.employee.gender = emp.gender;
          this.employee.dob = emp.dob ? emp.dob.split('T')[0] : null;
          this.employee.doj = emp.doj ? emp.doj.split('T')[0] : null;
          this.employee.departmentId = emp.departmentId;
          this.employee.roleId = emp.roleId;
        },
        error: () => this.toastService.error('Failed to load employee'),
      });
    }
  }

  onSubmit(): void {
    if (!this.employee.departmentId || !this.employee.roleId) {
      this.toastService.error('Please select Department and Role');
      return;
    }
    if (!this.employee.firstName?.trim() || !this.employee.lastName?.trim() || !this.employee.email?.trim()) {
      this.toastService.error('Please fill required fields');
      return;
    }

    this.submitting = true;

    const basePayload = {
      firstName: this.employee.firstName,
      lastName: this.employee.lastName,
      email: this.employee.email,
      phoneNumber: this.employee.phoneNumber,
      gender: this.employee.gender === 'Male' ? 'M' : this.employee.gender,
      dob: this.employee.dob ? this.employee.dob.split('T')[0] : null,
      doj: this.employee.doj ? this.employee.doj.split('T')[0] : null,
      departmentId: this.employee.departmentId,
      roleId: this.employee.roleId,
    };

    if (this.employee.employeeId && this.employee.employeeId > 0) {
      const payload = { ...basePayload, employeeId: this.employee.employeeId };
      this.employeeService.updateEmployee(payload).subscribe({
        next: () => {
          this.toastService.success('Employee updated successfully');
          this.router.navigate(['/employees']);
        },
        error: () => {
          this.submitting = false;
          this.toastService.error('Failed to update employee');
        },
      });
    } else {
      this.employeeService.createEmployee(basePayload).subscribe({
        next: () => {
          this.toastService.success('Employee created successfully');
          this.router.navigate(['/employees']);
        },
        error: () => {
          this.submitting = false;
          this.toastService.error('Failed to create employee');
        },
      });
    }
  }
}
