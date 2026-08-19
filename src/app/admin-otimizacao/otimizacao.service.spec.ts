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

  it('deve criar versao revisada com payload estruturado', () => {
    const payload = {
      versao_base_id: 'versao-1',
      justificativa_geral: 'Sala alterada por ajuste operacional registrado.',
      alteracoes: [{
        tipo_alteracao: 'ALTERAR_SALA' as const,
        item_proposta_id: 'item-1',
        sala_id: 'sala-2',
        justificativa: 'Sala alterada por ajuste operacional registrado.',
      }],
    };

    service.revisarProposta('prop-1', payload).subscribe((resposta) => {
      expect(resposta.nova_versao.numero_versao).toBe(2);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/api/admin/otimizacao/propostas/prop-1/versoes`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({
      proposta: {
        id: 'prop-1',
        execucao_otimizacao_id: 'exec-1',
        periodo_inicio: '2026-08-10',
        periodo_fim: '2026-08-14',
        status: 'EM_REVISAO',
        versao: 2,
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
      },
      versao_anterior: { id: 'versao-1', numero_versao: 1, origem: 'GERADA_OTIMIZADOR', eh_versao_corrente: false },
      nova_versao: { id: 'versao-2', numero_versao: 2, origem: 'REVISAO_MANUAL', eh_versao_corrente: true },
      alteracoes: [],
      conflitos_ativos: [],
      bloqueantes: 0,
      alertas: 0,
      status: 'EM_REVISAO',
    });
  });

  it('deve consultar comparacao de versoes', () => {
    service.compararVersoes('prop-1', 'v1', 'v2').subscribe((comparacao) => {
      expect(comparacao.total_diferencas).toBe(1);
    });

    const req = httpMock.expectOne((request) =>
      request.url === `${CONFIG.API_URL}/api/admin/otimizacao/propostas/prop-1/comparar`
      && request.params.get('versao_origem_id') === 'v1'
      && request.params.get('versao_destino_id') === 'v2',
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      proposta_id: 'prop-1',
      versao_origem: { id: 'v1', numero_versao: 1, origem: 'GERADA_OTIMIZADOR', eh_versao_corrente: false },
      versao_destino: { id: 'v2', numero_versao: 2, origem: 'REVISAO_MANUAL', eh_versao_corrente: true },
      total_diferencas: 1,
      diferencas: [],
      conflitos_ativos: [],
      bloqueantes: 0,
      alertas: 0,
    });
  });

  it('deve aprovar proposta sem aplica-la', () => {
    const payload = { versao_base_id: 'v2', alertas_aceitos: false };

    service.aprovarProposta('prop-1', payload).subscribe((resposta) => {
      expect(resposta.status).toBe('APROVADA');
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/api/admin/otimizacao/propostas/prop-1/aprovar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({
      aprovacao_id: 'aprov-1',
      proposta_id: 'prop-1',
      versao_id: 'v2',
      aprovada_por_id: 'revisor-1',
      aprovada_em: '2026-08-19T12:00:00Z',
      idempotente: false,
      status: 'APROVADA',
      mensagem: 'Aprovada',
    });
  });

  it('deve aplicar exatamente a versao aprovada', () => {
    const payload = { versao_aprovada_id: 'v2' };

    service.aplicarProposta('prop-1', payload).subscribe((resposta) => {
      expect(resposta.status).toBe('CONVERTIDA');
      expect(resposta.itens_agenda_ids).toEqual(['item-agenda-1']);
    });

    const req = httpMock.expectOne(`${CONFIG.API_URL}/api/admin/otimizacao/propostas/prop-1/aplicar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({
      proposta_id: 'prop-1',
      versao_aprovada_id: 'v2',
      aprovacao_id: 'aprov-1',
      agenda_ids: ['agenda-1'],
      sessao_ids: ['sessao-1'],
      itens_agenda_ids: ['item-agenda-1'],
      aplicado_por_id: 'aplicador-1',
      aplicado_em: '2026-08-19T12:30:00Z',
      idempotente: false,
      status: 'CONVERTIDA',
      mensagem: 'Aplicada',
    });
  });
});
