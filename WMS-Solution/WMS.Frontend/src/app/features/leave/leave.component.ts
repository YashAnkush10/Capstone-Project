import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { LeaveService } from '../../core/services/leave.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-leave',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './leave.component.html',
  styleUrls: ['./leave.component.css'],
})
export class LeaveComponent implements OnInit {
  fromDate = '';
  toDate = '';
  reason = '';
  leaves: any[] = [];
  loading = false;
  isLoading = false;
  role: number = 0;
  error = '';
  successMessage = '';
  actionLoading: { [key: number]: boolean } = {};

  constructor(
    private leaveService: LeaveService,
    private authService: AuthService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.role = this.authService.getRole();
    this.loadLeaves();
  }

  loadLeaves() {
    this.loading = true;
    const empId = this.role === 3 ? this.authService.getCurrentEmpId() : undefined;
    this.leaveService.getAllLeaves(empId).subscribe({
      next: (res) => {
        this.leaves = [...res];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.toastService.error('Failed to load leaves');
      },
    });
  }

  isFormInvalid(): boolean {
    if (!this.fromDate || !this.toDate || !this.reason) return true;
    if (this.toDate < this.fromDate) return true;
    return false;
  }

  applyLeave() {
    if (this.isFormInvalid()) return;

    this.isLoading = true;
    this.error = '';
    this.successMessage = '';

    this.leaveService
      .applyLeave({
        empId: this.authService.getCurrentEmpId(),
        fromDate: this.fromDate,
        toDate: this.toDate,
        reason: this.reason,
      })
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.fromDate = '';
          this.toDate = '';
          this.reason = '';
          this.toastService.success('Leave applied successfully');
          this.loadLeaves();
        },
        error: () => {
          this.error = 'Failed to apply leave. Please try again.';
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  approveLeave(id: number) {
    this.actionLoading[id] = true;
    this.error = '';
    this.successMessage = '';

    this.leaveService.approveLeave(id).subscribe({
      next: () => {
        this.actionLoading[id] = false;
        this.toastService.success('Leave approved successfully');
        this.loadLeaves();
      },
      error: () => {
        this.actionLoading[id] = false;
        this.error = 'Action failed. Please try again.';
        this.cdr.detectChanges();
      },
    });
  }

  rejectLeave(id: number) {
    this.actionLoading[id] = true;
    this.error = '';
    this.successMessage = '';

    this.leaveService.rejectLeave(id).subscribe({
      next: () => {
        this.actionLoading[id] = false;
        this.toastService.success('Leave rejected successfully');
        this.loadLeaves();
      },
      error: () => {
        this.actionLoading[id] = false;
        this.error = 'Action failed. Please try again.';
        this.cdr.detectChanges();
      },
    });
  }

  cancelLeave(id: number) {
    if (!confirm('Are you sure you want to cancel this leave?')) return;

    this.leaveService.cancelLeave(id).subscribe({
      next: () => {
        this.toastService.success('Leave cancelled successfully');
        this.leaves = this.leaves.map(l =>
          l.leaveId === id ? { ...l, status: 'Cancelled' } : l
        );
        this.loadLeaves();
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.error('Failed to cancel leave');
      },
    });
  }
}
