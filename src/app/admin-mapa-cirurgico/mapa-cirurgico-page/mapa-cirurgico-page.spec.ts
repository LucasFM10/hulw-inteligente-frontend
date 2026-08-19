import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { vi } from 'vitest';
import { AdminAuthService } from '../../admin-auth.service';
import { ExplicacaoAlocacao, MapaCirurgico, MapaCirurgicoItem, ResumoBateMapa } from '../mapa-cirurgico.models';
import { MapaCirurgicoService } from '../mapa-cirurgico.service';
import { MapaCirurgicoPage } from './mapa-cirurgico-page';

function itemTeste(): MapaCirurgicoItem {
  return {
    id: 'item-1', sessao_id: 'sessao-1', demanda_rotulo: 'DEMANDA-12345678',
    procedimento: 'Procedimento sintetico', especialidade_id: 'esp-1', especialidade: 'Cirurgia Geral',
    cirurgiao_id: 'prof-1', cirurgiao: 'Cirurgiao Sintetico', prioridade: 'ONC', medida_judicial: false,
    data: '2026-08-10', horario_inicio: '08:00:00', horario_fim: '09:00:00',
    duracao_minutos: 60, ordem: 1, status: 'PRE_AGENDADO', prontidao: 'PENDENTE',
    sala_id: 'sala-1', sala: 'Sala A', area: 'Bloco A', recursos: [], alertas: [],
    explicacao_resumida: 'Alocacao oficial sintetica.', origem_alocacao: 'OTIMIZADOR_ORIGINAL',
    item_proposta_origem_id: 'item-proposta-1',
  };
}

function mapaTeste(): MapaCirurgico {
  const item = itemTeste();
  return {
    tipo_visualizacao: 'DIARIO', oficial: true, rotulo_estado: 'Programacao oficial',
    periodo_inicio: '2026-08-10', periodo_fim: '2026-08-10',
    agendas: [{
      id: 'agenda-1', ano: 2026, mes: 8, especialidade_id: 'esp-1', especialidade: 'Cirurgia Geral',
      status: 'CONSOLIDADA', oficial: true, proposta_origem_id: 'proposta-1', versao_origem_id: 'versao-2',
      numero_versao_origem: 2, aprovacao_id: 'aprovacao-1', aprovada_em: '2026-08-04T15:00:00Z',
      aprovada_por: 'admin', ultima_atualizacao: '2026-08-04T15:00:00Z',
    }],
    dias: [{
      data: '2026-08-10', dia_semana: 'segunda-feira', total_itens: 1, possui_programacao: true,
      areas: [{
        nome: 'Bloco A', total_itens: 1, salas: [{
          id: 'sala-1', codigo: 'S01', nome: 'Sala A', ativa: true, total_itens: 1,
          sessoes: [{ id: 'sessao-1', agenda_id: 'agenda-1', data: '2026-08-10', hora_inicio: '08:00:00', hora_fim: '09:00:00', status: 'RASCUNHO', responsavel: 'Cirurgiao Sintetico', itens: [item] }],
        }],
      }],
    }],
    areas_disponiveis: ['Bloco A'],
    salas_disponiveis: [{ id: 'sala-1', codigo: 'S01', nome: 'Sala A', ativa: true, sessoes: [], total_itens: 0 }],
    especialidades_disponiveis: [{ id: 'esp-1', nome: 'Cirurgia Geral' }],
    cirurgioes_disponiveis: [{ id: 'prof-1', nome: 'Cirurgiao Sintetico' }],
    resumo: { total_cirurgias: 1, total_salas: 1, total_areas: 1, total_alertas: 0, total_prontidao_pendente: 1, duracao_estimada_minutos: 60, total_por_dia: { '2026-08-10': 1 }, total_por_sala: { 'Sala A': 1 }, total_por_especialidade: { 'Cirurgia Geral': 1 } },
    filtros: { agenda_id: '', area: '', sala_id: '', especialidade_id: '', cirurgiao_id: '', status: '', prontidao: '', somente_alertas: false },
    gerado_em: '2026-08-04T15:00:00Z', aviso_layout: 'Hipotese de prototipo.',
  };
}

function explicacaoTeste(): ExplicacaoAlocacao {
  return {
    item_agenda_id: 'item-1', demanda_rotulo: 'DEMANDA-12345678', origem: 'OTIMIZADOR_ORIGINAL',
    resumo: 'Explicacao deterministica sintetica.', restricoes_satisfeitas: [], preferencias_atendidas: [],
    contribuicoes_escore: [], alertas: [], alteracoes_manuais: [], limitacoes: [],
  };
}

