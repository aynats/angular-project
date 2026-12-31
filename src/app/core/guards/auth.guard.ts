import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from '../supabase.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const supabase = inject(SupabaseService);
  const router = inject(Router);

  if (await supabase.isLoggedIn()) {
    return true;
  }

 return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};
