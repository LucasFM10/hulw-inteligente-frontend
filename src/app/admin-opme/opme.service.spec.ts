import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { OPMEService } from './opme.service';
import { OPME, OPMECreate, OPMEUpdate } from './opme';
import { CONFIG } from '../constants';

describe('OPMEService', () => {
  let service: OPMEService;
  let httpMock: HttpTestingController;

  const mockOPME: OPME = {
    id: 'opme-uuid-1',
    nome: 'Stent Coronariano',
    codigo: 'OPM-01',
    descricao: 'Stent farmacológico revestido',
    categoria: 'Hemodinâmica',
    fabricante: 'Boston Scientific',
    modelo: 'NC Emerald',
    registro_anvisa: '10345678901',
    ativo: true,
    disponivel: true,
    motivo_indisponibilidade: null,
    created_at: '2026-08-01T12:00:00Z',
    updated_at: '2026-08-01T12:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        OPMEService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(OPMEService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve listar itens via GET /admin/opme', () => {
    service.listarItens().subscribe((data) => {
      expect(data.length).toBe(1);
      expect(data[0]).toEqual(mockOPME);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    expect(req.request.method).toBe('GET');
    req.flush([mockOPME]);
  });

  it('deve buscar item por ID via GET /admin/opme/:id', () => {
    service.buscarItem('opme-uuid-1').subscribe((data) => {
      expect(data).toEqual(mockOPME);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme/opme-uuid-1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockOPME);
  });

  it('deve criar item via POST /admin/opme sem enviar campos de auditoria', () => {
    const payload: OPMECreate = {
      nome: 'Prótese de Quadril',
      categoria: 'Ortopedia',
      registro_anvisa: '80012345678',
    };

    service.criarItem(payload).subscribe((data) => {
      expect(data).toEqual(mockOPME);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    expect(req.request.body.id).toBeUndefined();
    expect(req.request.body.created_at).toBeUndefined();
    expect(req.request.body.updated_at).toBeUndefined();
    req.flush(mockOPME);
  });

  it('deve atualizar item via PATCH /admin/opme/:id', () => {
    const payload: OPMEUpdate = {
      categoria: 'Nova Ortopedia',
      fabricante: 'Novo Fabricante',
    };

    service.atualizarItem('opme-uuid-1', payload).subscribe((data) => {
      expect(data.categoria).toBe('Nova Ortopedia');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme/opme-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...mockOPME, categoria: 'Nova Ortopedia' });
  });

  it('deve desativar item via DELETE /admin/opme/:id', () => {
    service.desativarItem('opme-uuid-1').subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme/opme-uuid-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('deve reativar item via PATCH /admin/opme/:id com { ativo: true }', () => {
    service.reativarItem('opme-uuid-1').subscribe((data) => {
      expect(data.ativo).toBe(true);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme/opme-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ ativo: true });
    req.flush({ ...mockOPME, ativo: true });
  });

  it('deve permitir criar itens com registro_anvisa repetido sem comportamentos especiais', () => {
    const payload1: OPMECreate = { nome: 'Item 1', registro_anvisa: '11111111111' };
    const payload2: OPMECreate = { nome: 'Item 2', registro_anvisa: '11111111111' };

    service.criarItem(payload1).subscribe();
    const req1 = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    expect(req1.request.body.registro_anvisa).toBe('11111111111');
    req1.flush({ ...mockOPME, id: '1', nome: 'Item 1', registro_anvisa: '11111111111' });

    service.criarItem(payload2).subscribe();
    const req2 = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    expect(req2.request.body.registro_anvisa).toBe('11111111111');
    req2.flush({ ...mockOPME, id: '2', nome: 'Item 2', registro_anvisa: '11111111111' });
  });
});
