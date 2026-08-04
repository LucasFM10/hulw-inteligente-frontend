import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CONFIG } from '../constants';
import { filtrosVazios } from './mapa-filtros/mapa-filtros';
import { MapaCirurgicoService } from './mapa-cirurgico.service';

describe('MapaCirurgicoService', () => {
  let service: MapaCirurgicoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MapaCirurgicoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('consulta o mapa diario com data e filtros ativos', () => {
    service.consultar('diario', '2026-08-10', { ...filtrosVazios(), area: 'Bloco A', somente_alertas: true }).subscribe();
    const req = httpMock.expectOne(request => request.url === `${CONFIG.API_URL}/api/admin/mapa-cirurgico/diario`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('data')).toBe('2026-08-10');
    expect(req.request.params.get('area')).toBe('Bloco A');
    expect(req.request.params.get('somente_alertas')).toBe('true');
    req.flush({});
  });

  it('consulta o mapa semanal usando inicio', () => {
    service.consultar('semanal', '2026-08-10', filtrosVazios()).subscribe();
    const req = httpMock.expectOne(request => request.url.endsWith('/semanal'));
    expect(req.request.params.get('inicio')).toBe('2026-08-10');
    expect(req.request.params.has('data')).toBe(false);
    req.flush({});
  });

  it('consulta explicacao e Bate Mapa em endpoints separados', () => {
    service.obterExplicacao('item-1').subscribe();
    httpMock.expectOne(`${CONFIG.API_URL}/api/admin/mapa-cirurgico/itens/item-1/explicacao`).flush({});
    service.obterBateMapa('agenda-1').subscribe();
    httpMock.expectOne(`${CONFIG.API_URL}/api/admin/mapa-cirurgico/agendas/agenda-1/bate-mapa`).flush({});
  });

  it('exporta PDF com periodo, filtros e opcao de Bate Mapa', () => {
    service.exportar('pdf', '2026-08-10', '2026-08-16', { ...filtrosVazios(), sala_id: 'sala-1' }, true).subscribe();
    const req = httpMock.expectOne(request => request.url.endsWith('/exportar/pdf'));
    expect(req.request.responseType).toBe('blob');
    expect(req.request.params.get('inicio')).toBe('2026-08-10');
    expect(req.request.params.get('fim')).toBe('2026-08-16');
    expect(req.request.params.get('sala_id')).toBe('sala-1');
    expect(req.request.params.get('incluir_bate_mapa')).toBe('true');
    req.flush(new Blob(['pdf']));
  });

  it('exporta planilha sem enviar filtros vazios', () => {
    service.exportar('xlsx', '2026-08-10', '2026-08-10', filtrosVazios(), false).subscribe();
    const req = httpMock.expectOne(request => request.url.endsWith('/exportar/xlsx'));
    expect(req.request.params.has('area')).toBe(false);
    expect(req.request.params.get('incluir_bate_mapa')).toBe('false');
    req.flush(new Blob(['xlsx']));
  });
});
