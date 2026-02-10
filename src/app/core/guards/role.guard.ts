import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  const requiredRole = route.data['role'] as string;
  const currentUser = authService.currentUser();

  if (!currentUser) {
    router.navigate(['/auth/login']);
    return false;
  }

  if (requiredRole && currentUser.role !== requiredRole) {
    toastService.error('Access denied. Admin privileges required.');
    router.navigate(['/feed']);
    return false;
  }

  return true;
};
