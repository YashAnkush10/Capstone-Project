import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { AttendanceService } from '../../../core/services/attendance.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/toast.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [FormsModule, DatePipe, DecimalPipe],
  templateUrl: './attendance.html',
  styleUrl: './attendance.css',
})
export class Attendance implements OnInit {
  attendanceList: any[] = [];
  isLoading = false;
  isChecking = false;

  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();
  monthlyAttendance: any[] = [];
  monthlyLoading = false;

  constructor(
    private attendanceService: AttendanceService,
    private authService: AuthService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadAttendance();
    this.loadMonthlyAttendance();
  }

  loadAttendance() {
    this.isLoading = true;
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    const empId = this.authService.getCurrentEmpId();

    this.attendanceService.getMonthly(empId, month, year).subscribe({
      next: (data) => {
        this.attendanceList = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.toastService.error('Failed to load attendance');
        this.cdr.detectChanges();
      },
    });
  }

  loadMonthlyAttendance() {
    this.monthlyLoading = true;
    this.attendanceService.getMonthly(this.authService.getCurrentEmpId(), this.selectedMonth, this.selectedYear)
      .subscribe({
        next: (res) => {
          this.monthlyAttendance = res;
          this.monthlyLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.monthlyLoading = false;
          this.toastService.error('Failed to load monthly attendance');
        }
      });
  }

  checkIn() {
    this.isChecking = true;
    this.attendanceService.checkIn(this.authService.getCurrentEmpId()).subscribe({
      next: (res) => {
        this.isChecking = false;
        this.toastService.success(res.message || 'Checked in successfully');
        this.loadAttendance();
      },
      error: (err) => {
        this.isChecking = false;
        this.toastService.error(err.error?.message || 'Check-in failed');
        this.cdr.detectChanges();
      },
    });
  }

  checkOut() {
    this.isChecking = true;
    this.attendanceService.checkOut(this.authService.getCurrentEmpId()).subscribe({
      next: (res) => {
        this.isChecking = false;
        this.toastService.success(res.message + (res.totalHours ? ` (${res.totalHours}h)` : ''));
        this.loadAttendance();
      },
      error: (err) => {
        this.isChecking = false;
        this.toastService.error(err.error?.message || 'Check-out failed');
        this.cdr.detectChanges();
      },
    });
  }
}
