import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../../../core/services/employee.service';

@Component({
  selector: 'app-employee-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css',
})
export class EmployeeForm implements OnInit {
  isEdit = false;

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
    private router: Router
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
        error: (err) => console.error('Failed to load employee', err),
      });
    }
  }

  onSubmit(): void {
    if (!this.employee.departmentId || !this.employee.roleId) {
      alert('Please select Department and Role');
      return;
    }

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
      console.log('UPDATE payload:', payload);
      this.employeeService.updateEmployee(payload).subscribe({
        next: () => this.router.navigate(['/employees']),
        error: (err) => console.error('UPDATE ERROR:', err),
      });
    } else {
      console.log('CREATE payload:', basePayload);
      this.employeeService.createEmployee(basePayload).subscribe({
        next: () => this.router.navigate(['/employees']),
        error: (err) => console.error('CREATE ERROR:', err),
      });
    }
  }
}
