import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private apiUrl = environment.apiUrl + '/project';

  constructor(private http: HttpClient) {}

  getAll(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  create(project: any): Observable<any> {
    return this.http.post(this.apiUrl, project, { responseType: 'text' });
  }

  assignEmployee(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/assign?empId=${data.employeeId}&projectId=${data.projectId}`, null, { responseType: 'text' });
  }

  getAllocations(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/allocations`);
  }

  getClients(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiUrl + '/client');
  }

  getEmployees(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiUrl + '/employee');
  }

  getProjects(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiUrl + '/project');
  }

  getMyProjects(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiUrl + '/dashboard/my-projects');
  }

  updateProject(id: number, project: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, project, { responseType: 'text' });
  }

  deleteProject(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }
}
