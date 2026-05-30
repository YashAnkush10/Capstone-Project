import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private apiUrl = environment.apiUrl + '/attendance';

  constructor(private http: HttpClient) {}

  checkIn(empId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/check-in?empId=${empId}`, null);
  }

  checkOut(empId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/check-out?empId=${empId}`, null);
  }

  getMonthly(empId: number, month: number, year: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/monthly?empId=${empId}&month=${month}&year=${year}`);
  }

  getSummary(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/summary`);
  }

  getLast7Days(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/last7days`);
  }
}
