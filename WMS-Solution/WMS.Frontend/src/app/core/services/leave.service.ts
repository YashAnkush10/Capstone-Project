import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LeaveService {
  private apiUrl = environment.apiUrl + '/leave';

  constructor(private http: HttpClient) {}

  applyLeave(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/apply`, data);
  }

  getAllLeaves(empId?: number): Observable<any[]> {
    const url = empId ? `${this.apiUrl}?empId=${empId}` : this.apiUrl;
    return this.http.get<any[]>(url);
  }

  approveLeave(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/approve/${id}`, null);
  }

  rejectLeave(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/reject/${id}`, null);
  }

  cancelLeave(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/cancel/${id}`, {});
  }
}
