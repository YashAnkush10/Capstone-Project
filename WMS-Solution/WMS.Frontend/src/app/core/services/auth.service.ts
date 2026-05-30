import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl + '/Auth';
  private tokenKey = 'auth_token';

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/login?username=${username}&password=${password}`,
      {}
    ).pipe(
      tap(response => {
        const token = response.token;
        if (token) {
          localStorage.setItem(this.tokenKey, token);
        }
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private empIdKey = 'current_emp_id';

  setCurrentEmpId(id: number): void {
    localStorage.setItem(this.empIdKey, id.toString());
  }

  getCurrentEmpId(): number {
    const val = localStorage.getItem(this.empIdKey);
    return val ? parseInt(val, 10) : 1;
  }

  register(username: string, password: string, roleId: number, employeeId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, {
      username,
      password,
      roleId,
      employeeId
    });
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.empIdKey);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): number {
    const token = localStorage.getItem('auth_token');
    if (!token) return 0;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));

      console.log('FULL JWT PAYLOAD:', payload);

      const role =
        payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

      console.log('Extracted Role:', role);

      return Number(role);
    } catch (e) {
      console.error('Token parse error:', e);
      return 0;
    }
  }
}
