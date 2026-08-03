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
});
