import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@components/auth/auth.service';

export function permissionGuard(requiredPermissions: string[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const user = auth.getUser();

    if (!user) {
      router.navigate(['/login']);
      return false;
    }

    const hasPermission = user.permissions.some((p) =>
      requiredPermissions.includes(p)
    );

    if (!hasPermission) {
      router.navigate(['/painel/dashboard/home']);
      return false;
    }
    return true;
  };
}
