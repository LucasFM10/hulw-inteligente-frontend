import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AlteracaoRevisaoPropostaRequest,
  DemandaNaoAlocadaAnalise,
  ItemPropostaAnalise,
  ProfissionalResumoOtimizacao,
  SalaResumoOtimizacao,
  TipoAlteracaoProposta,
} from '../otimizacao.models';

@Component({
  selector: 'app-proposta-item-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './proposta-item-editor.html',
})
export class PropostaItemEditor implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() item: ItemPropostaAnalise | null = null;
  @Input() demanda: DemandaNaoAlocadaAnalise | null = null;
  @Input() salas: SalaResumoOtimizacao[] = [];
  @Input() profissionais: ProfissionalResumoOtimizacao[] = [];
  @Input() processando = false;
  @Input() editavel = false;
  @Output() salvar = new EventEmitter<AlteracaoRevisaoPropostaRequest>();
  @Output() cancelar = new EventEmitter<void>();

  readonly tiposItem: Array<{ valor: TipoAlteracaoProposta; label: string }> = [
    { valor: 'ALTERAR_SALA', label: 'Sala' },
    { valor: 'ALTERAR_DATA', label: 'Data' },
    { valor: 'ALTERAR_HORARIO', label: 'Horario' },
    { valor: 'ALTERAR_ORDEM', label: 'Ordem' },
    { valor: 'ALTERAR_CIRURGIAO', label: 'Cirurgiao' },
    { valor: 'REMOVER_ITEM', label: 'Nao alocada' },
  ];

  readonly form = this.fb.group({
    tipo_alteracao: this.fb.control<TipoAlteracaoProposta>('ALTERAR_HORARIO', { nonNullable: true }),
    sala_id: this.fb.control<string | null>(null),
    data: this.fb.control<string | null>(null),
    turno: this.fb.control<string | null>(null),
    horario_inicio: this.fb.control<string | null>(null),
    horario_fim: this.fb.control<string | null>(null),
    ordem: this.fb.control<number | null>(null),
    cirurgiao_principal_id: this.fb.control<string | null>(null),
    retornar_para_nao_alocadas: this.fb.control(false, { nonNullable: true }),
    detalhe_nao_alocacao: this.fb.control<string | null>(null),
    justificativa: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10), Validators.maxLength(2000)] }),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item'] || changes['demanda']) {
      this.preencherFormulario();
    }
  }

  get modoInclusao(): boolean {
    return !!this.demanda && !this.item;
  }

  get justificativaLength(): number {
    return this.form.controls.justificativa.value.length;
  }

  tipoAtual(): TipoAlteracaoProposta {
    return this.modoInclusao ? 'ADICIONAR_ITEM' : this.form.controls.tipo_alteracao.value;
  }

  enviar(): void {
    if (!this.editavel || this.processando) {
      return;
    }
    this.aplicarValidadoresObrigatorios();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    const tipo = this.tipoAtual();
    const payload: AlteracaoRevisaoPropostaRequest = {
      tipo_alteracao: tipo,
      justificativa: valor.justificativa.trim(),
      item_proposta_id: this.item?.id ?? null,
      entrada_fila_id: this.demanda?.entrada_fila_id ?? null,
    };
    if (tipo === 'ALTERAR_SALA' || tipo === 'ADICIONAR_ITEM') {
      payload.sala_id = valor.sala_id;
    }
    if (tipo === 'ALTERAR_DATA' || tipo === 'ADICIONAR_ITEM') {
      payload.data = valor.data;
    }
    if (tipo === 'ALTERAR_HORARIO' || tipo === 'ADICIONAR_ITEM') {
      payload.horario_inicio = valor.horario_inicio;
      payload.horario_fim = valor.horario_fim;
      payload.turno = valor.turno || null;
    }
    if (tipo === 'ALTERAR_ORDEM' || tipo === 'ADICIONAR_ITEM') {
      payload.ordem = valor.ordem;
    }
    if (tipo === 'ALTERAR_CIRURGIAO' || tipo === 'ADICIONAR_ITEM') {
      payload.cirurgiao_principal_id = valor.cirurgiao_principal_id;
    }
    if (tipo === 'REMOVER_ITEM') {
      payload.retornar_para_nao_alocadas = valor.retornar_para_nao_alocadas;
      payload.motivo_nao_alocacao = 'OUTRO';
      payload.detalhe_nao_alocacao = valor.detalhe_nao_alocacao || valor.justificativa;
    }
    this.salvar.emit(payload);
  }

  private preencherFormulario(): void {
    const item = this.item;
    this.form.reset({
      tipo_alteracao: this.modoInclusao ? 'ADICIONAR_ITEM' : 'ALTERAR_HORARIO',
      sala_id: item?.sala_id ?? null,
      data: item?.data ?? null,
      turno: item?.turno ?? null,
      horario_inicio: item?.horario_inicio ?? null,
      horario_fim: item?.horario_fim ?? null,
      ordem: item?.ordem ?? 1,
      cirurgiao_principal_id: item?.cirurgiao_principal_id ?? null,
      retornar_para_nao_alocadas: false,
      detalhe_nao_alocacao: null,
      justificativa: '',
    });
  }

  private aplicarValidadoresObrigatorios(): void {
    const tipo = this.tipoAtual();
    this.limparObrigatorios();
    if (tipo === 'ALTERAR_SALA' || tipo === 'ADICIONAR_ITEM') {
      this.form.controls.sala_id.addValidators(Validators.required);
    }
    if (tipo === 'ALTERAR_DATA' || tipo === 'ADICIONAR_ITEM') {
      this.form.controls.data.addValidators(Validators.required);
    }
    if (tipo === 'ALTERAR_HORARIO' || tipo === 'ADICIONAR_ITEM') {
      this.form.controls.horario_inicio.addValidators(Validators.required);
      this.form.controls.horario_fim.addValidators(Validators.required);
    }
    if (tipo === 'ALTERAR_ORDEM' || tipo === 'ADICIONAR_ITEM') {
      this.form.controls.ordem.addValidators([Validators.required, Validators.min(1)]);
    }
    if (tipo === 'ALTERAR_CIRURGIAO' || tipo === 'ADICIONAR_ITEM') {
      this.form.controls.cirurgiao_principal_id.addValidators(Validators.required);
    }
    this.form.updateValueAndValidity();
  }

  private limparObrigatorios(): void {
    for (const controle of [
      this.form.controls.sala_id,
      this.form.controls.data,
      this.form.controls.horario_inicio,
      this.form.controls.horario_fim,
      this.form.controls.ordem,
      this.form.controls.cirurgiao_principal_id,
    ]) {
      controle.clearValidators();
      controle.updateValueAndValidity({ emitEvent: false });
    }
  }
}
