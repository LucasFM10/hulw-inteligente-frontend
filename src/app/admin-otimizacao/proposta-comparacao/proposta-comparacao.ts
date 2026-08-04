import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ComparacaoVersoes, PropostaOtimizacaoDetalhe, VersaoPropostaResumo } from '../otimizacao.models';
import { OtimizacaoService } from '../otimizacao.service';

@Component({
  selector: 'app-proposta-comparacao',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './proposta-comparacao.html',
})
export class PropostaComparacao implements OnChanges {
  @Input() proposta: PropostaOtimizacaoDetalhe | null = null;

  private readonly fb = inject(FormBuilder);
  private readonly service = inject(OtimizacaoService);

  comparacao: ComparacaoVersoes | null = null;
  carregando = false;
  erro = '';

  readonly form = this.fb.group({
    versao_origem_id: this.fb.control<string>('', { nonNullable: true, validators: [Validators.required] }),
    versao_destino_id: this.fb.control<string>('', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['proposta']) {
      this.prepararPadrao();
    }
  }

  comparar(): void {
    if (!this.proposta || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.carregando = true;
    this.erro = '';
    const valor = this.form.getRawValue();
    this.service.compararVersoes(this.proposta.id, valor.versao_origem_id, valor.versao_destino_id).subscribe({
      next: (comparacao) => {
        this.comparacao = comparacao;
        this.carregando = false;
      },
      error: (erro) => {
        this.erro = erro?.status === 409 ? 'A proposta mudou; recarregue antes de comparar.' : 'Nao foi possivel comparar as versoes.';
        this.carregando = false;
      },
    });
  }

  valorResumo(valor?: Record<string, unknown> | null): string {
    if (!valor) {
      return '-';
    }
    return Object.entries(valor)
      .filter(([, conteudo]) => conteudo !== null && conteudo !== undefined)
      .map(([chave, conteudo]) => `${chave}: ${conteudo}`)
      .join(' | ');
  }

  trackByVersao(index: number, versao: VersaoPropostaResumo): string {
    return versao.id;
  }

  trackByDiferenca(index: number): number {
    return index;
  }

  private prepararPadrao(): void {
    this.comparacao = null;
    const versoes = this.proposta?.versoes || [];
    if (versoes.length === 0) {
      return;
    }
    const corrente = versoes.find((versao) => versao.eh_versao_corrente) || versoes[versoes.length - 1];
    const anterior = versoes.filter((versao) => versao.numero_versao < corrente.numero_versao).pop() || corrente;
    this.form.setValue({
      versao_origem_id: anterior.id,
      versao_destino_id: corrente.id,
    });
  }
}
