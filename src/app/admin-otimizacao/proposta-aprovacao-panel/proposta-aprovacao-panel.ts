import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import {
  AprovarConverterPropostaRequest,
  AprovarConverterPropostaResponse,
  ConflitoPropostaAnalise,
  PropostaOtimizacaoDetalhe,
  VersaoPropostaResumo,
} from '../otimizacao.models';

@Component({
  selector: 'app-proposta-aprovacao-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, RotuloEnumPipe],
  templateUrl: './proposta-aprovacao-panel.html',
})
export class PropostaAprovacaoPanel implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() proposta: PropostaOtimizacaoDetalhe | null = null;
  @Input() processando = false;
  @Input() resultado: AprovarConverterPropostaResponse | null = null;
  @Output() aprovar = new EventEmitter<AprovarConverterPropostaRequest>();

  readonly form = this.fb.group({
    confirmar_conversao: this.fb.control(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    alertas_aceitos: this.fb.control(false, { nonNullable: true }),
    observacao: this.fb.control<string | null>(null, [Validators.maxLength(2000)]),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['proposta']) {
      this.form.reset({ confirmar_conversao: false, alertas_aceitos: false, observacao: null });
    }
  }

  get versaoCorrente(): VersaoPropostaResumo | null {
    return this.proposta?.versoes.find((versao) => versao.eh_versao_corrente) || null;
  }

  get conflitosAtivos(): ConflitoPropostaAnalise[] {
    return this.proposta?.conflitos.filter((conflito) => !conflito.resolvido) || [];
  }

  get bloqueantes(): ConflitoPropostaAnalise[] {
    return this.conflitosAtivos.filter((conflito) => conflito.severidade === 'BLOQUEANTE');
  }

  get alertas(): ConflitoPropostaAnalise[] {
    return this.conflitosAtivos.filter((conflito) => conflito.severidade === 'ALERTA');
  }

  get podeAprovar(): boolean {
    return !!this.proposta
      && !!this.versaoCorrente
      && ['GERADA', 'EM_REVISAO'].includes(this.proposta.status)
      && this.bloqueantes.length === 0;
  }

  enviar(): void {
    if (!this.podeAprovar || !this.versaoCorrente || this.processando) {
      return;
    }
    if (this.alertas.length > 0 && !this.form.controls.alertas_aceitos.value) {
      this.form.controls.alertas_aceitos.setErrors({ required: true });
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    this.aprovar.emit({
      versao_base_id: this.versaoCorrente.id,
      confirmar_conversao: valor.confirmar_conversao,
      alertas_aceitos: valor.alertas_aceitos,
      observacao: valor.observacao?.trim() || null,
      justificativa: valor.observacao?.trim() || null,
    });
  }

  trackByConflito(index: number, conflito: ConflitoPropostaAnalise): string {
    return conflito.id;
  }
}
