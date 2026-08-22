import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AdminAuthService } from './admin-auth.service';

export const adminAuthGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  return auth.loadCurrentUser().pipe(
    map((usuario) => {
      if (usuario.troca_senha_obrigatoria && state.url !== '/admin/alterar-senha') {
        return router.createUrlTree(['/admin/alterar-senha']);
      }
      return true;
    }),
    catchError(() => {
      auth.logout();
      return of(router.createUrlTree(['/login']));
    })
  );
};

export const adminGlobalGuard: CanActivateFn = () => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);
  return auth.loadCurrentUser().pipe(
    map((usuario) => usuario.papel === 'ADMINISTRADOR_GLOBAL'
      ? true
      : router.createUrlTree(['/admin'])),
    catchError(() => of(router.createUrlTree(['/login'])))
  );
};
