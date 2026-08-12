import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AlteracaoRevisaoPropostaRequest,
  DemandaNaoAlocadaAnalise,
  ItemPropostaAnalise,
  MotivoNaoAlocacaoProposta,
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
  @Input() demandasNaoAlocadas: DemandaNaoAlocadaAnalise[] = [];
  @Input() processando = false;
  @Input() editavel = false;
  @Output() salvar = new EventEmitter<AlteracaoRevisaoPropostaRequest>();
  @Output() cancelar = new EventEmitter<void>();

  readonly tiposItem: Array<{ valor: TipoAlteracaoProposta; label: string }> = [
    { valor: 'ALTERAR_HORARIO', label: 'Ajustar horário' },
    { valor: 'SUBSTITUIR_ITEM', label: 'Substituir cirurgia' },
    { valor: 'REMOVER_ITEM', label: 'Remover da proposta' },
  ];

  readonly motivosRemocao: Array<{ valor: MotivoNaoAlocacaoProposta; label: string }> = [
    { valor: 'INDISPONIBILIDADE_CIRURGIAO', label: 'Cirurgião indisponível' },
    { valor: 'INDISPONIBILIDADE_SALA', label: 'Sala indisponível' },
    { valor: 'INDISPONIBILIDADE_EQUIPAMENTO', label: 'Equipamento indisponível' },
    { valor: 'INCOMPATIBILIDADE_RECURSO', label: 'Recurso incompatível' },
    { valor: 'RESTRICAO_DATA', label: 'Restrição de data' },
    { valor: 'OUTRO', label: 'Outro motivo' },
  ];

  readonly form = this.fb.group({
    tipo_alteracao: this.fb.control<TipoAlteracaoProposta>('ALTERAR_HORARIO', { nonNullable: true }),
    entrada_fila_id: this.fb.control<string | null>(null),
    horario_inicio: this.fb.control<string | null>(null),
    horario_fim: this.fb.control<string | null>(null),
    motivo_nao_alocacao: this.fb.control<MotivoNaoAlocacaoProposta>('INDISPONIBILIDADE_CIRURGIAO', { nonNullable: true }),
    justificativa: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10), Validators.maxLength(2000)],
    }),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item']) this.preencherFormulario();
  }

  get justificativaLength(): number {
    return this.form.controls.justificativa.value.length;
  }

  tipoAtual(): TipoAlteracaoProposta {
    return this.form.controls.tipo_alteracao.value;
  }

  enviar(): void {
    if (!this.item || !this.editavel || this.processando) return;
    this.aplicarValidadoresObrigatorios();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    const payload: AlteracaoRevisaoPropostaRequest = {
      tipo_alteracao: valor.tipo_alteracao,
      justificativa: valor.justificativa.trim(),
      item_proposta_id: this.item.id,
    };
    if (valor.tipo_alteracao === 'ALTERAR_HORARIO') {
      payload.horario_inicio = valor.horario_inicio;
      payload.horario_fim = valor.horario_fim;
    }
    if (valor.tipo_alteracao === 'SUBSTITUIR_ITEM') {
      payload.entrada_fila_id = valor.entrada_fila_id;
      payload.motivo_nao_alocacao = 'OUTRO';
      payload.detalhe_nao_alocacao = valor.justificativa.trim();
    }
    if (valor.tipo_alteracao === 'REMOVER_ITEM') {
      payload.retornar_para_nao_alocadas = true;
      payload.motivo_nao_alocacao = valor.motivo_nao_alocacao;
      payload.detalhe_nao_alocacao = valor.justificativa.trim();
    }
    this.salvar.emit(payload);
  }

  private preencherFormulario(): void {
    this.form.reset({
      tipo_alteracao: 'ALTERAR_HORARIO',
      entrada_fila_id: null,
      horario_inicio: this.item?.horario_inicio ?? null,
      horario_fim: this.item?.horario_fim ?? null,
      motivo_nao_alocacao: 'INDISPONIBILIDADE_CIRURGIAO',
      justificativa: '',
    });
  }

  private aplicarValidadoresObrigatorios(): void {
    const substituta = this.form.controls.entrada_fila_id;
    const inicio = this.form.controls.horario_inicio;
    const fim = this.form.controls.horario_fim;
    substituta.clearValidators();
    inicio.clearValidators();
    fim.clearValidators();
    if (this.tipoAtual() === 'SUBSTITUIR_ITEM') substituta.addValidators(Validators.required);
    if (this.tipoAtual() === 'ALTERAR_HORARIO') {
      inicio.addValidators(Validators.required);
      fim.addValidators(Validators.required);
    }
    substituta.updateValueAndValidity({ emitEvent: false });
    inicio.updateValueAndValidity({ emitEvent: false });
    fim.updateValueAndValidity({ emitEvent: false });
  }
}
