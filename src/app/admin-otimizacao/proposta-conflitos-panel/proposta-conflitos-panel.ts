import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ConflitoPropostaAnalise } from '../otimizacao.models';

@Component({
  selector: 'app-proposta-conflitos-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './proposta-conflitos-panel.html',
})
export class PropostaConflitosPanel {
  @Input() conflitos: ConflitoPropostaAnalise[] = [];

  get ativos(): ConflitoPropostaAnalise[] {
    return this.conflitos.filter((conflito) => !conflito.resolvido);
  }

  get bloqueantes(): number {
    return this.ativos.filter((conflito) => conflito.severidade === 'BLOQUEANTE').length;
  }

  get alertas(): number {
    return this.ativos.filter((conflito) => conflito.severidade === 'ALERTA').length;
  }

  badge(conflito: ConflitoPropostaAnalise): string {
    if (conflito.resolvido) {
      return 'bg-slate-100 text-slate-600 ring-slate-500/20';
    }
    return conflito.severidade === 'BLOQUEANTE'
      ? 'bg-red-50 text-red-700 ring-red-600/20'
      : 'bg-amber-50 text-amber-700 ring-amber-600/20';
  }

  rotulo(conflito: ConflitoPropostaAnalise): string {
    if (conflito.resolvido) {
      return 'Resolvido';
    }
    return conflito.severidade === 'BLOQUEANTE' ? 'Bloqueante' : 'Alerta';
  }

  trackByConflito(index: number, conflito: ConflitoPropostaAnalise): string {
    return conflito.id;
  }
}
