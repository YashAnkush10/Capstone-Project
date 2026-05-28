import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DepartmentService } from '../../../core/services/department.service';

@Component({
  selector: 'app-department-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './department-form.html',
  styleUrl: './department-form.css',
})
export class DepartmentForm implements OnInit {
  departmentForm: FormGroup;
  isEdit = false;
  departmentId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private departmentService: DepartmentService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.departmentForm = this.fb.group({
      departmentName: ['', Validators.required],
      description: [''],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.departmentId = +id;
      this.departmentService.getById(this.departmentId).subscribe({
        next: (dept) => {
          this.departmentForm.patchValue({
            departmentName: dept.departmentName,
            description: dept.description,
          });
        },
        error: () => alert('Failed to load department'),
      });
    }
  }

  onSubmit(): void {
    if (this.departmentForm.invalid) return;

    const data = this.departmentForm.value;

    if (this.isEdit && this.departmentId) {
      this.departmentService.updateDepartment({ ...data, departmentId: this.departmentId }).subscribe({
        next: () => {
          alert('Updated successfully');
          this.router.navigate(['/departments']);
        },
        error: () => alert('Update failed'),
      });
    } else {
      this.departmentService.addDepartment(data).subscribe({
        next: () => {
          alert('Created successfully');
          this.router.navigate(['/departments']);
        },
        error: () => alert('Create failed'),
      });
    }
  }
}
