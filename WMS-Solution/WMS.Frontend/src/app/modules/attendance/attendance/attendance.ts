import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf, NgFor, DatePipe, DecimalPipe } from '@angular/common';
import { AttendanceService } from '../../../core/services/attendance.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [FormsModule, NgIf, NgFor, DatePipe, DecimalPipe],
  templateUrl: './attendance.html',
  styleUrl: './attendance.css',
})
export class Attendance implements OnInit {
  attendanceList: any[] = [];
  isLoading = true;

  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();
  monthlyAttendance: any[] = [];

  constructor(
    private attendanceService: AttendanceService,
    private authService: AuthService,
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
      error: (err) => {
        console.error('Error loading attendance:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  loadMonthlyAttendance() {
    this.attendanceService.getMonthly(this.authService.getCurrentEmpId(), this.selectedMonth, this.selectedYear)
      .subscribe({
        next: (res) => {
          this.monthlyAttendance = res;
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err)
      });
  }

  checkIn() {
    this.isLoading = true;
    this.attendanceService.checkIn(this.authService.getCurrentEmpId()).subscribe({
      next: (res) => {
        alert(res.message);
        this.loadAttendance();
      },
      error: (err) => {
        this.isLoading = false;
        this.cdr.detectChanges();
        alert(err.error?.message || 'Check-in failed');
      },
    });
  }

  checkOut() {
    this.isLoading = true;
    this.attendanceService.checkOut(this.authService.getCurrentEmpId()).subscribe({
      next: (res) => {
        alert(res.message + ' | Hours: ' + res.totalHours);
        this.loadAttendance();
      },
      error: (err) => {
        this.isLoading = false;
        this.cdr.detectChanges();
        alert(err.error?.message || 'Check-out failed');
      },
    });
  }
}
