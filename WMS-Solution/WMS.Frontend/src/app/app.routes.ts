import { Routes } from '@angular/router';
import { Login } from './modules/auth/login/login';
import { Register } from './modules/auth/register/register';
import { Dashboard } from './modules/dashboard/dashboard/dashboard';
import { EmployeeList } from './modules/employee/employee-list/employee-list';
import { EmployeeForm } from './modules/employee/employee-form/employee-form';
import { Attendance } from './modules/attendance/attendance/attendance';
import { LeaveComponent } from './features/leave/leave.component';
import { DepartmentList } from './modules/department/department-list/department-list';
import { DepartmentForm } from './modules/department/department-form/department-form';
import { Project } from './modules/project/project/project';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'employees', component: EmployeeList, canActivate: [authGuard] },
  { path: 'employees/add', component: EmployeeForm, canActivate: [authGuard] },
  { path: 'employees/edit/:id', component: EmployeeForm, canActivate: [authGuard] },
  { path: 'attendance', component: Attendance, canActivate: [authGuard] },
  { path: 'leave', component: LeaveComponent, canActivate: [authGuard] },
  { path: 'departments', component: DepartmentList, canActivate: [authGuard] },
  { path: 'departments/add', component: DepartmentForm, canActivate: [authGuard] },
  { path: 'departments/edit/:id', component: DepartmentForm, canActivate: [authGuard] },
  { path: 'projects', component: Project, canActivate: [authGuard] },
];
