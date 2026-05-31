import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import Chart from 'chart.js/auto';
import { DashboardService } from '../../../core/services/dashboard.service';
import { AttendanceService } from '../../../core/services/attendance.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { DepartmentService } from '../../../core/services/department.service';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('attendanceChart') attendanceCanvas!: ElementRef;
  @ViewChild('deptChart') deptCanvas!: ElementRef;

  summary: any;
  leaveStats: any;
  loading = true;
  refreshing = false;
  lastUpdated: Date | null = null;

  attendanceChartInst: Chart | null = null;
  deptChartInst: Chart | null = null;

  deptLabels: string[] = [];
  deptCounts: number[] = [];
  myProjects: any[] = [];

  constructor(
    private dashboardService: DashboardService,
    private attendanceService: AttendanceService,
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private projectService: ProjectService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadDashboard();
  }

  ngAfterViewInit() {
    if (!this.loading && this.attendanceCanvas) {
      this.createCharts();
    }
  }

  ngOnDestroy() {
    this.attendanceChartInst?.destroy();
    this.deptChartInst?.destroy();
  }

  loadDashboard() {
    this.loading = true;

    combineLatest([
      this.dashboardService.getSummary(),
      this.dashboardService.getLeaveStats(),
    ]).subscribe({
      next: ([summaryRes, leaveRes]) => {
        this.summary = summaryRes;
        this.leaveStats = leaveRes;
        this.lastUpdated = new Date();
        this.loading = false;
        this.cdr.detectChanges();
        this.loadAttendanceChart();
        if (!this.authService.isEmployee()) {
          this.loadDeptData();
        } else {
          this.loadMyProjects();
        }
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadAttendanceChart() {
    this.attendanceService.getLast7Days().subscribe({
      next: (data) => {
        const last7Days: { label: string; hours: number }[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);

          const dateStr = d.toISOString().split('T')[0];
          const existing = data.find((x: any) =>
            new Date(x.date).toISOString().split('T')[0] === dateStr
          );

          last7Days.push({
            label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            hours: existing ? existing.totalHours : 0
          });
        }

        this.attendanceChartInst?.destroy();
        this.cdr.detectChanges();
        this.cdr.detectChanges();

        setTimeout(() => {
          if (this.attendanceCanvas) {
            const ctx = this.attendanceCanvas.nativeElement.getContext('2d');
            if (!ctx) return;
            this.attendanceChartInst = new Chart(ctx, {
              type: 'line',
              data: {
                labels: last7Days.map(x => x.label),
                datasets: [{
                  label: 'Hours',
                  data: last7Days.map(x => x.hours),
                  borderColor: '#4a7cf7',
                  backgroundColor: 'rgba(74, 124, 247, 0.08)',
                  fill: true,
                  tension: 0.4,
                  pointBackgroundColor: '#4a7cf7',
                  pointBorderColor: '#fff',
                  pointBorderWidth: 2,
                  pointRadius: 4,
                  pointHoverRadius: 6,
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.04)' },
                    ticks: { font: { size: 11 } }
                  },
                  x: {
                    grid: { display: false },
                    ticks: { font: { size: 11 } }
                  }
                }
              }
            });
          }
        });
      },
      error: () => {}
    });
  }

  loadDeptData() {
    combineLatest([
      this.employeeService.getAll(),
      this.departmentService.getDepartments(),
    ]).subscribe({
      next: ([employees, depts]) => {
        const deptMap = new Map<number, string>();
        (depts as any[]).forEach((d: any) => deptMap.set(d.departmentId, d.departmentName));

        const countMap = new Map<string, number>();
        (employees as any[]).forEach((e: any) => {
          const name = deptMap.get(e.departmentId) || `Dept #${e.departmentId}`;
          countMap.set(name, (countMap.get(name) || 0) + 1);
        });

        this.deptLabels = Array.from(countMap.keys());
        this.deptCounts = Array.from(countMap.values());
        this.cdr.detectChanges();

        setTimeout(() => this.createDeptChart());
      },
      error: () => {}
    });
  }

  loadMyProjects() {
    this.projectService.getMyProjects().subscribe({
      next: (res) => {
        this.myProjects = res;
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  createDeptChart() {
    if (!this.deptCanvas) return;
    const ctx = this.deptCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const colors = ['#4a7cf7', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#f97316', '#ec4899'];

    this.deptChartInst = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.deptLabels,
        datasets: [{
          label: 'Employees',
          data: this.deptCounts,
          backgroundColor: this.deptLabels.map((_, i) => colors[i % colors.length] + '33'),
          borderColor: this.deptLabels.map((_, i) => colors[i % colors.length]),
          borderWidth: 2,
          borderRadius: 4,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.04)' },
            ticks: {
              stepSize: 1,
              font: { size: 11 }
            }
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } }
          }
        }
      }
    });
  }

  createCharts() {
    this.createDeptChart();
  }

  refresh() {
    this.refreshing = true;
    this.loadDashboard();
    setTimeout(() => this.refreshing = false, 1000);
  }

  navigateTo(path: string) {
    this.router.navigate([path]);
  }
}
