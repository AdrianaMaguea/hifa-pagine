import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PocketBaseService } from '../services/pocketbase.service';

export const authGuard: CanActivateFn = () => {
  const pb     = inject(PocketBaseService);
  const router = inject(Router);

  if (pb.isAuthenticated()) return true;
  return router.createUrlTree(['/login']);
};
