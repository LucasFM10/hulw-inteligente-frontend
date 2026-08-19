import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { AgendaService } from './agenda';
import { CONFIG } from '../constants';

describe('AgendaService', () => {
  let service: AgendaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AgendaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call POST /admin/sessoes/{sessao_id}/itens/{item_id}/desfecho with RegistrarDesfechoRequest payload', () => {
    const httpMock = TestBed.inject(HttpTestingController);
    service.registrarDesfecho('sessao-1', 'item-1', {
      status: 'REALIZADA',
      motivo: null,
      observacoes: 'Sucesso'
    }).subscribe();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/sessoes/sessao-1/itens/item-1/desfecho`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      status: 'REALIZADA',
      motivo: null,
      observacoes: 'Sucesso'
    });
    httpMock.verify();
  });

  it('uses the auditable adjustment API with mandatory justification', () => {
    const httpMock = TestBed.inject(HttpTestingController);
    service.reordenarItens('sessao-1', ['item-2', 'item-1'], 'Ajuste operacional').subscribe();
    const reorder = httpMock.expectOne(`${CONFIG.API_URL}/api/admin/agendas/sessoes/sessao-1/reordenar`);
    expect(reorder.request.method).toBe('POST');
    expect(reorder.request.body).toEqual({ item_ids: ['item-2', 'item-1'], justificativa: 'Ajuste operacional' });
    reorder.flush({ alteracao: {}, itens: [] });

    service.moverItem('item-1', 'sessao-2', 'Mudança de capacidade').subscribe();
    const move = httpMock.expectOne(`${CONFIG.API_URL}/api/admin/agendas/itens/item-1/mover`);
    expect(move.request.body).toEqual({ sessao_destino_id: 'sessao-2', justificativa: 'Mudança de capacidade' });
    move.flush({ alteracao: {}, itens: [] });
    httpMock.verify();
  });

  it('consolidates the whole agenda through the official endpoint', () => {
    const httpMock = TestBed.inject(HttpTestingController);
    service.consolidarAgenda('agenda-1').subscribe();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/api/admin/agendas/agenda-1/consolidar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush({ id: 'agenda-1', ano: 2026, mes: 9, status: 'CONSOLIDADA' });
    httpMock.verify();
  });
});
