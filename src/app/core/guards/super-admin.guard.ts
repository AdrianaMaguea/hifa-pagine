import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PocketBaseService } from '../services/pocketbase.service';

export const superAdminGuard: CanActivateFn = () => {
  const pb     = inject(PocketBaseService);
  const router = inject(Router);

  if (pb.isAdmin()) return true;

  // Redirige a login (no al marketplace) para no revelar la existencia del panel
  return router.createUrlTree(['/login']);
};
