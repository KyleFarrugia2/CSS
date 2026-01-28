import { inject } from '@angular/core';
import { CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const requiredPermission = route.data['permission'] as 'view' | 'add' | 'update' | 'delete';

  console.log('Role Guard Check:', {
    route: route.routeConfig?.path,
    requiredPermission,
    user: authService.getCurrentUser(),
    isAuthenticated: authService.isAuthenticated()
  });

  if (!requiredPermission) {
    console.log('No permission required, allowing access');
    return true;
  }

  const hasPermission = authService.hasPermission(requiredPermission);
  console.log('Permission check result:', hasPermission);
  
  if (!hasPermission) {
    console.warn('Access denied - User does not have required permission:', requiredPermission);
  }

  return hasPermission;
};






