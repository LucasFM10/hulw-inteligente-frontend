import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import { ComparacaoDiferenca, ComparacaoVersoes, PropostaOtimizacaoDetalhe, VersaoPropostaResumo } from '../otimizacao.models';
import { OtimizacaoService } from '../otimizacao.service';

@Component({
  selector: 'app-proposta-comparacao',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RotuloEnumPipe],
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
    versao_origem_id: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
    versao_destino_id: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['proposta']) this.prepararPadrao();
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
        this.erro = erro?.status === 409 ? 'A proposta mudou; recarregue antes de comparar.' : 'Não foi possível comparar as versões.';
        this.carregando = false;
      },
    });
  }

  tituloDiferenca(diferenca: ComparacaoDiferenca): string {
    const titulos: Record<string, string> = {
      horario: 'Horário ajustado',
      cirurgia: 'Cirurgia substituída',
      status_alocacao: 'Cirurgia removida',
      sala_id: 'Sala alterada',
      cirurgiao_principal_id: 'Cirurgião alterado',
      data: 'Data alterada',
      ordem: 'Ordem alterada',
    };
    return titulos[diferenca.campo_alterado || ''] || 'Alteração na proposta';
  }

  valorResumo(valor: Record<string, unknown> | null | undefined, campo?: string | null): string {
    if (!valor) return '-';
    if (campo === 'horario') return `${this.hora(valor['horario_inicio'])} às ${this.hora(valor['horario_fim'])}`;
    if (campo === 'cirurgia' || campo === 'status_alocacao' || campo === 'item') {
      const demanda = valor['demanda_rotulo'] || 'Cirurgia';
      const procedimento = valor['procedimento'];
      return procedimento ? `${demanda} - ${procedimento}` : String(demanda);
    }
    if (campo === 'sala_id') return String(valor['sala_nome'] || 'Sala');
    if (campo === 'cirurgiao_principal_id') return String(valor['cirurgiao_principal_nome'] || 'Cirurgião');
    if (campo === 'data') return this.data(valor['data']);
    if (campo === 'ordem') return `Posição ${valor['ordem'] ?? '-'}`;
    return String(valor['demanda_rotulo'] || valor['procedimento'] || valor['sala_nome'] || '-');
  }

  trackByVersao(index: number, versao: VersaoPropostaResumo): string { return versao.id; }
  trackByDiferenca(index: number): number { return index; }

  private hora(valor: unknown): string { return typeof valor === 'string' ? valor.slice(0, 5) : '--:--'; }

  private data(valor: unknown): string {
    if (typeof valor !== 'string') return '-';
    const [ano, mes, dia] = valor.split('-');
    return dia && mes && ano ? `${dia}/${mes}/${ano}` : valor;
  }

  private prepararPadrao(): void {
    this.comparacao = null;
    const versoes = this.proposta?.versoes || [];
    if (!versoes.length) return;
    const corrente = versoes.find((versao) => versao.eh_versao_corrente) || versoes[versoes.length - 1];
    const anterior = versoes.filter((versao) => versao.numero_versao < corrente.numero_versao).pop() || corrente;
    this.form.setValue({ versao_origem_id: anterior.id, versao_destino_id: corrente.id });
  }
}
