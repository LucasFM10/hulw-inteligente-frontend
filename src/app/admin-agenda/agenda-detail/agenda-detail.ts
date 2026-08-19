import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { AgendaService, AgendaCirurgica, SessaoCirurgica, ItemAgendaCirurgica, EntradaFilaElegivel, SalaCirurgica, Profissional, StatusProntidaoOperacional, CategoriaImpedimentoProntidao, ProntidaoOperacionalUpdate, StatusDesfechoCirurgico, RegistrarDesfechoRequest, DesfechoCirurgicoResponse, AlteracaoAgenda } from '../agenda';


import { AdminSidebarComponent } from '../../components/admin-sidebar/admin-sidebar.component';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';

@Component({
  selector: 'app-agenda-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgxMaterialTimepickerModule, DragDropModule, AdminSidebarComponent, RotuloEnumPipe],
  templateUrl: './agenda-detail.html'
})
export class AgendaDetail implements OnInit {
  agendaService = inject(AgendaService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);

  agendaId = '';
  agenda?: AgendaCirurgica;
  todasElegiveis: EntradaFilaElegivel[] = [];
  elegiveis: EntradaFilaElegivel[] = [];
  
  salas: SalaCirurgica[] = [];
  profissionais: Profissional[] = [];

  get salasAtivas() {
    return this.salas.filter(s => s.ativa);
  }

  loading = false;
  erro = '';
  sucesso = '';
  
  // Filtros elegiveis
  busca = '';

  // Nova Sessão
  novaSessaoData = '';
  novaSessaoHoraInicio = '';
  novaSessaoHoraFim = '';
  novaSessaoSalaId = '';
  novaSessaoResponsavelId = '';
  sessaoEmEdicaoId = '';
  sessaoSelecionadaId = '';

  get agendaDataMinima(): string {
    if (!this.agenda) return '';
    return `${this.agenda.ano}-${String(this.agenda.mes).padStart(2, '0')}-01`;
  }

  get agendaDataMaxima(): string {
    if (!this.agenda) return '';
    const ultimoDia = new Date(this.agenda.ano, this.agenda.mes, 0).getDate();
    return `${this.agenda.ano}-${String(this.agenda.mes).padStart(2, '0')}-${String(ultimoDia).padStart(2, '0')}`;
  }

  // Modais de Adicionar/Editar Item
  modalAdicionarAberto = false;
  modalEditarAberto = false;
  
  pacienteAdicionando: EntradaFilaElegivel | null = null;
  itemEmEdicao: ItemAgendaCirurgica | null = null;
  itemSessaoId: string = '';
  
  formItem = {
    horario_inicio: '',
    horario_fim: '',
    medico_id: '',
    sala_id: '',
    observacoes: ''
  };
  
  erroModal = '';
  loadingModal = false;
  justificativaAjuste = '';
  alteracoesAgenda: AlteracaoAgenda[] = [];
  historicoAberto = false;

  // --- Modal Preenchimento Automático (Fase 7) ---
  modalPreenchimentoAberto = false;
  preenchimentoSessaoId = '';
  formPreenchimento = {
    sala_id: ''
  };
  resultadoPreenchimento: any = null;

  // Modais de Substituição
  modalSubstitutosAberto = false;
  substitutos: EntradaFilaElegivel[] = [];
  itemSubstituicao: ItemAgendaCirurgica | null = null;
  itemSubstituicaoSessaoId = '';

  // Modais de Desfecho (Fase 6 / Épico 3)
  modalDesfechoAberto = false;
  itemDesfecho: ItemAgendaCirurgica | null = null;
  itemDesfechoSessaoId = '';
  desfechoForm: {
    status: StatusDesfechoCirurgico;
    motivo: string;
    observacoes: string;
  } = {
    status: 'REALIZADA',
    motivo: '',
    observacoes: ''
  };
  motivosNaoRealizacao = [
    'PACIENTE_FALTOU',
    'PACIENTE_RECUSOU_NO_DIA',
    'FALTA_LEITO',
    'FALTA_MATERIAL',
    'FALTA_EQUIPE',
    'FALTA_SALA',
    'CONDICAO_CLINICA_INADEQUADA',
    'SUSPENSAO_MEDICA',
    'URGENCIA_OCUPOU_SALA',
    'PROBLEMA_ADMINISTRATIVO',
    'OUTRO'
  ];

  getMotivoLabel(motivo?: string | null): string {
    if (!motivo) return '';
    const map: Record<string, string> = {
      PACIENTE_FALTOU: 'Paciente Faltou',
      PACIENTE_RECUSOU_NO_DIA: 'Paciente Recusou no Dia',
      FALTA_LEITO: 'Falta de Leito',
      FALTA_MATERIAL: 'Falta de Material',
      FALTA_EQUIPE: 'Falta de Equipe',
      FALTA_SALA: 'Falta de Sala',
      CONDICAO_CLINICA_INADEQUADA: 'Condição Clínica Inadequada',
      SUSPENSAO_MEDICA: 'Suspensão Médica',
      URGENCIA_OCUPOU_SALA: 'Urgência Ocupou a Sala',
      PROBLEMA_ADMINISTRATIVO: 'Problema Administrativo',
      OUTRO: 'Outro'
    };
    return map[motivo] || motivo;
  }

