import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CONFIG } from '../constants';
import { OtimizacaoService } from './otimizacao.service';

describe('OtimizacaoService', () => {
  let service: OtimizacaoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OtimizacaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve chamar o endpoint de geracao de proposta', () => {
    const payload = {
      periodo_inicio: '2026-08-10',
      periodo_fim: '2026-08-14',
      especialidade_id: null,
      limite_tempo_segundos: 30,
      confirmar_geracao: true,
    };

    service.gerarProposta(payload).subscribe((resposta) => {
      expect(resposta.proposta_id).toBe('prop-1');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/api/admin/otimizacao/propostas/gerar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({
      execucao_id: 'exec-1',
      proposta_id: 'prop-1',
      versao_id: 'versao-1',
      status: 'VIAVEL',
      solucao_encontrada: true,
      quantidade_total_demandas: 2,
      quantidade_alocada: 1,
      quantidade_nao_alocada: 1,
      total_conflitos: 0,
      metricas_json: {},
      idempotente: false,
      mensagem: 'Gerada',
    });
  });

  it('deve consultar a proposta para analise', () => {
    service.obterProposta('prop-1').subscribe((proposta) => {
      expect(proposta.id).toBe('prop-1');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/api/admin/otimizacao/propostas/prop-1`);
    expect(req.request.method).toBe('GET');
    req.flush({
      id: 'prop-1',
      execucao_otimizacao_id: 'exec-1',
      periodo_inicio: '2026-08-10',
      periodo_fim: '2026-08-14',
      status: 'GERADA',
      versao: 1,
      quantidade_total_demandas: 0,
      quantidade_alocada: 0,
      quantidade_nao_alocada: 0,
      total_conflitos: 0,
      metricas_json: {},
      created_at: '2026-08-04T15:00:00Z',
      updated_at: '2026-08-04T15:00:00Z',
      execucao: {
        id: 'exec-1',
        status: 'VIAVEL',
        solucao_encontrada: true,
        versao_contrato: '1.0',
        versao_algoritmo: 'CP-SAT-MVP',
        iniciado_em: '2026-08-04T15:00:00Z',
        parametros_json: {},
        pesos_json: {},
      },
      itens: [],
      demandas_nao_alocadas: [],
      conflitos: [],
      versoes: [],
    });
  });
});
