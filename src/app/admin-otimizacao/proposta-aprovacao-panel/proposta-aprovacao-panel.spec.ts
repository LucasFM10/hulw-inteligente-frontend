import { TestBed } from '@angular/core/testing';
import { PropostaOtimizacaoDetalhe } from '../otimizacao.models';
import { PropostaAprovacaoPanel } from './proposta-aprovacao-panel';

describe('PropostaAprovacaoPanel', () => {
  it('deve emitir somente a aprovacao da versao corrente', async () => {
    await TestBed.configureTestingModule({
      imports: [PropostaAprovacaoPanel],
    }).compileComponents();
    const fixture = TestBed.createComponent(PropostaAprovacaoPanel);
    const component = fixture.componentInstance;
    component.proposta = {
      status: 'EM_REVISAO',
      conflitos: [],
      versoes: [{
        id: 'versao-2',
        numero_versao: 2,
        origem: 'REVISAO_MANUAL',
        criada_em: '2026-08-19T12:00:00Z',
        eh_versao_corrente: true,
      }],
    } as unknown as PropostaOtimizacaoDetalhe;
    component.form.setValue({
      confirmar_aprovacao: true,
      alertas_aceitos: false,
      observacao: 'Revisao concluida.',
    });
    let payload: unknown;
    component.aprovar.subscribe((valor) => payload = valor);

    component.enviar();

    expect(payload).toEqual({
      versao_base_id: 'versao-2',
      alertas_aceitos: false,
      observacao: 'Revisao concluida.',
      justificativa: 'Revisao concluida.',
    });
    expect(payload).not.toHaveProperty('confirmar_conversao');
  });

  it('deve separar aplicacao da aprovacao', async () => {
    await TestBed.configureTestingModule({
      imports: [PropostaAprovacaoPanel],
    }).compileComponents();
    const fixture = TestBed.createComponent(PropostaAprovacaoPanel);
    const component = fixture.componentInstance;
    component.proposta = {
      status: 'APROVADA',
      conflitos: [],
      versoes: [{
        id: 'versao-aprovada',
        numero_versao: 2,
        origem: 'REVISAO_MANUAL',
        criada_em: '2026-08-19T12:00:00Z',
        eh_versao_corrente: true,
      }],
    } as unknown as PropostaOtimizacaoDetalhe;
    let payload: unknown;
    component.aplicar.subscribe((valor) => payload = valor);

    component.aplicarNaAgenda();

    expect(component.podeAprovar).toBe(false);
    expect(component.podeAplicar).toBe(true);
    expect(payload).toEqual({ versao_aprovada_id: 'versao-aprovada' });
  });
});