  getDesfechoStatusLabel(status?: string | null): string {
    if (!status || status === 'NAO_INFORMADO') return 'Não informado';
    const map: Record<string, string> = {
      REALIZADA: 'Realizada',
      NAO_REALIZADA: 'Não realizada',
      CANCELADA_ANTECIPADAMENTE: 'Cancelada antecipadamente'
    };
    return map[status] || status;
  }

  getDesfechoBadgeClass(status?: string | null): string {
    if (!status || status === 'NAO_INFORMADO') return 'bg-slate-100 text-slate-600 border-slate-200';
    switch (status) {
      case 'REALIZADA':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'NAO_REALIZADA':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'CANCELADA_ANTECIPADAMENTE':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  }

  // --- Modal Prontidão Operacional ---
  modalProntidaoAberto = false;
  itemProntidao: ItemAgendaCirurgica | null = null;
  itemProntidaoSessaoId = '';
  prontidaoForm = {
    status: 'NAO_AVALIADO' as StatusProntidaoOperacional,
    categoria: null as CategoriaImpedimentoProntidao | null,
    observacoes: ''
  };
  loadingProntidaoModal = false;
  erroProntidaoModal = '';

  categoriasImpedimento: { value: CategoriaImpedimentoProntidao; label: string }[] = [
    { value: 'PACIENTE', label: 'Paciente' },
    { value: 'SALA', label: 'Sala' },
    { value: 'EQUIPE', label: 'Equipe' },
    { value: 'EQUIPAMENTO', label: 'Equipamento' },
    { value: 'MATERIAL', label: 'Material' },
    { value: 'OPME', label: 'OPME' },
    { value: 'OUTRO', label: 'Outro' }
  ];

  getProntidaoStatusLabel(status?: string): string {
    const map: Record<string, string> = {
      NAO_AVALIADO: 'Não avaliado',
      PENDENTE: 'Pendente',
      PRONTO: 'Pronto',
      IMPEDIMENTO: 'Impedimento'
    };
    return map[status || 'NAO_AVALIADO'] || 'Não avaliado';
  }

  getProntidaoCategoriaLabel(cat?: string | null): string {
    if (!cat) return '';
    const map: Record<string, string> = {
      PACIENTE: 'Paciente',
      SALA: 'Sala',
      EQUIPE: 'Equipe',
      EQUIPAMENTO: 'Equipamento',
      MATERIAL: 'Material',
      OPME: 'OPME',
      OUTRO: 'Outro'
    };
    return map[cat] || cat;
  }

  getProntidaoBadgeClass(status?: string): string {
    const s = status || 'NAO_AVALIADO';
    switch (s) {
      case 'PRONTO':
        return 'bg-emerald-50 text-emerald-800 ring-emerald-600/30';
      case 'IMPEDIMENTO':
        return 'bg-rose-50 text-rose-800 ring-rose-600/30';
      case 'PENDENTE':
        return 'bg-amber-50 text-amber-800 ring-amber-600/30';
      case 'NAO_AVALIADO':
      default:
        return 'bg-slate-100 text-slate-700 ring-slate-300';
    }
  }

  abrirModalProntidao(sessaoId: string, item: ItemAgendaCirurgica) {
    this.itemProntidaoSessaoId = sessaoId;
    this.itemProntidao = item;
    this.prontidaoForm = {
      status: (item.prontidao_status || 'NAO_AVALIADO') as StatusProntidaoOperacional,
      categoria: (item.prontidao_categoria_impedimento || null) as CategoriaImpedimentoProntidao | null,
      observacoes: item.prontidao_observacoes || ''
    };
    this.erroProntidaoModal = '';
    this.loadingProntidaoModal = false;
    this.modalProntidaoAberto = true;
  }

  fecharModalProntidao() {
    this.modalProntidaoAberto = false;
    this.itemProntidao = null;
    this.itemProntidaoSessaoId = '';
    this.erroProntidaoModal = '';
    this.loadingProntidaoModal = false;
  }

  onProntidaoStatusChange(novoStatus: StatusProntidaoOperacional) {
    this.prontidaoForm.status = novoStatus;
    if (novoStatus !== 'IMPEDIMENTO') {
      this.prontidaoForm.categoria = null;
    }
    if (novoStatus === 'NAO_AVALIADO') {
      this.prontidaoForm.observacoes = '';
    }
  }

  salvarProntidao() {
    if (!this.itemProntidao || !this.itemProntidaoSessaoId || this.loadingProntidaoModal) return;


    if (this.prontidaoForm.status === 'IMPEDIMENTO' && !this.prontidaoForm.categoria) {
      this.erroProntidaoModal = 'É obrigatório selecionar a categoria do impedimento.';
      return;
    }

    this.loadingProntidaoModal = true;
    this.erroProntidaoModal = '';

    const payload: ProntidaoOperacionalUpdate = {
      prontidao_status: this.prontidaoForm.status,
      prontidao_categoria_impedimento: this.prontidaoForm.status === 'IMPEDIMENTO' ? this.prontidaoForm.categoria : null,
      prontidao_observacoes: this.prontidaoForm.status !== 'NAO_AVALIADO' && this.prontidaoForm.observacoes.trim() ? this.prontidaoForm.observacoes.trim() : null
    };

    this.agendaService.atualizarProntidao(this.itemProntidaoSessaoId, this.itemProntidao.id, payload).subscribe({
      next: (res) => {
        if (this.agenda?.sessoes) {
          const sessao = this.agenda.sessoes.find(s => s.id === this.itemProntidaoSessaoId);
          if (sessao?.itens) {
            const itemLocal = sessao.itens.find(i => i.id === this.itemProntidao?.id);
            if (itemLocal) {
              itemLocal.prontidao_status = res.prontidao_status;
              itemLocal.prontidao_categoria_impedimento = res.prontidao_categoria_impedimento;
              itemLocal.prontidao_observacoes = res.prontidao_observacoes;
              itemLocal.prontidao_avaliado_em = res.prontidao_avaliado_em;
              itemLocal.prontidao_avaliado_por_id = res.prontidao_avaliado_por_id;
            }
          }
        }
        this.sucesso = 'Prontidão operacional atualizada com sucesso!';
        setTimeout(() => this.sucesso = '', 4000);
        this.fecharModalProntidao();
      },
      error: (err) => {
        this.loadingProntidaoModal = false;
        if (err.status === 422) {
          this.erroProntidaoModal = 'Inconsistência nos dados de prontidão fornecidos.';
        } else if (err.error?.detail) {
          this.erroProntidaoModal = typeof err.error.detail === 'string' ? err.error.detail : 'Erro ao atualizar prontidão.';
        } else {
          this.erroProntidaoModal = 'Erro de comunicação ao salvar a prontidão operacional.';
        }
      }
    });
  }

  // Adicionado trackBy para performance

  trackById(index: number, item: any): string {
    return item.id;
  }

  ngOnInit() {
    this.agendaId = this.route.snapshot.paramMap.get('id') || '';
    if (this.agendaId) {
      this.carregarDados();
    }
    this.carregarListasAuxiliares();
  }

  carregarListasAuxiliares() {
    this.agendaService.listarProfissionais().subscribe(data => this.profissionais = data);
  }

  ordenarItens(itens: ItemAgendaCirurgica[]) {
    itens.sort((a, b) => {
      if (a.horario_inicio && b.horario_inicio) {
        if (a.horario_inicio !== b.horario_inicio) {
          return a.horario_inicio.localeCompare(b.horario_inicio);
        }
      } else if (a.horario_inicio && !b.horario_inicio) {
        return -1;
      } else if (!a.horario_inicio && b.horario_inicio) {
        return 1;
      }

      if (a.ordem !== null && a.ordem !== undefined && b.ordem !== null && b.ordem !== undefined) {
        if (a.ordem !== b.ordem) return a.ordem - b.ordem;
      } else if (a.ordem !== null && a.ordem !== undefined) {
        return -1;
      } else if (b.ordem !== null && b.ordem !== undefined) {
        return 1;
      }

      const nomeA = a.paciente_nome || '';
      const nomeB = b.paciente_nome || '';
      return nomeA.localeCompare(nomeB);
    });
  }

  carregarDados() {
    this.loading = true;
    this.erro = '';
    
    this.agendaService.obterAgenda(this.agendaId).subscribe({
      next: (data) => {
        this.agenda = data;
        this.agendaService.listarSalas(this.agenda.especialidade_id).subscribe((salas) => {
          this.salas = salas;
          this.cdr.detectChanges();
        });
        if (!this.novaSessaoData || this.novaSessaoData < this.agendaDataMinima || this.novaSessaoData > this.agendaDataMaxima) {
          this.novaSessaoData = this.agendaDataMinima;
        }
        if (this.agenda?.sessoes?.length) {
          if (!this.sessaoSelecionadaId) {
            this.sessaoSelecionadaId = this.agenda.sessoes[0].id;
          }
          this.agenda.sessoes.forEach(s => {
            if (s.itens) this.ordenarItens(s.itens);
          });
        }
        this.carregarElegiveis();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erro = 'Erro ao carregar detalhes da agenda.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  carregarElegiveis() {
    const filtros: any = {};
    if (this.agenda?.especialidade_id) {
      filtros.especialidade_id = this.agenda.especialidade_id;
    }
    this.agendaService.listarElegiveis(filtros).subscribe({
      next: (data) => {
        this.todasElegiveis = data;
        this.aplicarBuscaElegiveis();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erro = 'Erro ao carregar pacientes elegíveis.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  aplicarBuscaElegiveis() {
    if (!this.busca.trim()) {
      this.elegiveis = [...this.todasElegiveis];
    } else {
      const termo = this.busca.toLowerCase().trim();
      this.elegiveis = this.todasElegiveis.filter(p => 
        p.paciente_nome.toLowerCase().includes(termo) || 
        (p.procedimento && p.procedimento.toLowerCase().includes(termo))
      );
    }
    this.cdr.detectChanges();
  }

  criarSessao() {
    if (!this.novaSessaoData || !this.novaSessaoHoraInicio || !this.novaSessaoHoraFim || !this.novaSessaoSalaId) {
      alert('Sala, data, hora de início e hora de fim são obrigatórios para a sessão');
      return;
    }
    if (this.agenda?.status !== 'RASCUNHO') {
      alert('Só é possível adicionar sessões em agenda de Rascunho.');
      return;
    }
    if (this.novaSessaoData < this.agendaDataMinima || this.novaSessaoData > this.agendaDataMaxima) {
      alert('A data da sessão deve pertencer ao mês e ano da agenda.');
      return;
    }
    this.loading = true;
    const payload: Partial<SessaoCirurgica> = {
      data: this.novaSessaoData,
      hora_inicio: this.novaSessaoHoraInicio + ':00',
      hora_fim: this.novaSessaoHoraFim + ':00',
      sala_id: this.novaSessaoSalaId,
      responsavel_id: this.novaSessaoResponsavelId || null,
    };
    const operacao = this.sessaoEmEdicaoId
      ? this.agendaService.atualizarSessao(this.sessaoEmEdicaoId, payload)
      : this.agendaService.criarSessao(this.agendaId, payload);
    operacao.subscribe({
      next: () => {
        this.sucesso = this.sessaoEmEdicaoId ? 'Sessão atualizada!' : 'Sessão criada!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.carregarDados();
        this.novaSessaoData = this.agendaDataMinima;
        this.novaSessaoHoraInicio = '';
        this.novaSessaoHoraFim = '';
        this.novaSessaoSalaId = '';
        this.novaSessaoResponsavelId = '';
        this.sessaoEmEdicaoId = '';
      },
      error: (err) => {
        this.erro = err.error?.detail || 'Erro ao criar sessão';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  iniciarEdicaoSessao(sessao: SessaoCirurgica) {
    if (sessao.status !== 'RASCUNHO' || (sessao.itens?.length || 0) > 0) return;
    this.sessaoEmEdicaoId = sessao.id;
    this.novaSessaoData = sessao.data;
    this.novaSessaoHoraInicio = sessao.hora_inicio.slice(0, 5);
    this.novaSessaoHoraFim = sessao.hora_fim.slice(0, 5);
    this.novaSessaoSalaId = sessao.sala_id;
    this.novaSessaoResponsavelId = sessao.responsavel_id || '';
  }

  cancelarEdicaoSessao() {
    this.sessaoEmEdicaoId = '';
    this.novaSessaoData = this.agendaDataMinima;
    this.novaSessaoHoraInicio = '';
    this.novaSessaoHoraFim = '';
    this.novaSessaoSalaId = '';
    this.novaSessaoResponsavelId = '';
  }

  removerSessao(sessaoId: string) {
    if (!confirm('Tem certeza que deseja excluir esta sessão?')) return;
    this.loading = true;
    this.agendaService.removerSessao(sessaoId).subscribe({
      next: () => {
        this.sucesso = 'Sessão excluída com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        if (this.sessaoSelecionadaId === sessaoId) {
          this.sessaoSelecionadaId = '';
        }
        this.carregarDados();
      },
      error: (err) => {
        this.erro = err.error?.detail || 'Erro ao excluir sessão.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  consolidarSessao(sessaoId: string) {
    if (!confirm('Deseja consolidar esta sessão? Não será possível adicionar ou editar itens após a consolidação.')) return;
    this.loading = true;
    this.agendaService.consolidarSessao(sessaoId).subscribe({
      next: () => {
        this.sucesso = 'Sessão consolidada com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.carregarDados();
      },
      error: (err) => {
        this.erro = err.error?.detail || 'Erro ao consolidar sessão.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelarSessao(sessaoId: string) {
    const motivo = prompt('Informe o motivo do cancelamento da sessão:');
    if (motivo === null) return;
    this.loading = true;
    this.agendaService.cancelarSessao(sessaoId, { observacoes: motivo }).subscribe({
      next: () => {
        this.sucesso = 'Sessão cancelada com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.carregarDados();
      },
      error: (err) => {
        this.erro = err.error?.detail || 'Erro ao cancelar sessão.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ===================== LÓGICA DO MODAL =====================
  
  validarHorariosEdicao(): boolean {
    this.erroModal = '';
    if (this.formItem.horario_inicio && this.formItem.horario_fim) {
      if (this.formItem.horario_fim <= this.formItem.horario_inicio) {
        this.erroModal = 'O horário de fim deve ser posterior ao de início.';
        return false;
      }
    }
    return true;
  }

  abrirModalAdicionar(paciente: EntradaFilaElegivel) {
    if (!this.sessaoSelecionadaId) {
      alert('Selecione uma sessão para adicionar o paciente.');
      return;
    }
    this.pacienteAdicionando = paciente;
    this.erroModal = '';
    this.justificativaAjuste = '';
    this.formItem = { horario_inicio: '', horario_fim: '', medico_id: '', sala_id: '', observacoes: '' };
    this.modalAdicionarAberto = true;
  }

  fecharModalAdicionar() {
    this.modalAdicionarAberto = false;
    this.pacienteAdicionando = null;
    this.erroModal = '';
  }

  getSessaoSelecionada() {
    return this.agenda?.sessoes?.find(s => s.id === this.sessaoSelecionadaId);
  }

  getNomeCirurgiaoSessao(): string {
    const sessao = this.getSessaoSelecionada();
    if (!sessao || !sessao.responsavel_id) return 'Não informado';
    const prof = this.profissionais.find(p => p.id === sessao.responsavel_id);
    return prof ? prof.nome : 'Não informado';
  }

  confirmarAdicionarItem() {
    if (!this.pacienteAdicionando || !this.sessaoSelecionadaId) return;
    const justificativa = this.justificativaAjuste.trim();
    if (!justificativa) {
      this.erroModal = 'Informe a justificativa da inclusão.';
      return;
    }
    
    this.loadingModal = true;
    
    const payload: any = { entrada_fila_id: this.pacienteAdicionando.id, justificativa };
    if (this.formItem.medico_id) payload.medico_id = this.formItem.medico_id;

    this.agendaService.adicionarItem(this.sessaoSelecionadaId, payload).subscribe({
      next: (resultado) => {
        const sessao = this.agenda?.sessoes?.find(s => s.id === this.sessaoSelecionadaId);
        if (sessao) sessao.itens = resultado.itens;
        this.todasElegiveis = this.todasElegiveis.filter(e => e.id !== this.pacienteAdicionando!.id);
        this.aplicarBuscaElegiveis();
        
        this.fecharModalAdicionar();
        this.sucesso = 'Paciente adicionado à sessão!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.loadingModal = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erroModal = err.error?.detail || 'Erro ao adicionar paciente';
        this.loadingModal = false;
        this.cdr.detectChanges();
      }
    });
  }

  abrirModalEditar(sessaoId: string, item: ItemAgendaCirurgica) {
    const sessao = this.agenda?.sessoes?.find(s => s.id === sessaoId);
    if (sessao?.status === 'CANCELADA' || sessao?.status === 'CONSOLIDADA') {
      alert('Não é possível editar itens em sessões Canceladas ou Consolidadas.');
      return;
    }
    if (item.status === 'CIRURGIA_CANCELADA' || item.status === 'CIRURGIA_REALIZADA') {
      alert('Não é possível editar um item Cancelado ou Realizado.');
      return;
    }

    this.itemEmEdicao = item;
    this.itemSessaoId = sessaoId;
    this.erroModal = '';
    this.justificativaAjuste = '';
    this.formItem = {
      horario_inicio: item.horario_inicio ? item.horario_inicio.substring(0, 5) : '',
      horario_fim: item.horario_fim ? item.horario_fim.substring(0, 5) : '',
      medico_id: item.medico_id || '',
      sala_id: item.sala_id || '',
      observacoes: item.observacoes || ''
    };
    this.modalEditarAberto = true;
  }

  fecharModalEditar() {
    this.modalEditarAberto = false;
    this.itemEmEdicao = null;
    this.erroModal = '';
  }

  confirmarEditarItem() {
    if (!this.itemEmEdicao || !this.itemSessaoId) return;
    const justificativa = this.justificativaAjuste.trim();
    if (!this.formItem.medico_id) {
      this.erroModal = 'Selecione o novo profissional.';
      return;
    }
    if (!justificativa) {
      this.erroModal = 'Informe a justificativa da troca de profissional.';
      return;
    }
    
    this.loadingModal = true;
    
    this.agendaService.trocarProfissional(this.itemEmEdicao.id, this.formItem.medico_id, justificativa).subscribe({
      next: (resultado) => {
        const sessao = this.agenda?.sessoes?.find(s => s.id === this.itemSessaoId);
        if (sessao) sessao.itens = resultado.itens;
        
        this.fecharModalEditar();
        this.sucesso = 'Dados do paciente atualizados com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.loadingModal = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erroModal = err.error?.detail || 'Erro ao atualizar paciente';
        this.loadingModal = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ===================== FIM LÓGICA DO MODAL =====================

  // ===================== MODAL DE SUBSTITUIÇÃO =====================
  
  abrirModalSubstituir(sessaoId: string, item: ItemAgendaCirurgica) {
    if (this.agenda?.status !== 'RASCUNHO') {
      alert('Só é possível substituir em agenda de Rascunho.');
      return;
    }
    const sessao = this.agenda?.sessoes?.find(s => s.id === sessaoId);
    if (sessao?.status !== 'RASCUNHO') {
      alert('Só é possível substituir pacientes em uma sessão de Rascunho.');
      return;
    }
    
    this.itemSubstituicao = item;
    this.itemSubstituicaoSessaoId = sessaoId;
    this.substitutos = [];
    this.erroModal = '';
    this.justificativaAjuste = '';
    this.modalSubstitutosAberto = true;
    this.loadingModal = true;
    
    this.agendaService.listarSubstitutos(sessaoId, item.id).subscribe({
      next: (data) => {
        this.substitutos = data;
        this.loadingModal = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erroModal = 'Erro ao carregar substitutos.';
        this.loadingModal = false;
        this.cdr.detectChanges();
      }
    });
  }

  fecharModalSubstituir() {
    this.modalSubstitutosAberto = false;
    this.itemSubstituicao = null;
    this.substitutos = [];
    this.erroModal = '';
  }

  confirmarSubstituicao(novoPaciente: EntradaFilaElegivel) {
    if (!this.itemSubstituicao || !this.itemSubstituicaoSessaoId) return;
    const justificativa = this.justificativaAjuste.trim();
    if (!justificativa) {
      this.erroModal = 'Informe a justificativa da substituição.';
      return;
    }
    
    this.loadingModal = true;
    this.agendaService.substituirItem(this.itemSubstituicaoSessaoId, this.itemSubstituicao.id, novoPaciente.id, justificativa).subscribe({
      next: (resultado) => {
        const sessao = this.agenda?.sessoes?.find(s => s.id === this.itemSubstituicaoSessaoId);
        if (sessao) sessao.itens = resultado.itens;
        
        this.carregarElegiveis(); // Reload elegiveis
        this.fecharModalSubstituir();
        this.sucesso = 'Paciente substituído com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.loadingModal = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erroModal = err.error?.detail || 'Erro ao substituir paciente.';
        this.loadingModal = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ===================== FIM MODAL DE SUBSTITUIÇÃO =====================

  enviarLinkConfirmacao(sessaoId: string, item: ItemAgendaCirurgica) {
    if (!confirm(`Deseja gerar o link de confirmação para ${item.paciente_nome}?`)) return;
    
    this.agendaService.enviarLinkConfirmacao(sessaoId, item.id).subscribe({
      next: (res) => {
        // Atualizar status localmente
        const sessao = this.agenda?.sessoes?.find(s => s.id === sessaoId);
        if (sessao && sessao.itens) {
          const index = sessao.itens.findIndex(i => i.id === item.id);
          if (index !== -1) {
            sessao.itens[index].status = 'AGUARDANDO_CONFIRMACAO' as any;
          }
        }
        
        // Simular o envio mostrando o link pro admin copiar (para MVP)
        prompt('Link gerado com sucesso! Simulação do WhatsApp: copie o link abaixo.', window.location.origin + res.link);
        this.cdr.detectChanges();
      },
      error: (err) => {
        alert(err.error?.detail || 'Erro ao gerar link de confirmação');
      }
    });
  }

  removerItem(sessaoId: string, item: ItemAgendaCirurgica) {
    const justificativa = this.solicitarJustificativa('Justificativa da remoção:');
    if (!justificativa) return;
    
    this.loading = true;
    this.agendaService.removerItem(sessaoId, item.id, justificativa).subscribe({
      next: (resultado) => {
        const sessao = this.agenda?.sessoes?.find(s => s.id === sessaoId);
        if (sessao) sessao.itens = resultado.itens;
        this.carregarElegiveis();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erro = 'Erro ao remover item.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }


  consolidarAgenda() {
    if (!confirm('Deseja consolidar a agenda? Ela não poderá mais receber adições.')) return;
    
    this.loading = true;
    this.agendaService.consolidarAgenda(this.agendaId).subscribe({
      next: () => {
        this.sucesso = 'Agenda consolidada com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.carregarDados();
      },
      error: (err) => {
        this.erro = err.error?.detail || 'Erro ao consolidar';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelarAgenda() {
    if (!confirm('ATENÇÃO: Cancelar a agenda removerá todos os itens e eles voltarão para a fila de elegíveis. Continuar?')) return;
    
    const motivo = prompt('Informe o motivo do cancelamento da agenda:');
    if (motivo === null) return;
    this.loading = true;
    this.agendaService.cancelarAgenda(this.agendaId, { observacoes: motivo }).subscribe({
      next: () => {
        this.sucesso = 'Agenda cancelada com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.carregarDados();
      },
      error: (err) => {
        this.erro = err.error?.detail || 'Erro ao cancelar agenda';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getBuscaAtivaLabel(status: string): string {
    const labels: any = {
      'PENDENTE': 'Pendente',
      'MENSAGEM_ENVIADA': 'Mensagem Enviada',
      'CONFIRMADO_PACIENTE': 'Confirmado',
      'CANCELADO_PACIENTE': 'Cancelado pelo Paciente'
    };
    return labels[status] || status;
  }

  getBuscaAtivaBadge(status: string): string {
    const map: any = {
      'PENDENTE': 'bg-slate-100 text-slate-700 border border-slate-200',
      'MENSAGEM_ENVIADA': 'bg-blue-50 text-blue-700 border border-blue-200',
      'CONFIRMADO_PACIENTE': 'bg-green-50 text-green-700 border border-green-200',
      'CANCELADO_PACIENTE': 'bg-red-50 text-red-700 border border-red-200'
    };
    return map[status] || 'bg-slate-100 text-slate-700 border border-slate-200';
  }

  voltar() {
    this.router.navigate(['/admin/agenda']);
  }

  abrirModalDesfecho(sessaoId: string, item: ItemAgendaCirurgica, statusInicial?: StatusDesfechoCirurgico) {
    const sessao = this.agenda?.sessoes?.find(s => s.id === sessaoId);
    if (sessao?.status === 'CANCELADA') {
      alert('Não é possível registrar ou corrigir desfecho em sessões Canceladas.');
      return;
    }
    if (this.agenda?.status === 'CANCELADA') {
      alert('Não é possível registrar ou corrigir desfecho em agendas Canceladas.');
      return;
    }

    this.itemDesfecho = item;
    this.itemDesfechoSessaoId = sessaoId;

    // Se o item já possui desfecho registrado (modo de correção)
    if (item.desfecho_status && item.desfecho_status !== 'NAO_INFORMADO') {
      this.desfechoForm = {
        status: item.desfecho_status,
        motivo: item.desfecho_motivo || '',
        observacoes: item.desfecho_observacoes || ''
      };
    } else {
      let st: StatusDesfechoCirurgico = 'REALIZADA';
      if (statusInicial && statusInicial !== 'NAO_INFORMADO') {
        st = statusInicial;
      }
      this.desfechoForm = {
        status: st,
        motivo: '',
        observacoes: ''
      };
    }

    this.erroModal = '';
    this.modalDesfechoAberto = true;
  }

  fecharModalDesfecho() {
    this.modalDesfechoAberto = false;
    this.itemDesfecho = null;
    this.erroModal = '';
  }

  abrirModalPreenchimento(sessaoId: string) {
    this.preenchimentoSessaoId = sessaoId;
    const sessao = this.agenda?.sessoes?.find(item => item.id === sessaoId);
    this.formPreenchimento = {
      sala_id: sessao?.sala_id || ''
    };
    this.resultadoPreenchimento = null;
    this.erroModal = '';
    this.modalPreenchimentoAberto = true;
  }
  
  fecharModalPreenchimento() {
    this.modalPreenchimentoAberto = false;
    this.preenchimentoSessaoId = '';
    this.resultadoPreenchimento = null;
  }
  aplicarPresetHorario(inicio: string, fim: string) {
    this.novaSessaoHoraInicio = inicio;
    this.novaSessaoHoraFim = fim;
  }

  gerarSugestaoCpSat(sessaoId: string) {
    this.preenchimentoSessaoId = sessaoId;
    this.loadingModal = true;
    this.erroModal = '';
    this.resultadoPreenchimento = null;
    this.modalPreenchimentoAberto = true;

    this.agendaService.gerarSugestaoSessao(sessaoId).subscribe({
      next: (res) => {
        this.resultadoPreenchimento = res;
        this.loadingModal = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erroModal = err.error?.detail || 'Erro ao gerar sugestão via CP-SAT.';
        this.loadingModal = false;
        this.cdr.detectChanges();
      }
    });
  }

  revisarPropostaSugestao() {
    if (!this.resultadoPreenchimento?.proposta_id) return;
    const propostaId = this.resultadoPreenchimento.proposta_id;
    this.fecharModalPreenchimento();
    this.router.navigate(['/admin/otimizacao/propostas', propostaId]);
  }

  executarPreenchimento() {
    if (!this.formPreenchimento.sala_id) {
      this.erroModal = "Selecione uma sala cirúrgica padrão.";
      return;
    }
    
    this.loadingModal = true;
    this.erroModal = '';
    this.agendaService.preencherAutomatico(this.preenchimentoSessaoId, this.formPreenchimento).subscribe({
      next: (res) => {
        this.resultadoPreenchimento = res;
        this.loadingModal = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erroModal = err.error?.detail || 'Erro ao obter sugestão de preenchimento.';
        this.loadingModal = false;
        this.cdr.detectChanges();
      }
    });
  }

  confirmarDesfecho() {
    if (!this.itemDesfecho || !this.itemDesfechoSessaoId) return;
    if (this.loadingModal) return;

    const statusSel = this.desfechoForm.status;
    const motivoTrim = this.desfechoForm.motivo ? this.desfechoForm.motivo.trim() : '';
    const obsTrim = this.desfechoForm.observacoes ? this.desfechoForm.observacoes.trim() : '';

    if (!statusSel || statusSel === 'NAO_INFORMADO') {
      this.erroModal = 'Selecione uma situação válida para o desfecho.';
      return;
    }

    if ((statusSel === 'NAO_REALIZADA' || statusSel === 'CANCELADA_ANTECIPADAMENTE') && !motivoTrim) {
      this.erroModal = 'O motivo é obrigatório para cirurgias não realizadas ou canceladas antecipadamente.';
      return;
    }

    const payload: RegistrarDesfechoRequest = {
      status: statusSel as Exclude<StatusDesfechoCirurgico, 'NAO_INFORMADO'>,
      motivo: statusSel === 'REALIZADA' ? (motivoTrim || null) : motivoTrim,
      observacoes: obsTrim || null
    };

    this.modalDesfechoAberto = true;
    this.loadingModal = true;
    this.erroModal = '';

    this.agendaService.registrarDesfecho(
      this.itemDesfechoSessaoId,
      this.itemDesfecho.id,
      payload
    ).subscribe({
      next: (res: DesfechoCirurgicoResponse) => {
        const sessao = this.agenda?.sessoes?.find(s => s.id === this.itemDesfechoSessaoId);
        if (sessao && sessao.itens) {
          const index = sessao.itens.findIndex(i => i.id === this.itemDesfecho?.id);
          if (index !== -1) {
            const itemOriginal = sessao.itens[index];
            sessao.itens[index] = {
              ...itemOriginal,
              status: res.status,
              motivo_cancelamento: res.motivo_cancelamento || undefined,
              desfecho_status: res.desfecho_status,
              desfecho_motivo: res.desfecho_motivo,
              desfecho_observacoes: res.desfecho_observacoes,
              desfecho_registrado_em: res.desfecho_registrado_em,
              desfecho_registrado_por_id: res.desfecho_registrado_por_id
            };
          }
        }

        this.carregarElegiveis();
        this.fecharModalDesfecho();
        this.sucesso = 'Desfecho cirúrgico registrado com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.loadingModal = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erroModal = err.error?.detail || 'Erro ao registrar desfecho.';
        this.loadingModal = false;
        this.cdr.detectChanges();
      }
    });
  }

  getBadgeClass(status: string): string {
    if (!status) return '';
    switch(status) {
      case 'RASCUNHO': return 'bg-yellow-100 text-yellow-800 ring-yellow-600/20';
      case 'CONSOLIDADA': return 'bg-green-100 text-green-800 ring-green-600/20';
      case 'CANCELADA': return 'bg-red-100 text-red-800 ring-red-600/20';
      case 'RASCUNHO_AGENDA': return 'bg-slate-100 text-slate-800 ring-slate-600/20';
      case 'PRE_AGENDADO': return 'bg-blue-100 text-blue-800 ring-blue-600/20';
      case 'AGUARDANDO_CONFIRMACAO': return 'bg-indigo-100 text-indigo-800 ring-indigo-600/20';
      case 'CIRURGIA_AGENDADA': return 'bg-emerald-100 text-emerald-800 ring-emerald-600/20';
      case 'CIRURGIA_REALIZADA': return 'bg-green-100 text-green-800 ring-green-600/20';
      case 'CIRURGIA_CANCELADA': return 'bg-red-100 text-red-800 ring-red-600/20';
      default: return 'bg-gray-100 text-gray-800 ring-gray-600/20';
    }
  }

  getStatusLabel(status: string): string {
    if (!status) return '';
    switch(status) {
      case 'RASCUNHO': return 'Rascunho';
      case 'CONSOLIDADA': return 'Consolidada';
      case 'CANCELADA': return 'Cancelada';
      case 'RASCUNHO_AGENDA': return 'Rascunho (Não Confirmado)';
      case 'PRE_AGENDADO': return 'Pré-agendado';
      case 'AGUARDANDO_CONFIRMACAO': return 'Aguardando Confirmação';
      case 'CIRURGIA_AGENDADA': return 'Cirurgia Agendada';
      case 'CIRURGIA_REALIZADA': return 'Cirurgia Realizada';
      case 'CIRURGIA_CANCELADA': return 'Cirurgia Cancelada';
      default: return status;
    }
  }

  drop(event: CdkDragDrop<ItemAgendaCirurgica[]>, sessaoId: string) {
    const sessao = this.agenda?.sessoes?.find(s => s.id === sessaoId);
    if (!sessao || !sessao.itens || this.agenda?.status !== 'RASCUNHO') return;
    
    // Bloqueia reordenacao de sessoes nao rascunho
    if (sessao.status !== 'RASCUNHO') return;

    // Filtra apenas itens reordenaveis no backend (nao realizados/cancelados)
    const validStatuses = ['RASCUNHO_AGENDA', 'PRE_AGENDADO', 'AGUARDANDO_CONFIRMACAO', 'CIRURGIA_AGENDADA'];
    
    // Validar se o item movido pode ser movido
    const item = sessao.itens[event.previousIndex];
    if (!validStatuses.includes(item.status)) {
      alert('Este item não pode ser reordenado pois já foi realizado ou cancelado.');
      return;
    }
    
    // Validar se destino tbm eh em um slot de item valido (a rigor moveItemInArray lida localmente, 
    // mas se misturar com cancelados fica estranho visualmente. Vamos assumir q o backend resolve. 
    // Mover localmente primeiro:
    moveItemInArray(sessao.itens!, event.previousIndex, event.currentIndex);
    const justificativa = this.solicitarJustificativa('Justificativa da reordenação:');
    if (!justificativa) {
      moveItemInArray(sessao.itens!, event.currentIndex, event.previousIndex);
      return;
    }

    // Pegar apenas os IDs dos itens validos, mantendo a nova ordem visual
    const itemIdsOrdenados = sessao.itens!
      .filter(i => validStatuses.includes(i.status))
      .map(i => i.id);

    // Enviar pro backend
    this.loading = true;
    this.agendaService.reordenarItens(sessao.id, itemIdsOrdenados, justificativa).subscribe({
      next: (resultado) => {
        // O backend retorna apenas os itens válidos. Precisamos mesclar com os cancelados q ficaram na sessão.
        const itensCancelados = sessao.itens!.filter(i => !validStatuses.includes(i.status));
        sessao.itens = [...resultado.itens, ...itensCancelados]; // Cancelados ficam no final pro padrao
        this.ordenarItens(sessao.itens); // ordenarItens original pode interferir se ordenar_por_ordem, entao vamos garantir:
        
        this.sucesso = 'Ordem atualizada com sucesso!';
        setTimeout(() => { this.sucesso = ''; this.cdr.detectChanges(); }, 3000);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        // Reverter mudanca local
        moveItemInArray(sessao.itens!, event.currentIndex, event.previousIndex);
        this.erro = err.error?.detail || 'Erro ao reordenar os itens.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  moverItemParaOutraSessao(item: ItemAgendaCirurgica) {
    const destinos = (this.agenda?.sessoes || []).filter(s => s.id !== item.sessao_id && s.status === 'RASCUNHO');
    if (!destinos.length) {
      this.erro = 'Não existe outra sessão em rascunho disponível.';
      return;
    }
    const opcoes = destinos.map((s, i) => `${i + 1} - ${s.data} ${s.hora_inicio.slice(0, 5)} (${s.sala_nome || 'Sala'})`).join('\n');
    const escolha = prompt(`Selecione a sessão de destino:\n${opcoes}`);
    if (!escolha) return;
    const destino = destinos[Number(escolha) - 1];
    if (!destino) {
      this.erro = 'Sessão de destino inválida.';
      return;
    }
    const justificativa = this.solicitarJustificativa('Justificativa da mudança de sessão:');
    if (!justificativa) return;
    this.loading = true;
    this.agendaService.moverItem(item.id, destino.id, justificativa).subscribe({
      next: () => {
        this.sucesso = 'Item movido e horários recalculados.';
        this.carregarDados();
      },
      error: err => {
        this.erro = err.error?.detail || 'Erro ao mover o item.';
        this.loading = false;
      },
    });
  }

  alternarHistorico() {
    this.historicoAberto = !this.historicoAberto;
    if (!this.historicoAberto) return;
    this.agendaService.listarAlteracoes(this.agendaId).subscribe({
      next: alteracoes => this.alteracoesAgenda = alteracoes,
      error: err => this.erro = err.error?.detail || 'Erro ao carregar o histórico.',
    });
  }

  private solicitarJustificativa(rotulo: string): string | null {
    const valor = prompt(rotulo);
    const normalizado = valor?.trim();
    if (!normalizado) {
      if (valor !== null) this.erro = 'A justificativa é obrigatória.';
      return null;
    }
    return normalizado;
  }
}
