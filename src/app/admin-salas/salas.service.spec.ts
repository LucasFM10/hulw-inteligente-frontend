import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { SalasService } from './salas.service';
import { SalaCirurgica, SalaCirurgicaCreate, SalaCirurgicaUpdate } from './sala';
import { CONFIG } from '../constants';

describe('SalasService', () => {
  let service: SalasService;
  let httpMock: HttpTestingController;

  const mockSala: SalaCirurgica = {
    id: 'sala-uuid-1',
    nome: 'Sala 01 Teste',
    codigo: 'SALA-01',
    descricao: 'Descrição sala 1',
    ativa: true,
    tipo_sala: 'Cirurgia Geral',
    bloco_cirurgico: 'Bloco A',
    andar: '1º Andar',
    capacidade_anestesia: 'Geral',
    especialidade_ids: ['esp-1'],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SalasService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('17. deve listar salas usando HTTP GET em /admin/salas-cirurgicas', () => {
    service.listarSalas().subscribe((salas) => {
      expect(salas.length).toBe(1);
      expect(salas[0].nome).toBe('Sala 01 Teste');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
    expect(req.request.method).toBe('GET');
    req.flush([mockSala]);
  });

  it('deve buscar sala por ID usando GET', () => {
    service.buscarSala('sala-uuid-1').subscribe((sala) => {
      expect(sala.id).toBe('sala-uuid-1');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas/sala-uuid-1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockSala);
  });

  it('7. deve criar sala usando POST com payload correto', () => {
    const payload: SalaCirurgicaCreate = {
      nome: 'Nova Sala',
      codigo: 'SALA-NOVA',
      tipo_sala: 'Ortopedia',
    };

    service.criarSala(payload).subscribe((sala) => {
      expect(sala.nome).toBe('Nova Sala');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...mockSala, nome: 'Nova Sala', codigo: 'SALA-NOVA' });
  });

  it('9. deve atualizar sala usando PATCH', () => {
    const payload: SalaCirurgicaUpdate = { tipo_sala: 'Cardiologia' };

    service.atualizarSala('sala-uuid-1', payload).subscribe((sala) => {
      expect(sala.tipo_sala).toBe('Cardiologia');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas/sala-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...mockSala, tipo_sala: 'Cardiologia' });
  });

  it('12. deve desativar sala usando DELETE', () => {
    service.desativarSala('sala-uuid-1').subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas/sala-uuid-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('13. deve reativar sala usando PATCH com ativa: true', () => {
    service.reativarSala('sala-uuid-1').subscribe((sala) => {
      expect(sala.ativa).toBe(true);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas/sala-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ ativa: true });
    req.flush({ ...mockSala, ativa: true });
  });
});
