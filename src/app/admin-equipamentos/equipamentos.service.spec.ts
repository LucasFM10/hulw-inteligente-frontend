import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { EquipamentosService } from './equipamentos.service';
import { Equipamento, EquipamentoCreate, EquipamentoUpdate } from './equipamento';
import { CONFIG } from '../constants';

describe('EquipamentosService', () => {
  let service: EquipamentosService;
  let httpMock: HttpTestingController;

  const mockEquipamento: Equipamento = {
    id: 'eq-uuid-1',
    nome: 'Torre de Laparoscopia',
    codigo: 'EQ-01',
    descricao: 'Torre HD',
    categoria: 'Vídeocirurgia',
    marca: 'Stryker',
    modelo: '1588 AIM',
    numero_patrimonio: 'PAT-123',
    ativo: true,
    disponivel: true,
    motivo_indisponibilidade: null,
    created_at: '2026-07-31T12:00:00Z',
    updated_at: '2026-07-31T12:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EquipamentosService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(EquipamentosService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve listar equipamentos via GET /admin/equipamentos', () => {
    service.listarEquipamentos().subscribe((data) => {
      expect(data.length).toBe(1);
      expect(data[0]).toEqual(mockEquipamento);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.method).toBe('GET');
    req.flush([mockEquipamento]);
  });

  it('deve buscar equipamento por ID via GET /admin/equipamentos/:id', () => {
    service.buscarEquipamento('eq-uuid-1').subscribe((data) => {
      expect(data).toEqual(mockEquipamento);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos/eq-uuid-1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockEquipamento);
  });

  it('deve criar equipamento via POST /admin/equipamentos sem enviar campos de auditoria', () => {
    const payload: EquipamentoCreate = {
      nome: 'Bisturi Elétrico',
      marca: 'Wem',
    };

    service.criarEquipamento(payload).subscribe((data) => {
      expect(data).toEqual(mockEquipamento);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    expect(req.request.body.id).toBeUndefined();
    expect(req.request.body.created_at).toBeUndefined();
    expect(req.request.body.updated_at).toBeUndefined();
    req.flush(mockEquipamento);
  });

  it('deve atualizar equipamento via PATCH /admin/equipamentos/:id', () => {
    const payload: EquipamentoUpdate = {
      marca: 'Nova Marca',
    };

    service.atualizarEquipamento('eq-uuid-1', payload).subscribe((data) => {
      expect(data.marca).toBe('Nova Marca');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos/eq-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...mockEquipamento, marca: 'Nova Marca' });
  });

  it('deve desativar equipamento via DELETE /admin/equipamentos/:id', () => {
    service.desativarEquipamento('eq-uuid-1').subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos/eq-uuid-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('deve reativar equipamento via PATCH /admin/equipamentos/:id com { ativo: true }', () => {
    service.reativarEquipamento('eq-uuid-1').subscribe((data) => {
      expect(data.ativo).toBe(true);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos/eq-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ ativo: true });
    req.flush({ ...mockEquipamento, ativo: true });
  });
});
