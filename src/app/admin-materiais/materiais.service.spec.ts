import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { MateriaisService } from './materiais.service';
import { Material, MaterialCreate, MaterialUpdate } from './material';
import { CONFIG } from '../constants';

describe('MateriaisService', () => {
  let service: MateriaisService;
  let httpMock: HttpTestingController;

  const mockMaterial: Material = {
    id: 'mat-uuid-1',
    nome: 'Fio Nylon 3-0',
    codigo: 'MAT-01',
    descricao: 'Fio de sutura monofilamento',
    categoria: 'Suturas',
    unidade_medida: 'UN',
    ativo: true,
    disponivel: true,
    motivo_indisponibilidade: null,
    created_at: '2026-08-01T12:00:00Z',
    updated_at: '2026-08-01T12:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MateriaisService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(MateriaisService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve listar materiais via GET /admin/materiais', () => {
    service.listarMateriais().subscribe((data) => {
      expect(data.length).toBe(1);
      expect(data[0]).toEqual(mockMaterial);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    expect(req.request.method).toBe('GET');
    req.flush([mockMaterial]);
  });

  it('deve buscar material por ID via GET /admin/materiais/:id', () => {
    service.buscarMaterial('mat-uuid-1').subscribe((data) => {
      expect(data).toEqual(mockMaterial);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais/mat-uuid-1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockMaterial);
  });

  it('deve criar material via POST /admin/materiais sem enviar campos de auditoria', () => {
    const payload: MaterialCreate = {
      nome: 'Gaze Estéril',
      categoria: 'Descartáveis',
    };

    service.criarMaterial(payload).subscribe((data) => {
      expect(data).toEqual(mockMaterial);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    expect(req.request.body.id).toBeUndefined();
    expect(req.request.body.created_at).toBeUndefined();
    expect(req.request.body.updated_at).toBeUndefined();
    req.flush(mockMaterial);
  });

  it('deve atualizar material via PATCH /admin/materiais/:id', () => {
    const payload: MaterialUpdate = {
      categoria: 'Nova Categoria',
    };

    service.atualizarMaterial('mat-uuid-1', payload).subscribe((data) => {
      expect(data.categoria).toBe('Nova Categoria');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais/mat-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...mockMaterial, categoria: 'Nova Categoria' });
  });

  it('deve desativar material via DELETE /admin/materiais/:id', () => {
    service.desativarMaterial('mat-uuid-1').subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais/mat-uuid-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('deve reativar material via PATCH /admin/materiais/:id com { ativo: true }', () => {
    service.reativarMaterial('mat-uuid-1').subscribe((data) => {
      expect(data.ativo).toBe(true);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais/mat-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ ativo: true });
    req.flush({ ...mockMaterial, ativo: true });
  });
});
