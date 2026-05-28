import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import Chart from 'chart.js/auto';
import { DashboardService } from '../../../core/services/dashboard.service';
import { AttendanceService } from '../../../core/services/attendance.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('attendanceChart') chartCanvas!: ElementRef;

  summary: any;
  leaveStats: any;
  loading = true;
  lastUpdated: Date | null = null;

  chartLabels: string[] = [];
  chartData: number[] = [];
  chart: Chart | null = null;

  constructor(
    private dashboardService: DashboardService,
    private attendanceService: AttendanceService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadDashboard();
  }

  ngAfterViewInit() {
    if (this.chartLabels.length > 0) {
      this.createChart();
    }
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  loadDashboard() {
    this.loading = true;

    combineLatest([
      this.dashboardService.getSummary(),
      this.dashboardService.getLeaveStats()
    ]).subscribe({
      next: ([summaryRes, leaveRes]) => {
        this.summary = summaryRes;
        this.leaveStats = leaveRes;
        this.lastUpdated = new Date();
        this.loading = false;
        this.cdr.detectChanges();
        this.loadAttendanceChart();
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
        const last7Days = [];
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

        this.chartLabels = last7Days.map(x => x.label);
        this.chartData = last7Days.map(x => x.hours);
        this.cdr.detectChanges();
        this.createChart();
      },
      error: () => {
        this.chartLabels = [];
        this.chartData = [];
        this.cdr.detectChanges();
      }
    });
  }

  createChart() {
    this.chart?.destroy();

    if (!this.chartCanvas) return;

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.chartLabels,
        datasets: [{
          label: 'Total Hours',
          data: this.chartData,
          borderColor: '#0d6efd',
          backgroundColor: 'rgba(13, 110, 253, 0.1)',
          fill: true,
          tension: 0.3,
          pointBackgroundColor: '#0d6efd',
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: 'Last 7 Days Attendance'
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Hours' }
          },
          x: {
            title: { display: true, text: 'Date' }
          }
        }
      }
    });
  }

  refresh() {
    this.loadDashboard();
  }

  navigateTo(path: string) {
    this.router.navigate([path]);
  }
}
