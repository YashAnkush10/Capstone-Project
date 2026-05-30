import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private apiUrl = environment.apiUrl + '/department';

  constructor(private http: HttpClient) {}

  getDepartments(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  getById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  addDepartment(dept: any): Observable<any> {
    return this.http.post(this.apiUrl, dept, { responseType: 'text' });
  }

  updateDepartment(dept: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${dept.departmentId}`, dept, { responseType: 'text' });
  }

  deleteDepartment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }
}
