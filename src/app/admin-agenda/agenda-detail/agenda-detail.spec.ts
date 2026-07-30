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

    expect(component.erroProntidaoModal).toContain('obrigatorio');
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
          data: '2026-09-10',
          status: 'RASCUNHO',
          itens: [ { ...mockItem } ]
        }
      ]
    };

    component.abrirModalProntidao('sessao-uuid-1', component.agenda.sessoes![0].itens![0]);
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
    expect(component.agenda.sessoes![0].itens![0].prontidao_status).toBe('IMPEDIMENTO');
    expect(component.agenda.sessoes![0].itens![0].prontidao_categoria_impedimento).toBe('OPME');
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
});

