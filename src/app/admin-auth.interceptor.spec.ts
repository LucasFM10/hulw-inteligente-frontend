import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors, HttpClient, HttpHeaders } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { adminAuthInterceptor } from './admin-auth.interceptor';
import { AdminAuthService } from './admin-auth.service';
import { CONFIG } from './constants';

describe('adminAuthInterceptor', () => {
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([adminAuthInterceptor])),
        provideHttpClientTesting(),
        AdminAuthService,
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);

    // Garante que o localStorage esteja limpo antes de cada teste
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('1. deve anexar Authorization header para requisições a /admin/equipamentos', () => {
    localStorage.setItem('admin_access_token', 'fake-jwt-token');

    httpClient.get(`${CONFIG.API_URL}/admin/equipamentos`).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-jwt-token');
    req.flush([]);
  });

  it('2. deve anexar Authorization header para requisições a /admin/materiais', () => {
    localStorage.setItem('admin_access_token', 'fake-jwt-token');

    httpClient.get(`${CONFIG.API_URL}/admin/materiais`).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-jwt-token');
    req.flush([]);
  });

  it('3. deve anexar Authorization header para requisições a /admin/opme', () => {
    localStorage.setItem('admin_access_token', 'fake-jwt-token');

    httpClient.get(`${CONFIG.API_URL}/admin/opme`).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-jwt-token');
    req.flush([]);
  });

  it('4. deve anexar Authorization header para requisições a /admin/salas-cirurgicas', () => {
    localStorage.setItem('admin_access_token', 'fake-jwt-token');

    httpClient.get(`${CONFIG.API_URL}/admin/salas-cirurgicas`).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-jwt-token');
    req.flush([]);
  });

  it('5. não deve anexar Authorization header para requisições públicas (ex: /fila/lote-busca-ativa)', () => {
    localStorage.setItem('admin_access_token', 'fake-jwt-token');

    httpClient.get(`${CONFIG.API_URL}/fila/lote-busca-ativa`).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/fila/lote-busca-ativa`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('6. não deve anexar Authorization header para URLs externas', () => {
    localStorage.setItem('admin_access_token', 'fake-jwt-token');

    httpClient.get('https://api.external.com/admin/test').subscribe();

    const req = httpMock.expectOne('https://api.external.com/admin/test');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('7. não deve produzir header inválido se não houver sessão/token', () => {
    localStorage.removeItem('admin_access_token');

    httpClient.get(`${CONFIG.API_URL}/admin/equipamentos`).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('8 & 9. deve utilizar prefixo Bearer e não duplicar o prefixo se já fornecido', () => {
    localStorage.setItem('admin_access_token', 'Bearer token-com-bearer');

    httpClient.get(`${CONFIG.API_URL}/admin/equipamentos`).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-com-bearer');
    req.flush([]);
  });

  it('10. deve preservar headers anteriores enviados na requisição', () => {
    localStorage.setItem('admin_access_token', 'fake-jwt-token');

    const headers = new HttpHeaders({ 'X-Custom-Header': 'CustomValue' });
    httpClient.get(`${CONFIG.API_URL}/admin/equipamentos`, { headers }).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.headers.get('X-Custom-Header')).toBe('CustomValue');
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-jwt-token');
    req.flush([]);
  });
});
