import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AdminAuthService } from './admin-auth.service';
import { CONFIG } from './constants';

/**
 * Interceptor funcional que anexa o token JWT de administrador
 * no cabeçalho "Authorization: Bearer <token>" para todas as
 * requisições administrativas do backend (/admin ou /api/admin).
 *
 * Rotas de pacientes e domínios externos não são afetados.
 */
export const adminAuthInterceptor: HttpInterceptorFn = (req, next) => {
  // Ignora domínios externos (ex: Supabase, APIs de terceiros)
  if (req.url.startsWith('http://') || req.url.startsWith('https://')) {
    if (!req.url.startsWith(CONFIG.API_URL)) {
      return next(req);
    }
  }

  // Aplica apenas para rotas administrativas (/admin ou /api/admin)
  const isAdminRoute = req.url.includes('/admin') || req.url.includes('/api/admin');
  if (!isAdminRoute) {
    return next(req);
  }

  const authService = inject(AdminAuthService);
  const token = authService.getToken();

  if (!token || token.trim() === '') {
    return next(req);
  }

  // Formata o token garantindo o prefixo Bearer exatamente uma vez
  const authHeaderValue = token.startsWith('Bearer ') ? token : `Bearer ${token}`;

  const authReq = req.clone({
    headers: req.headers.set('Authorization', authHeaderValue),
  });

  return next(authReq);
};
