import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AdminSidebarComponent } from '../../components/admin-sidebar/admin-sidebar.component';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import { PropostaAprovacaoPanel } from '../proposta-aprovacao-panel/proposta-aprovacao-panel';
import { PropostaComparacao } from '../proposta-comparacao/proposta-comparacao';
import { PropostaConflitosPanel } from '../proposta-conflitos-panel/proposta-conflitos-panel';
import { PropostaItemEditor } from '../proposta-item-editor/proposta-item-editor';
import {
  AplicarPropostaRequest,
  AplicarPropostaResponse,
  AlteracaoRevisaoPropostaRequest,
  AprovarPropostaRequest,
  AprovarPropostaResponse,
  DemandaNaoAlocadaAnalise,
  ExplicacaoDecisao,
  ItemPropostaAnalise,
  PropostaOtimizacaoDetalhe,
  VersaoPropostaResumo,
} from '../otimizacao.models';
import { OtimizacaoService } from '../otimizacao.service';

interface DiaProposta {
  iso: string;
  rotulo: string;
  semana: string;
}

interface SalaSemana {
  chave: string;
  nome: string;
  codigo?: string | null;
  totalItens: number;
  totalMinutos: number;
  dias: Array<{
    dia: DiaProposta;
    itens: ItemPropostaAnalise[];
  }>;
}

interface SelecaoExplicacao {
  tipo: 'item' | 'nao_alocada';
  titulo: string;
  subtitulo: string;
  explicacoes: ExplicacaoDecisao[];
}

