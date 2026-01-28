import { inject } from '@angular/core';
import { CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const requiredPermission = route.data['permission'] as 'view' | 'add' | 'update' | 'delete';

  if (!requiredPermission) {
    return true;
  }

  return authService.hasPermission(requiredPermission);
};