function bateMapaTeste(): ResumoBateMapa {
  return {
    agenda_id: 'agenda-1', proposta_id: null, versao_inicial: null, versao_aprovada: null,
    quantidade_versoes: 0, quantidade_alteracoes: 0, totais_por_tipo: {}, conflitos_criados: 0,
    conflitos_resolvidos: 0, alertas_aceitos: null, justificativa_aprovacao: null,
    observacao_aprovacao: null, aprovada_em: null, aprovada_por: null, historico_completo: false,
    limitacoes_historico: ['Agenda legada sem proposta rastreavel.'], totais_diferencas: {},
    diferencas: [], alteracoes: [], linha_tempo: [],
  };
}

describe('MapaCirurgicoPage', () => {
  let fixture: ComponentFixture<MapaCirurgicoPage>;
  let component: MapaCirurgicoPage;
  let router: Router;
  const params$ = new BehaviorSubject(convertToParamMap({ data: '2026-08-10', area: 'Bloco A' }));
  const serviceMock = {
    consultar: vi.fn(() => of(mapaTeste())),
    obterExplicacao: vi.fn(() => of(explicacaoTeste())),
    obterBateMapa: vi.fn(() => of(bateMapaTeste())),
    exportar: vi.fn(),
  };

  beforeEach(async () => {
    serviceMock.consultar.mockClear();
    serviceMock.obterExplicacao.mockClear();
    serviceMock.obterBateMapa.mockClear();
    params$.next(convertToParamMap({ data: '2026-08-10', area: 'Bloco A' }));
    await TestBed.configureTestingModule({
      imports: [MapaCirurgicoPage],
      providers: [
        provideRouter([]), provideHttpClient(),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { modo: 'diario' } }, queryParamMap: params$.asObservable() } },
        { provide: MapaCirurgicoService, useValue: serviceMock },
        { provide: AdminAuthService, useValue: { logout: vi.fn() } },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(MapaCirurgicoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('carrega rota direta, preserva filtro da URL e renderiza o diario', () => {
    expect(serviceMock.consultar).toHaveBeenCalledWith('diario', '2026-08-10', expect.objectContaining({ area: 'Bloco A' }));
    expect(fixture.nativeElement.textContent).toContain('Procedimento sintetico');
    expect(fixture.nativeElement.textContent).toContain('Programação oficial');
  });

  it('navega entre dias atualizando a URL', () => {
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.navegar(1);
    expect(navegar).toHaveBeenCalledWith([], expect.objectContaining({ queryParams: expect.objectContaining({ data: '2026-08-11' }) }));
  });

  it('alterna para semanal mantendo data e filtros', () => {
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.alternarModo('semanal');
    expect(navegar).toHaveBeenCalledWith(['/admin/programacao/mapa', 'semanal'], expect.objectContaining({ queryParams: expect.objectContaining({ inicio: '2026-08-10', area: 'Bloco A' }) }));
  });

  it('abre detalhes e carrega explicacao sem mutar agenda', () => {
    component.abrirItem(itemTeste());
    fixture.detectChanges();
    expect(serviceMock.obterExplicacao).toHaveBeenCalledWith('item-1');
    expect(fixture.nativeElement.textContent).toContain('Explicacao deterministica sintetica.');
    expect(serviceMock.consultar).toHaveBeenCalledTimes(1);
  });

  it('limpa filtros persistidos na URL', () => {
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.limparFiltros();
    expect(navegar).toHaveBeenCalledWith([], expect.objectContaining({ queryParams: expect.objectContaining({ area: null, data: '2026-08-10' }) }));
  });

  it('aciona a impressao do mapa sem executar mutacao', () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    component.imprimir();
    expect(imprimir).toHaveBeenCalledOnce();
    expect(serviceMock.consultar).toHaveBeenCalledTimes(1);
  });

  it('exibe a limitacao do Bate Mapa para agenda legada', () => {
    component.abrirBateMapa();
    fixture.detectChanges();
    expect(serviceMock.obterBateMapa).toHaveBeenCalledWith('agenda-1');
    expect(fixture.nativeElement.textContent).toContain('Historico incompleto');
    expect(fixture.nativeElement.textContent).toContain('Agenda legada sem proposta rastreavel.');
  });
});