@Component({
  selector: 'app-proposta-analise',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    AdminSidebarComponent,
    PropostaItemEditor,
    PropostaConflitosPanel,
    PropostaComparacao,
    PropostaAprovacaoPanel,
    RotuloEnumPipe,
  ],
  templateUrl: './proposta-analise.html',
  styleUrl: './proposta-analise.css',
})
export class PropostaAnalise implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly otimizacaoService = inject(OtimizacaoService);
  private readonly cdr = inject(ChangeDetectorRef);

  proposta: PropostaOtimizacaoDetalhe | null = null;
  dias: DiaProposta[] = [];
  salasSemana: SalaSemana[] = [];
  selecao: SelecaoExplicacao | null = null;
  itemEmEdicao: ItemPropostaAnalise | null = null;
  resultadoAprovacao: AprovarPropostaResponse | null = null;
  resultadoAplicacao: AplicarPropostaResponse | null = null;
  loading = true;
  erro = '';
  erroAcao = '';
  mensagemAcao = '';
  processandoRevisao = false;
  processandoAprovacao = false;
  processandoAplicacao = false;
  aba: 'agenda' | 'nao_alocadas' | 'conflitos' | 'historico' | 'aprovacao' | 'metricas' = 'agenda';

  ngOnInit(): void {
    const propostaId = this.route.snapshot.paramMap.get('propostaId');
    if (!propostaId) {
      this.loading = false;
      this.erro = 'Proposta não informada.';
      return;
    }
    this.carregarProposta(propostaId);
  }

  carregarProposta(propostaId: string): void {
    this.loading = true;
    this.erro = '';
    this.otimizacaoService.obterProposta(propostaId).subscribe({
      next: (proposta) => {
        this.proposta = proposta;
        this.dias = this.montarDias(proposta.periodo_inicio, proposta.periodo_fim);
        this.salasSemana = this.montarSalasSemana(proposta.itens, this.dias);
        this.selecionarPrimeiroRegistro();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (erro) => {
        this.loading = false;
        this.erro = erro?.status === 404 ? 'Proposta não encontrada.' : 'Não foi possível carregar a proposta.';
        this.cdr.detectChanges();
      },
    });
  }

  selecionarItem(item: ItemPropostaAnalise): void {
    this.selecao = {
      tipo: 'item',
      titulo: item.demanda_rotulo,
      subtitulo: `${item.sala_nome || 'Sala'} - ${this.formatarData(item.data)} - ${this.formatarHora(item.horario_inicio)}`,
      explicacoes: item.explicacoes,
    };
  }

  selecionarNaoAlocada(demanda: DemandaNaoAlocadaAnalise): void {
    this.selecao = {
      tipo: 'nao_alocada',
      titulo: demanda.demanda_rotulo,
      subtitulo: this.rotuloMotivo(demanda.motivo),
      explicacoes: demanda.explicacoes,
    };
  }

  alterarAba(aba: 'agenda' | 'nao_alocadas' | 'conflitos' | 'historico' | 'aprovacao' | 'metricas'): void {
    this.aba = aba;
  }

  get versaoCorrente(): VersaoPropostaResumo | null {
    return this.proposta?.versoes.find((versao) => versao.eh_versao_corrente) || null;
  }

  get editavel(): boolean {
    return !!this.proposta && ['GERADA', 'EM_REVISAO'].includes(this.proposta.status);
  }

  abrirEdicaoItem(item: ItemPropostaAnalise): void {
    if (!this.editavel) {
      return;
    }
    this.itemEmEdicao = item;
    this.selecionarItem(item);
  }

  fecharEditor(): void {
    this.itemEmEdicao = null;
  }

  salvarAlteracao(alteracao: AlteracaoRevisaoPropostaRequest): void {
    if (!this.proposta || !this.versaoCorrente) {
      return;
    }
    this.processandoRevisao = true;
    this.erroAcao = '';
    this.mensagemAcao = '';
    this.otimizacaoService.revisarProposta(this.proposta.id, {
      versao_base_id: this.versaoCorrente.id,
      justificativa_geral: alteracao.justificativa,
      resumo_alteracoes: `Revisão manual: ${alteracao.tipo_alteracao}`,
      alteracoes: [alteracao],
    }).subscribe({
      next: (resposta) => {
        this.processandoRevisao = false;
        this.atualizarProposta(resposta.proposta);
        this.mensagemAcao = `Versão ${resposta.nova_versao.numero_versao} criada.`;
        this.fecharEditor();
        this.cdr.detectChanges();
      },
      error: (erro) => {
        this.processandoRevisao = false;
        this.erroAcao = erro?.status === 409
          ? 'A proposta mudou ou não aceita revisão neste estado. Recarregue antes de salvar.'
          : (erro?.error?.detail || 'Não foi possível criar a nova versão.');
        this.cdr.detectChanges();
      },
    });
  }

  aprovar(payload: AprovarPropostaRequest): void {
    if (!this.proposta) {
      return;
    }
    this.processandoAprovacao = true;
    this.erroAcao = '';
    this.mensagemAcao = '';
    this.otimizacaoService.aprovarProposta(this.proposta.id, payload).subscribe({
      next: (resposta) => {
        this.resultadoAprovacao = resposta;
        this.mensagemAcao = resposta.mensagem;
        this.processandoAprovacao = false;
        this.otimizacaoService.obterProposta(this.proposta!.id).subscribe({
          next: (proposta) => {
            this.atualizarProposta(proposta);
            this.cdr.detectChanges();
          },
        });
      },
      error: (erro) => {
        this.processandoAprovacao = false;
        this.erroAcao = erro?.status === 409
          ? (erro?.error?.detail || 'A aprovação foi bloqueada pelo backend.')
          : 'Não foi possível aprovar a proposta.';
        this.cdr.detectChanges();
      },
    });
  }

  aplicar(payload: AplicarPropostaRequest): void {
    if (!this.proposta) {
      return;
    }
    this.processandoAplicacao = true;
    this.erroAcao = '';
    this.mensagemAcao = '';
    this.otimizacaoService.aplicarProposta(this.proposta.id, payload).subscribe({
      next: (resposta) => {
        this.resultadoAplicacao = resposta;
        this.mensagemAcao = resposta.mensagem;
        this.processandoAplicacao = false;
        this.carregarProposta(this.proposta!.id);
      },
      error: (erro) => {
        this.processandoAplicacao = false;
        this.erroAcao = erro?.status === 403
          ? 'Usuario sem autorizacao para aplicar esta proposta.'
          : (erro?.error?.detail || 'Nao foi possivel aplicar a proposta na agenda.');
        this.cdr.detectChanges();
      },
    });
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = {
      GERADA: 'bg-sky-50 text-sky-700 ring-sky-600/20',
      EM_REVISAO: 'bg-amber-50 text-amber-700 ring-amber-600/20',
      APROVADA: 'bg-green-50 text-green-700 ring-green-600/20',
      CONVERTIDA: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
      DESCARTADA: 'bg-red-50 text-red-700 ring-red-600/20',
      ERRO_CONVERSAO: 'bg-red-50 text-red-700 ring-red-600/20',
    };
    return map[status] || 'bg-slate-100 text-slate-700 ring-slate-600/20';
  }

  prioridadeBadge(prioridade?: string | null): string {
    const map: Record<string, string> = {
      ONC: 'bg-red-50 text-red-700 ring-red-600/20',
      BRE: 'bg-amber-50 text-amber-700 ring-amber-600/20',
      SEM: 'bg-slate-100 text-slate-700 ring-slate-500/20',
    };
    return map[prioridade || 'SEM'] || map['SEM'];
  }

  prioridadeLabel(prioridade?: string | null): string {
    const map: Record<string, string> = {
      ONC: 'Oncologico',
      BRE: 'Breve retorno',
      SEM: 'Normal',
    };
    return map[prioridade || 'SEM'] || prioridade || 'Normal';
  }

  rotuloMotivo(motivo: string): string {
    return motivo.toLowerCase().split('_').map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1)).join(' ');
  }

  formatarHora(valor?: string | null): string {
    return valor ? valor.slice(0, 5) : '--:--';
  }

  formatarData(valor: string): string {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(this.dataLocal(valor));
  }

  formatarDataCompleta(valor: string): string {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(this.dataLocal(valor));
  }

  valorMetrica(valor: unknown): string {
    if (valor === null || valor === undefined) {
      return '-';
    }
    if (typeof valor === 'number') {
      return Number.isInteger(valor) ? String(valor) : valor.toFixed(2);
    }
    const resultados: Record<string, string> = {
      OPTIMAL: 'Solução ótima',
      FEASIBLE: 'Solução viável',
      INFEASIBLE: 'Sem solução viável',
      UNKNOWN: 'Resultado inconclusivo',
    };
    if (typeof valor === 'string' && resultados[valor]) return resultados[valor];
    return String(valor);
  }

  metricasEntries(): Array<{ chave: string; rotulo: string; valor: unknown }> {
    if (!this.proposta) {
      return [];
    }
    const rotulos: Array<[string, string]> = [
      ['total_demandas', 'Demandas analisadas'],
      ['total_demandas_alocadas', 'Cirurgias alocadas'],
      ['total_demandas_nao_alocadas', 'Cirurgias não alocadas'],
      ['total_candidatos', 'Possibilidades avaliadas'],
      ['total_constraints', 'Restrições avaliadas'],
      ['taxa_ocupacao_salas_percentual', 'Ocupação das salas (%)'],
      ['tempo_execucao_segundos', 'Tempo de execução (s)'],
      ['pontuacao_total_escore', 'Pontuação da proposta'],
      ['status_solver_bruto', 'Resultado do otimizador'],
    ];
    const metricas = this.proposta.metricas_json || {};
    return rotulos
      .filter(([chave]) => metricas[chave] !== undefined)
      .map(([chave, rotulo]) => ({ chave, rotulo, valor: metricas[chave] }));
  }

  trackByDia(index: number, dia: DiaProposta): string {
    return dia.iso;
  }

  trackBySala(index: number, sala: SalaSemana): string {
    return sala.chave;
  }

  trackByBloco(index: number, bloco: { dia: DiaProposta; itens: ItemPropostaAnalise[] }): string {
    return bloco.dia.iso;
  }

  trackByItem(index: number, item: ItemPropostaAnalise): string {
    return item.id;
  }

  trackByNaoAlocada(index: number, demanda: DemandaNaoAlocadaAnalise): string {
    return demanda.id;
  }

  trackByVersao(index: number, versao: VersaoPropostaResumo): string {
    return versao.id;
  }

  private atualizarProposta(proposta: PropostaOtimizacaoDetalhe): void {
    this.proposta = proposta;
    this.dias = this.montarDias(proposta.periodo_inicio, proposta.periodo_fim);
    this.salasSemana = this.montarSalasSemana(proposta.itens, this.dias);
    this.selecionarPrimeiroRegistro();
  }

  private selecionarPrimeiroRegistro(): void {
    if (this.proposta?.itens.length) {
      this.selecionarItem(this.proposta.itens[0]);
      return;
    }
    if (this.proposta?.demandas_nao_alocadas.length) {
      this.selecionarNaoAlocada(this.proposta.demandas_nao_alocadas[0]);
      return;
    }
    this.selecao = null;
  }

  private montarDias(inicio: string, fim: string): DiaProposta[] {
    const dias: DiaProposta[] = [];
    const atual = this.dataLocal(inicio);
    const limite = this.dataLocal(fim);
    while (atual <= limite) {
      const iso = this.isoLocal(atual);
      dias.push({
        iso,
        rotulo: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(atual),
        semana: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(atual).replace('.', ''),
      });
      atual.setDate(atual.getDate() + 1);
    }
    return dias;
  }

  private montarSalasSemana(itens: ItemPropostaAnalise[], dias: DiaProposta[]): SalaSemana[] {
    const salas = new Map<string, ItemPropostaAnalise[]>();
    for (const item of itens) {
      const chave = item.sala_id;
      salas.set(chave, [...(salas.get(chave) || []), item]);
    }
    return Array.from(salas.entries())
      .map(([chave, itensSala]) => {
        const primeiro = itensSala[0];
        return {
          chave,
          nome: primeiro.sala_nome || 'Sala sem nome',
          codigo: primeiro.sala_codigo,
          totalItens: itensSala.length,
          totalMinutos: itensSala.reduce((total, item) => total + item.duracao_minutos, 0),
          dias: dias.map((dia) => ({
            dia,
            itens: itensSala
              .filter((item) => item.data === dia.iso)
              .sort((a, b) => a.horario_inicio.localeCompare(b.horario_inicio)),
          })),
        };
      })
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }

  private dataLocal(valor: string): Date {
    return new Date(`${valor}T00:00:00`);
  }

  private isoLocal(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }
}
