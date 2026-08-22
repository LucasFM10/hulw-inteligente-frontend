import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CONFIG } from '../constants';
import { UsuariosService } from './usuarios.service';

describe('UsuariosService', () => {
  let service: UsuariosService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(UsuariosService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('lista e cria usuarios locais', () => {
    service.listar().subscribe();
    const list = http.expectOne(`${CONFIG.API_URL}/api/admin/usuarios`);
    expect(list.request.method).toBe('GET');
    list.flush([]);

    const payload = { nome: 'Revisor', email: 'r@tests.invalid', senha_temporaria: 'senha-segura', papel: 'REVISOR_ESPECIALIDADE' as const, especialidade_ids: ['esp'], ativo: true };
    service.criar(payload).subscribe();
    const create = http.expectOne(`${CONFIG.API_URL}/api/admin/usuarios`);
    expect(create.request.method).toBe('POST');
    create.flush({});
  });

  it('edita e redefine senha temporaria', () => {
    service.editar('u1', { ativo: false }).subscribe();
    const edit = http.expectOne(`${CONFIG.API_URL}/api/admin/usuarios/u1`);
    expect(edit.request.method).toBe('PATCH');
    edit.flush({});
    service.resetarSenha('u1', 'nova-senha-segura').subscribe();
    const reset = http.expectOne(`${CONFIG.API_URL}/api/admin/usuarios/u1/resetar-senha`);
    expect(reset.request.body).toEqual({ senha_temporaria: 'nova-senha-segura' });
    reset.flush(null);
  });
});
