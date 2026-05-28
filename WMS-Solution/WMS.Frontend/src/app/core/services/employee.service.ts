import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private apiUrl = 'http://localhost:5048/api/employee';

  constructor(private http: HttpClient) {}

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  getAvailable(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/available`);
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  addEmployee(emp: any): Observable<any> {
    console.log('API CALL DATA:', emp);
    return this.http.post(this.apiUrl, emp);
  }

  createEmployee(emp: any): Observable<any> {
    console.log('API CREATE DATA:', emp);
    return this.http.post(this.apiUrl, emp);
  }

  updateEmployee(emp: any): Observable<any> {
    console.log('API UPDATE DATA:', emp);
    return this.http.put(`${this.apiUrl}/${emp.employeeId}`, emp);
  }

  deleteEmployee(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getRoles(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:5048/api/role');
  }
}
