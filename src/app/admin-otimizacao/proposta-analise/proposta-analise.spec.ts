import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AdminAuthService } from '../../admin-auth.service';
import { PropostaOtimizacaoDetalhe } from '../otimizacao.models';
import { OtimizacaoService } from '../otimizacao.service';
import { PropostaAnalise } from './proposta-analise';

const propostaMock: PropostaOtimizacaoDetalhe = {
  id: 'prop-1',
  execucao_otimizacao_id: 'exec-1',
  periodo_inicio: '2026-08-10',
  periodo_fim: '2026-08-14',
  status: 'GERADA',
  versao: 1,
  escore_total: 123.4,
  quantidade_total_demandas: 2,
  quantidade_alocada: 1,
  quantidade_nao_alocada: 1,
  total_conflitos: 0,
  metricas_json: { total_demandas: 2, taxa_ocupacao_salas_percentual: 50 },
  resumo_tecnico: 'Solver CP-SAT MVP',
  created_at: '2026-08-04T15:00:00Z',
  updated_at: '2026-08-04T15:00:00Z',
  execucao: {
    id: 'exec-1',
    status: 'VIAVEL',
    solucao_encontrada: true,
    versao_contrato: '1.0',
    versao_algoritmo: 'CP-SAT-MVP',
    iniciado_em: '2026-08-04T15:00:00Z',
    duracao_segundos: 1.2,
    parametros_json: {},
    pesos_json: {},
  },
  itens: [
    {
      id: 'item-1',
      entrada_fila_id: 'dem-1',
      demanda_rotulo: 'DEMANDA-00000001',
      procedimento: 'Colecistectomia',
      especialidade: 'Cirurgia Geral',
      prioridade: 'ONC',
      medida_judicial: false,
      tempo_espera_dias: 20,
      sala_id: 'sala-1',
      sala_nome: 'Sala 01',
      sala_codigo: 'S01',
      data: '2026-08-10',
      turno: 'MANHA',
      horario_inicio: '08:00:00',
      horario_fim: '09:30:00',
      ordem: 1,
      duracao_minutos: 90,
      cirurgiao_principal_id: 'prof-1',
      cirurgiao_principal_nome: 'Cirurgiao',
      equipamentos_utilizados_ids: [],
      explicacoes: [{ tipo: 'restricao_dura', categoria: 'alocacao_valida', texto: 'Alocacao valida.' }],
    },
  ],
  demandas_nao_alocadas: [
    {
      id: 'nao-1',
      entrada_fila_id: 'dem-2',
      demanda_rotulo: 'DEMANDA-00000002',
      procedimento: 'Herniorrafia',
      especialidade: 'Cirurgia Geral',
      prioridade: 'SEM',
      medida_judicial: false,
      tempo_espera_dias: 10,
      motivo: 'CAPACIDADE_INSUFICIENTE',
      detalhe: 'Sem janela disponivel.',
      prioridade_considerada: 1,
      explicacoes: [{ tipo: 'restricao_dura', categoria: 'bloqueio_alocacao', texto: 'Sem janela disponivel.' }],
    },
  ],
  conflitos: [],
  versoes: [
    {
      id: 'versao-1',
      numero_versao: 1,
      origem: 'GERADA_OTIMIZADOR',
      criada_por_id: 'solver',
      criada_em: '2026-08-04T15:00:00Z',
      justificativa_geral: 'Versao inicial gerada pelo motor.',
      eh_versao_corrente: true,
    },
  ],
};

describe('PropostaAnalise', () => {
  let fixture: ComponentFixture<PropostaAnalise>;
  let component: PropostaAnalise;
  let serviceMock: {
    obterProposta: ReturnType<typeof vi.fn>;
    listarSalas: ReturnType<typeof vi.fn>;
    listarProfissionais: ReturnType<typeof vi.fn>;
    revisarProposta: ReturnType<typeof vi.fn>;
    aprovarConverterProposta: ReturnType<typeof vi.fn>;
    compararVersoes: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    serviceMock = {
      obterProposta: vi.fn().mockReturnValue(of(propostaMock)),
      listarSalas: vi.fn().mockReturnValue(of([{ id: 'sala-1', nome: 'Sala 01', codigo: 'S01', ativa: true }])),
      listarProfissionais: vi.fn().mockReturnValue(of([{ id: 'prof-1', nome: 'Cirurgiao', matricula: 'M1' }])),
      revisarProposta: vi.fn(),
      aprovarConverterProposta: vi.fn(),
      compararVersoes: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [PropostaAnalise],
      providers: [
        provideRouter([]),
        { provide: OtimizacaoService, useValue: serviceMock },
        { provide: AdminAuthService, useValue: { logout: vi.fn() } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ propostaId: 'prop-1' }) } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PropostaAnalise);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve renderizar proposta semanal por sala com rotulos anonimos', () => {
    expect(component).toBeTruthy();
    expect(serviceMock.obterProposta).toHaveBeenCalledWith('prop-1');
    expect(serviceMock.listarSalas).toHaveBeenCalled();
    expect(serviceMock.listarProfissionais).toHaveBeenCalled();
    expect(component.salasSemana.length).toBe(1);
    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('DEMANDA-00000001');
    expect(texto).toContain('Sala 01');
    expect(texto).not.toContain('paciente_nome');
    expect(texto).not.toContain('prontuario');
    expect(texto).not.toContain('telefone');
  });

  it('deve alternar para nao alocadas e selecionar explicacao', () => {
    component.alterarAba('nao_alocadas');
    component.selecionarNaoAlocada(propostaMock.demandas_nao_alocadas[0]);

    expect(component.aba).toBe('nao_alocadas');
    expect(component.selecao?.titulo).toBe('DEMANDA-00000002');
    expect(component.selecao?.explicacoes[0].texto).toContain('Sem janela disponivel.');
    expect(component.selecao?.tipo).toBe('nao_alocada');
  });

  it('deve abrir editor de item e exigir proposta editavel', () => {
    component.abrirEdicaoItem(propostaMock.itens[0]);

    expect(component.itemEmEdicao?.id).toBe('item-1');
    expect(component.demandaEmEdicao).toBeNull();
    expect(component.editavel).toBe(true);
  });
});
