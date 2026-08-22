import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { AdminAuthService, UsuarioAtual } from './admin-auth.service';
import { adminAuthGuard, adminGlobalGuard } from './admin-auth.guard';
import { vi } from 'vitest';

describe('guards administrativos locais', () => {
  const usuario: UsuarioAtual = {
    id: '1', nome: 'Revisor', email: 'r@tests.invalid', ativo: true,
    papel: 'REVISOR_ESPECIALIDADE', especialidades: [], troca_senha_obrigatoria: false,
  };
  let auth: { isAuthenticated: ReturnType<typeof vi.fn>; loadCurrentUser: ReturnType<typeof vi.fn>; logout: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    auth = { isAuthenticated: vi.fn(() => true), loadCurrentUser: vi.fn(() => of(usuario)), logout: vi.fn() };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AdminAuthService, useValue: auth }] });
  });

  const execute = async (guard: typeof adminAuthGuard, url: string) => {
    const result = TestBed.runInInjectionContext(() => guard({} as any, { url } as any));
    return result instanceof Observable ? firstValueFrom(result) : result;
  };

  it('redireciona sessao ausente para login', async () => {
    auth.isAuthenticated.mockReturnValue(false);
    const result = await execute(adminAuthGuard, '/admin');
    expect((result as UrlTree).toString()).toBe('/login');
  });

  it('obriga troca de senha antes de acessar o painel', async () => {
    auth.loadCurrentUser.mockReturnValue(of({ ...usuario, troca_senha_obrigatoria: true }));
    const result = await execute(adminAuthGuard, '/admin');
    expect((result as UrlTree).toString()).toBe('/admin/alterar-senha');
  });

  it('restringe gestao de usuarios ao administrador global', async () => {
    const result = await execute(adminGlobalGuard, '/admin/usuarios');
    expect((result as UrlTree).toString()).toBe('/admin');
    auth.loadCurrentUser.mockReturnValue(of({ ...usuario, papel: 'ADMINISTRADOR_GLOBAL' }));
    expect(await execute(adminGlobalGuard, '/admin/usuarios')).toBe(true);
  });

  it.each([401, 403])('encerra a sessao quando o backend responde %i', async (status) => {
    auth.loadCurrentUser.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));

    const result = await execute(adminAuthGuard, '/admin');

    expect(auth.logout).toHaveBeenCalledOnce();
    expect((result as UrlTree).toString()).toBe('/login');
  });
});
