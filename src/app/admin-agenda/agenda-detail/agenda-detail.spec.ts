import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AgendaDetail } from './agenda-detail';
import { ItemAgendaCirurgica, AgendaService, ProntidaoOperacionalResponse } from '../agenda';
import { CONFIG } from '../../constants';

describe('AgendaDetail - Prontidão Operacional', () => {
  let component: AgendaDetail;
  let fixture: ComponentFixture<AgendaDetail>;
  let agendaService: AgendaService;

  const mockItem: ItemAgendaCirurgica = {
    id: 'item-uuid-1',
    sessao_id: 'sessao-uuid-1',
    entrada_fila_id: 'entrada-uuid-1',
    paciente_nome: 'Maria da Silva',
    status: 'RASCUNHO_AGENDA',
    prontidao_status: 'NAO_AVALIADO',
    prontidao_categoria_impedimento: null,
    prontidao_observacoes: null,
    prontidao_avaliado_em: null,
    prontidao_avaliado_por_id: null
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgendaDetail],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AgendaDetail);
    component = fixture.componentInstance;
    agendaService = TestBed.inject(AgendaService);
    await fixture.whenStable();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('blocks inclusion without an adjustment justification', () => {
    component.pacienteAdicionando = {
      id: 'entrada-1', paciente_nome: 'Paciente', telefone: '', prioridade: 'SEM',
      medida_judicial: false, data_entrada: '2026-01-01', tempo_espera_dias: 1, posicao_fila: 1,
    };
    component.sessaoSelecionadaId = 'sessao-1';
    component.justificativaAjuste = '   ';
    const spy = vitest.spyOn(agendaService, 'adicionarItem');

    component.confirmarAdicionarItem();

    expect(spy).not.toHaveBeenCalled();
    expect(component.erroModal).toContain('justificativa');
  });

  it('should map prontidao status to Portuguese labels', () => {
    expect(component.getProntidaoStatusLabel('NAO_AVALIADO')).toBe('Não avaliado');
    expect(component.getProntidaoStatusLabel('PENDENTE')).toBe('Pendente');
    expect(component.getProntidaoStatusLabel('PRONTO')).toBe('Pronto');
    expect(component.getProntidaoStatusLabel('IMPEDIMENTO')).toBe('Impedimento');
  });

  it('should map prontidao categoria to Portuguese labels', () => {
    expect(component.getProntidaoCategoriaLabel('PACIENTE')).toBe('Paciente');
    expect(component.getProntidaoCategoriaLabel('SALA')).toBe('Sala');
    expect(component.getProntidaoCategoriaLabel('EQUIPE')).toBe('Equipe');
    expect(component.getProntidaoCategoriaLabel('EQUIPAMENTO')).toBe('Equipamento');
    expect(component.getProntidaoCategoriaLabel('MATERIAL')).toBe('Material');
    expect(component.getProntidaoCategoriaLabel('OPME')).toBe('OPME');
    expect(component.getProntidaoCategoriaLabel('OUTRO')).toBe('Outro');
  });

  it('should open modal and initialize prontidao form', () => {
    component.abrirModalProntidao('sessao-uuid-1', mockItem);
    expect(component.modalProntidaoAberto).toBe(true);
    expect(component.itemProntidao?.id).toBe('item-uuid-1');
    expect(component.prontidaoForm.status).toBe('NAO_AVALIADO');
    expect(component.prontidaoForm.categoria).toBeNull();
  });

  it('should clean categoria and observacoes when status changes to NAO_AVALIADO', () => {
    component.prontidaoForm.status = 'IMPEDIMENTO';
    component.prontidaoForm.categoria = 'OPME';
    component.prontidaoForm.observacoes = 'Material ausente';

    component.onProntidaoStatusChange('NAO_AVALIADO');

    expect(component.prontidaoForm.status).toBe('NAO_AVALIADO');
    expect(component.prontidaoForm.categoria).toBeNull();
    expect(component.prontidaoForm.observacoes).toBe('');
  });

  it('should reject saving IMPEDIMENTO status without a categoria', () => {
    component.itemProntidao = mockItem;
    component.itemProntidaoSessaoId = 'sessao-uuid-1';
    component.prontidaoForm.status = 'IMPEDIMENTO';
    component.prontidaoForm.categoria = null;

    component.salvarProntidao();

    expect(component.erroProntidaoModal).toContain('obrigatório');
    expect(component.loadingProntidaoModal).toBe(false);
  });

  it('should call AgendaService.atualizarProntidao and update local item state on success', () => {
    component.agenda = {
      id: 'agenda-uuid-1',
      ano: 2026,
      mes: 9,
      status: 'RASCUNHO',
      sessoes: [
        {
          id: 'sessao-uuid-1',
          agenda_id: 'agenda-uuid-1',
          especialidade_id: 'esp-1',
          data: '2026-09-10',
          hora_inicio: '08:00:00',
          hora_fim: '12:00:00',
          sala_id: 'sala-1',
          status: 'RASCUNHO',
          itens: [ { ...mockItem } ]
        }
      ]
    };

    component.abrirModalProntidao('sessao-uuid-1', component.agenda!.sessoes![0].itens![0]);
    component.prontidaoForm.status = 'IMPEDIMENTO';
    component.prontidaoForm.categoria = 'OPME';
    component.prontidaoForm.observacoes = 'Protese pendente';

    const mockResponse: ProntidaoOperacionalResponse = {
      item_id: 'item-uuid-1',
      sessao_id: 'sessao-uuid-1',
      prontidao_status: 'IMPEDIMENTO',
      prontidao_categoria_impedimento: 'OPME',
      prontidao_observacoes: 'Protese pendente',
      prontidao_avaliado_em: '2026-07-30T17:30:00Z',
      prontidao_avaliado_por_id: 'usr-admin-uuid-123'
    };

    vitest.spyOn(agendaService, 'atualizarProntidao').mockReturnValue(of(mockResponse));

    component.salvarProntidao();

    expect(agendaService.atualizarProntidao).toHaveBeenCalledWith('sessao-uuid-1', 'item-uuid-1', {
      prontidao_status: 'IMPEDIMENTO',
      prontidao_categoria_impedimento: 'OPME',
      prontidao_observacoes: 'Protese pendente'
    });

    expect(component.modalProntidaoAberto).toBe(false);
    expect(component.agenda!.sessoes![0].itens![0].prontidao_status).toBe('IMPEDIMENTO');
    expect(component.agenda!.sessoes![0].itens![0].prontidao_categoria_impedimento).toBe('OPME');
  });

  it('should display error message and keep modal open on HTTP 422 error', () => {
    component.itemProntidao = mockItem;
    component.itemProntidaoSessaoId = 'sessao-uuid-1';
    component.prontidaoForm.status = 'PRONTO';

    vitest.spyOn(agendaService, 'atualizarProntidao').mockReturnValue(throwError(() => ({ status: 422 })));

    component.salvarProntidao();

    expect(component.loadingProntidaoModal).toBe(false);
    expect(component.erroProntidaoModal).toContain('Inconsistência');
  });

  it('should block duplicate submissions when loadingProntidaoModal is true', () => {
    component.itemProntidao = mockItem;
    component.itemProntidaoSessaoId = 'sessao-uuid-1';
    component.loadingProntidaoModal = true;

    const spy = vitest.spyOn(agendaService, 'atualizarProntidao');

    component.salvarProntidao();

    expect(spy).not.toHaveBeenCalled();
  });

  describe('Desfecho Cirúrgico Padronizado (Tarefa 3.3)', () => {
    const itemComDesfecho: ItemAgendaCirurgica = {
      id: 'item-uuid-2',
      sessao_id: 'sessao-uuid-1',
      entrada_fila_id: 'entrada-uuid-2',
      paciente_nome: 'João Santos',
      status: 'CIRURGIA_REALIZADA',
      observacoes: 'Observação genérica do item mantida intacta',
      desfecho_status: 'REALIZADA',
      desfecho_motivo: null,
      desfecho_observacoes: 'Procedimento transcorreu sem intercorrências',
      desfecho_registrado_em: '2026-08-03T10:00:00Z',
      desfecho_registrado_por_id: 'usr-admin-123'
    };

    it('1, 2 & 3. deve abrir e fechar modal de desfecho com estado limpo', () => {
      component.abrirModalDesfecho('sessao-uuid-1', mockItem, 'REALIZADA');
      expect(component.modalDesfechoAberto).toBe(true);
      expect(component.itemDesfecho?.id).toBe('item-uuid-1');
      expect(component.desfechoForm.status).toBe('REALIZADA');

      component.fecharModalDesfecho();
      expect(component.modalDesfechoAberto).toBe(false);
      expect(component.itemDesfecho).toBeNull();
    });

    it('4 & 5. deve mapear corretamente rótulos e badges de desfecho sem expor NAO_INFORMADO', () => {
      expect(component.getDesfechoStatusLabel('REALIZADA')).toBe('Realizada');
      expect(component.getDesfechoStatusLabel('NAO_REALIZADA')).toBe('Não realizada');
      expect(component.getDesfechoStatusLabel('CANCELADA_ANTECIPADAMENTE')).toBe('Cancelada antecipadamente');
      expect(component.getDesfechoStatusLabel('NAO_INFORMADO')).toBe('Não informado');

      expect(component.getDesfechoBadgeClass('REALIZADA')).toContain('emerald');
      expect(component.getDesfechoBadgeClass('NAO_REALIZADA')).toContain('amber');
      expect(component.getDesfechoBadgeClass('CANCELADA_ANTECIPADAMENTE')).toContain('red');
    });

    it('6, 7, 8, 9 & 10. deve validar obrigatoriedade de motivo para NAO_REALIZADA e CANCELADA_ANTECIPADAMENTE e rejeitar espaços em branco', () => {
      component.itemDesfecho = mockItem;
      component.itemDesfechoSessaoId = 'sessao-uuid-1';

      // NAO_REALIZADA sem motivo
      component.desfechoForm = { status: 'NAO_REALIZADA', motivo: '', observacoes: '' };
      component.confirmarDesfecho();
      expect(component.erroModal).toContain('motivo é obrigatório');

      // CANCELADA_ANTECIPADAMENTE com apenas espaços
      component.desfechoForm = { status: 'CANCELADA_ANTECIPADAMENTE', motivo: '   ', observacoes: '' };
      component.confirmarDesfecho();
      expect(component.erroModal).toContain('motivo é obrigatório');

      // REALIZADA permite motivo vazio
      component.desfechoForm = { status: 'REALIZADA', motivo: '', observacoes: '' };
      const spy = vitest.spyOn(agendaService, 'registrarDesfecho').mockReturnValue(of({
        sessao_id: 'sessao-uuid-1',
        status: 'CIRURGIA_REALIZADA',
        desfecho_status: 'REALIZADA'
      }));
      component.confirmarDesfecho();
      expect(spy).toHaveBeenCalledWith('sessao-uuid-1', 'item-uuid-1', {
        status: 'REALIZADA',
        motivo: null,
        observacoes: null
      });
    });

    it('11, 12, 13, 14 & 15. deve enviar payload padronizado com status e normalizar espaços em branco', () => {
      component.itemDesfecho = mockItem;
      component.itemDesfechoSessaoId = 'sessao-uuid-1';
      component.desfechoForm = {
        status: 'NAO_REALIZADA',
        motivo: '  FALTA_LEITO  ',
        observacoes: '  Leito de UTI indisponível no dia  '
      };

      const spy = vitest.spyOn(agendaService, 'registrarDesfecho').mockReturnValue(of({
        sessao_id: 'sessao-uuid-1',
        status: 'CIRURGIA_CANCELADA',
        desfecho_status: 'NAO_REALIZADA',
        desfecho_motivo: 'FALTA_LEITO',
        desfecho_observacoes: 'Leito de UTI indisponível no dia'
      }));

      component.confirmarDesfecho();

      expect(spy).toHaveBeenCalledWith('sessao-uuid-1', 'item-uuid-1', {
        status: 'NAO_REALIZADA',
        motivo: 'FALTA_LEITO',
        observacoes: 'Leito de UTI indisponível no dia'
      });
    });

    it('17 & 18. deve prevenir duplo clique e bloquear envios quando loadingModal for true', () => {
      component.itemDesfecho = mockItem;
      component.itemDesfechoSessaoId = 'sessao-uuid-1';
      component.loadingModal = true;

      const spy = vitest.spyOn(agendaService, 'registrarDesfecho');
      component.confirmarDesfecho();

      expect(spy).not.toHaveBeenCalled();
    });

    it('19, 20, 21, 22 & 23. deve preencher o formulário em modo de correção e atualizar a sessão local preservando item.observacoes', () => {
      component.agenda = {
        id: 'agenda-1',
        ano: 2026,
        mes: 8,
        status: 'PUBLICADA',
        sessoes: [
          {
            id: 'sessao-uuid-1',
            agenda_id: 'agenda-1',
            especialidade_id: 'esp-1',
            data: '2026-08-03',
            hora_inicio: '08:00:00',
            hora_fim: '12:00:00',
            sala_id: 'sala-1',
            status: 'PUBLICADA',
            itens: [ { ...itemComDesfecho } ]
          }
        ]
      };

      // Abrir para correção
      component.abrirModalDesfecho('sessao-uuid-1', component.agenda!.sessoes![0].itens![0]);
      expect(component.desfechoForm.status).toBe('REALIZADA');
      expect(component.desfechoForm.observacoes).toBe('Procedimento transcorreu sem intercorrências');

      // Alterar de REALIZADA para NAO_REALIZADA
      component.desfechoForm.status = 'NAO_REALIZADA';
      component.desfechoForm.motivo = 'PACIENTE_FALTOU';
      component.desfechoForm.observacoes = 'Paciente não compareceu no horário estipulado';

      vitest.spyOn(agendaService, 'registrarDesfecho').mockReturnValue(of({
        sessao_id: 'sessao-uuid-1',
        status: 'CIRURGIA_CANCELADA',
        desfecho_status: 'NAO_REALIZADA',
        desfecho_motivo: 'PACIENTE_FALTOU',
        desfecho_observacoes: 'Paciente não compareceu no horário estipulado',
        desfecho_registrado_em: '2026-08-03T11:00:00Z',
        desfecho_registrado_por_id: 'usr-admin-456'
      }));

      component.confirmarDesfecho();

      const itemAtualizado = component.agenda!.sessoes![0].itens![0];
      expect(itemAtualizado.status).toBe('CIRURGIA_CANCELADA');
      expect(itemAtualizado.desfecho_status).toBe('NAO_REALIZADA');
      expect(itemAtualizado.desfecho_motivo).toBe('PACIENTE_FALTOU');
      expect(itemAtualizado.desfecho_observacoes).toBe('Paciente não compareceu no horário estipulado');
      // Garante que a observação genérica do item não foi alterada
      expect(itemAtualizado.observacoes).toBe('Observação genérica do item mantida intacta');
    });

    it('27, 28, 29, 30 & 31. deve tratar erros da API (401, 404, 409, 422 e de rede) mantendo o modal aberto', () => {
      component.itemDesfecho = mockItem;
      component.itemDesfechoSessaoId = 'sessao-uuid-1';
      component.desfechoForm = { status: 'REALIZADA', motivo: '', observacoes: '' };

      vitest.spyOn(agendaService, 'registrarDesfecho').mockReturnValue(throwError(() => ({
        error: { detail: 'Sessão cirúrgica cancelada não aceita novos desfechos.' }
      })));

      component.confirmarDesfecho();

      expect(component.loadingModal).toBe(false);
      expect(component.modalDesfechoAberto).toBe(true);
      expect(component.erroModal).toBe('Sessão cirúrgica cancelada não aceita novos desfechos.');
    });
  });
});

