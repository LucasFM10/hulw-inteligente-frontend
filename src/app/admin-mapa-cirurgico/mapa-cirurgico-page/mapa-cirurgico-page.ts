import { CommonModule } from '@angular/common';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AdminSidebarComponent } from '../../components/admin-sidebar/admin-sidebar.component';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import { MapaDiario } from '../mapa-diario/mapa-diario';
import { MapaFiltros, filtrosVazios } from '../mapa-filtros/mapa-filtros';
import { MapaItemDetalhes } from '../mapa-item-detalhes/mapa-item-detalhes';
import { ExplicacaoAlocacao, FiltrosMapaCirurgico, MapaCirurgico, MapaCirurgicoItem, ModoMapa, ResumoBateMapa } from '../mapa-cirurgico.models';
import { MapaCirurgicoService } from '../mapa-cirurgico.service';
import { MapaSemanal } from '../mapa-semanal/mapa-semanal';
import { ResumoBateMapaPanel } from '../resumo-bate-mapa/resumo-bate-mapa';

@Component({
  selector: 'app-mapa-cirurgico-page',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule, AdminSidebarComponent, MapaFiltros,
    MapaDiario, MapaSemanal, MapaItemDetalhes, ResumoBateMapaPanel, RotuloEnumPipe,
  ],
  templateUrl: './mapa-cirurgico-page.html',
  styleUrl: './mapa-cirurgico-page.css',
})
export class MapaCirurgicoPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(MapaCirurgicoService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly subscriptions = new Subscription();

  modo: ModoMapa = 'diario';
  dataSelecionada = this.formatarData(new Date());
  filtros: FiltrosMapaCirurgico = filtrosVazios();
  mapa: MapaCirurgico | null = null;
  carregando = false;
  erro = '';
  exportando: 'pdf' | 'xlsx' | null = null;
  incluirBateMapa = false;

  itemSelecionado: MapaCirurgicoItem | null = null;
  explicacao: ExplicacaoAlocacao | null = null;
  carregandoExplicacao = false;
  erroExplicacao = '';
  resumoBateMapa: ResumoBateMapa | null = null;
  carregandoBateMapa = false;

  ngOnInit(): void {
    this.modo = this.route.snapshot.data['modo'] as ModoMapa;
    this.subscriptions.add(this.route.queryParamMap.subscribe(params => {
      this.dataSelecionada = params.get(this.chaveData()) || this.formatarData(new Date());
      this.filtros = {
        agenda_id: params.get('agenda_id') || '',
        area: params.get('area') || '',
        sala_id: params.get('sala_id') || '',
        especialidade_id: params.get('especialidade_id') || '',
        cirurgiao_id: params.get('cirurgiao_id') || '',
        status: params.get('status') || '',
        prontidao: params.get('prontidao') || '',
        somente_alertas: params.get('somente_alertas') === 'true',
      };
      this.carregar();
    }));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  carregar(): void {
    this.carregando = true;
    this.erro = '';
    this.service.consultar(this.modo, this.dataSelecionada, this.filtros).subscribe({
      next: mapa => {
        this.mapa = mapa;
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: erro => {
        this.mapa = null;
        this.carregando = false;
        this.erro = this.mensagemErro(erro, 'Não foi possível carregar o mapa cirúrgico.');
        this.cdr.detectChanges();
      },
    });
  }

  navegar(direcao: -1 | 1): void {
    const dias = this.modo === 'diario' ? direcao : direcao * 7;
    this.atualizarData(this.somarDias(this.dataSelecionada, dias));
  }

  irHoje(): void {
    this.atualizarData(this.formatarData(new Date()));
  }

  selecionarData(valor: string): void {
    if (valor) this.atualizarData(valor);
  }

  alternarModo(modo: ModoMapa): void {
    if (modo === this.modo) return;
    this.router.navigate(['/admin/programacao/mapa', modo], {
      queryParams: { ...this.queryFiltros(this.filtros), [modo === 'diario' ? 'data' : 'inicio']: this.dataSelecionada },
    });
  }

  abrirDia(data: string): void {
    this.router.navigate(['/admin/programacao/mapa/diario'], {
      queryParams: { ...this.queryFiltros(this.filtros), data },
    });
  }

  aplicarFiltros(filtros: FiltrosMapaCirurgico): void {
    this.filtros = filtros;
    this.atualizarUrl();
  }

  limparFiltros(): void {
    this.filtros = filtrosVazios();
    this.atualizarUrl();
  }

  abrirItem(item: MapaCirurgicoItem): void {
    this.itemSelecionado = item;
    this.explicacao = null;
    this.erroExplicacao = '';
    this.carregandoExplicacao = true;
    this.service.obterExplicacao(item.id).subscribe({
      next: explicacao => {
        this.explicacao = explicacao;
        this.carregandoExplicacao = false;
        this.cdr.detectChanges();
      },
      error: erro => {
        this.carregandoExplicacao = false;
        this.erroExplicacao = this.mensagemErro(erro, 'Explicação indisponível.');
        this.cdr.detectChanges();
      },
    });
  }

  fecharItem(): void {
    this.itemSelecionado = null;
    this.explicacao = null;
  }

  abrirBateMapa(): void {
    const agenda = this.mapa?.agendas.find(a => a.id === this.filtros.agenda_id && !!a.proposta_origem_id)
      || this.mapa?.agendas.find(a => !!a.proposta_origem_id);
    if (!agenda) {
      this.erro = 'O período selecionado não possui agenda convertida com histórico de Bate Mapa.';
      return;
    }
    this.carregandoBateMapa = true;
    this.service.obterBateMapa(agenda.id).subscribe({
      next: resumo => {
        this.resumoBateMapa = resumo;
        this.carregandoBateMapa = false;
        this.cdr.detectChanges();
      },
      error: erro => {
        this.carregandoBateMapa = false;
        this.erro = this.mensagemErro(erro, 'Resumo do Bate Mapa indisponivel.');
        this.cdr.detectChanges();
      },
    });
  }

  exportar(formato: 'pdf' | 'xlsx'): void {
    if (!this.mapa || this.exportando) return;
    this.exportando = formato;
    this.erro = '';
    this.service.exportar(formato, this.mapa.periodo_inicio, this.mapa.periodo_fim, this.filtros, this.incluirBateMapa).subscribe({
      next: resposta => {
        this.baixarArquivo(resposta, formato);
        this.exportando = null;
        this.cdr.detectChanges();
      },
      error: erro => {
        this.exportando = null;
        this.erro = this.mensagemErro(erro, `Não foi possível exportar ${formato.toUpperCase()}.`);
        this.cdr.detectChanges();
      },
    });
  }

  imprimir(): void {
    window.print();
  }

  formatarPeriodo(): string {
    if (!this.mapa) return '';
    const inicio = this.formatarDataBr(this.mapa.periodo_inicio);
    const fim = this.formatarDataBr(this.mapa.periodo_fim);
    return inicio === fim ? inicio : `${inicio} a ${fim}`;
  }

  private atualizarData(data: string): void {
    this.dataSelecionada = data;
    this.atualizarUrl();
  }

  private atualizarUrl(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [this.chaveData()]: this.dataSelecionada, ...this.queryFiltros(this.filtros) },
    });
  }

  private queryFiltros(filtros: FiltrosMapaCirurgico): Record<string, string | boolean | null> {
    return {
      agenda_id: filtros.agenda_id || null,
      area: filtros.area || null,
      sala_id: filtros.sala_id || null,
      especialidade_id: filtros.especialidade_id || null,
      cirurgiao_id: filtros.cirurgiao_id || null,
      status: filtros.status || null,
      prontidao: filtros.prontidao || null,
      somente_alertas: filtros.somente_alertas || null,
    };
  }

  private baixarArquivo(resposta: HttpResponse<Blob>, formato: 'pdf' | 'xlsx'): void {
    if (!resposta.body) return;
    const cabecalho = resposta.headers.get('content-disposition') || '';
    const nome = cabecalho.match(/filename="?([^";]+)"?/i)?.[1] || `mapa-cirurgico.${formato}`;
    const url = URL.createObjectURL(resposta.body);
    const link = document.createElement('a');
    link.href = url;
    link.download = nome;
    link.click();
    URL.revokeObjectURL(url);
  }

  private mensagemErro(erro: unknown, padrao: string): string {
    if (erro instanceof HttpErrorResponse) {
      const detalhe: unknown = erro.error?.detail;
      if (typeof detalhe === 'string') return detalhe;
      if (erro.status === 401 || erro.status === 403) return 'Você não possui permissão para consultar este mapa.';
    }
    return padrao;
  }

  private chaveData(): 'data' | 'inicio' {
    return this.modo === 'diario' ? 'data' : 'inicio';
  }

  private somarDias(valor: string, dias: number): string {
    const data = this.dataLocal(valor);
    data.setDate(data.getDate() + dias);
    return this.formatarData(data);
  }

  private dataLocal(valor: string): Date {
    const [ano, mes, dia] = valor.split('-').map(Number);
    return new Date(ano, mes - 1, dia);
  }

  private formatarData(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private formatarDataBr(valor: string): string {
    const [ano, mes, dia] = valor.split('-');
    return `${dia}/${mes}/${ano}`;
  }
}
