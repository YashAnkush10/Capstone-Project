import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl + '/Auth';
  private tokenKey = 'auth_token';
  private empIdKey = 'current_emp_id';

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string): Observable<any> {
    const params = new URLSearchParams({
      username: username.trim(),
      password,
    });

    return this.http.post<any>(
      `${this.apiUrl}/login?${params.toString()}`,
      {}
    ).pipe(
      tap(response => {
        const token = response.token ?? response.Token;
        if (token) {
          localStorage.setItem(this.tokenKey, token);
          return;
        }
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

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

  private decodeToken(): any | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }

  getRole(): number {
    const payload = this.decodeToken();
    if (!payload) return 0;
    return Number(payload['roleId']) || 0;
  }

  getRoleName(): string {
    const payload = this.decodeToken();
    if (!payload) return '';
    return payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || '';
  }

  isAdmin(): boolean {
    return this.getRole() === 1;
  }

  isManager(): boolean {
    return this.getRole() === 2;
  }

  isEmployee(): boolean {
    return this.getRole() === 3;
  }

  hasRole(roles: number[]): boolean {
    return roles.includes(this.getRole());
  }
}
