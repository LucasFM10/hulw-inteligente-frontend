import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AdminAuthService, UsuarioAtual } from './admin-auth.service';
import { CONFIG } from './constants';
import { vi } from 'vitest';

describe('AdminAuthService local', () => {
  let service: AdminAuthService;
  let http: HttpTestingController;

  const usuario: UsuarioAtual = {
    id: 'user-1', nome: 'Admin', email: 'admin@tests.invalid', ativo: true,
    papel: 'ADMINISTRADOR_GLOBAL', especialidades: [], troca_senha_obrigatoria: true,
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    service = TestBed.inject(AdminAuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { http.verify(); localStorage.clear(); });

  it('autentica e armazena apenas o token retornado pelo backend', () => {
    service.login({ email: usuario.email, password: 'senha-segura' }).subscribe();
    const req = http.expectOne(`${CONFIG.API_URL}/api/admin/login`);
    expect(req.request.method).toBe('POST');
    req.flush({ access_token: 'jwt-local', token_type: 'bearer', user_id: usuario.id, email: usuario.email });
    expect(service.getToken()).toBe('jwt-local');
  });

  it('carrega identidade, papel e troca obrigatoria pelo endpoint me', () => {
    service.loadCurrentUser().subscribe((atual) => expect(atual).toEqual(usuario));
    http.expectOne(`${CONFIG.API_URL}/api/admin/me`).flush(usuario);
    expect(service.isGlobalAdmin()).toBe(true);
  });

  it('troca senha pelo backend e atualiza o estado local', () => {
    service.loadCurrentUser().subscribe();
    http.expectOne(`${CONFIG.API_URL}/api/admin/me`).flush(usuario);
    service.changePassword('senha-antiga', 'senha-nova-segura').subscribe();
    const req = http.expectOne(`${CONFIG.API_URL}/api/admin/me/password`);
    expect(req.request.body).toEqual({ senha_atual: 'senha-antiga', nova_senha: 'senha-nova-segura' });
    req.flush(null);
    expect(service.currentUser?.troca_senha_obrigatoria).toBe(false);
  });

  it('logout remove a sessao e redireciona', () => {
    localStorage.setItem('admin_access_token', 'jwt');
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    service.logout();
    expect(service.getToken()).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
