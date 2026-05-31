import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { Register } from './modules/auth/register/register';
import { Dashboard } from './modules/dashboard/dashboard/dashboard';
import { EmployeesComponent } from './features/employees/employees.component';
import { EmployeeForm } from './modules/employee/employee-form/employee-form';
import { Attendance } from './modules/attendance/attendance/attendance';
import { LeaveComponent } from './features/leave/leave.component';
import { DepartmentList } from './modules/department/department-list/department-list';
import { DepartmentForm } from './modules/department/department-form/department-form';
import { Project } from './modules/project/project/project';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: LoginComponent, pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'employees', component: EmployeesComponent, canActivate: [authGuard], data: { roles: [1] } },
  { path: 'employees/add', component: EmployeeForm, canActivate: [authGuard], data: { roles: [1] } },
  { path: 'employees/edit/:id', component: EmployeeForm, canActivate: [authGuard], data: { roles: [1] } },
  { path: 'attendance', component: Attendance, canActivate: [authGuard] },
  { path: 'leave', component: LeaveComponent, canActivate: [authGuard] },
  { path: 'departments', component: DepartmentList, canActivate: [authGuard] },
  { path: 'departments/add', component: DepartmentForm, canActivate: [authGuard], data: { roles: [1] } },
  { path: 'departments/edit/:id', component: DepartmentForm, canActivate: [authGuard], data: { roles: [1] } },
  { path: 'projects', component: Project, canActivate: [authGuard], data: { roles: [1, 2] } },
];
