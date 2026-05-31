import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const token = localStorage.getItem('auth_token');

  if (!token) {
    return router.parseUrl('/login');
  }

  const allowedRoles = route.data?.['roles'] as number[] | undefined;
  if (allowedRoles?.length) {
    const userRole = authService.getRole();
    if (!allowedRoles.includes(userRole)) {
      return router.parseUrl('/dashboard');
    }
  }

  return true;
};
