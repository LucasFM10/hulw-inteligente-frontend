import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';

export interface SalaCirurgica {
  id: string;
  nome: string;
  codigo?: string;
  descricao?: string;
  ativa: boolean;
  especialidade_ids: string[];
}

export interface Profissional {
  id: string;
  matricula?: string;
  nome: string;
  especialidade_id?: string;
}

export interface AgendaCirurgica {
  id: string;
  ano: number;
  mes: number;
  especialidade_id?: string;
  especialidade_nome?: string;
  status: string;
  observacoes?: string;
  consolidado_em?: string | null;
  consolidado_por_id?: string | null;
  sessoes?: SessaoCirurgica[];
}

export interface SessaoCirurgica {
  id: string;
  agenda_id: string;
  especialidade_id: string;
  data: string;
  hora_inicio: string;
  hora_fim: string;
  sala_id: string;
  responsavel_id?: string | null;
  status: string;
  observacoes?: string;
  sala_nome?: string;
  itens?: ItemAgendaCirurgica[];
}

export interface PacienteIgnoradoResponse {
  paciente_nome: string;
  motivo: string;
}

export interface PreenchimentoAutomaticoResponse {
  proposta_id: string;
  itens_adicionados: number;
  minutos_ocupados: number;
  minutos_restantes: number;
  pacientes_ignorados: PacienteIgnoradoResponse[];
  sessao: SessaoCirurgica;
}

export type StatusProntidaoOperacional = 'NAO_AVALIADO' | 'PENDENTE' | 'PRONTO' | 'IMPEDIMENTO';

export type CategoriaImpedimentoProntidao =
  | 'PACIENTE'
  | 'SALA'
  | 'EQUIPE'
  | 'EQUIPAMENTO'
  | 'MATERIAL'
  | 'OPME'
  | 'OUTRO';

export type StatusDesfechoCirurgico =
  | 'NAO_INFORMADO'
  | 'REALIZADA'
  | 'NAO_REALIZADA'
  | 'CANCELADA_ANTECIPADAMENTE';

export interface RegistrarDesfechoRequest {
  status: Exclude<StatusDesfechoCirurgico, 'NAO_INFORMADO'>;
  motivo?: string | null;
  observacoes?: string | null;
}

export interface DesfechoCirurgicoResponse {
  id?: string;
  item_agenda_id?: string;
  sessao_id: string;
  status: string;
  motivo_cancelamento?: string | null;
  observacoes?: string | null;
  desfecho_status: StatusDesfechoCirurgico;
  desfecho_motivo?: string | null;
  desfecho_observacoes?: string | null;
  desfecho_registrado_em?: string | null;
  desfecho_registrado_por_id?: string | null;
  paciente_nome?: string;
  procedimento?: string;
  medico_nome?: string;
  sala_nome?: string;
  prioridade?: string;
  medida_judicial?: boolean;
}

export interface ProntidaoOperacionalUpdate {
  prontidao_status: StatusProntidaoOperacional;
  prontidao_categoria_impedimento?: CategoriaImpedimentoProntidao | null;
  prontidao_observacoes?: string | null;
}

export interface ProntidaoOperacionalResponse {
  item_id: string;
  sessao_id: string;
  prontidao_status: StatusProntidaoOperacional;
  prontidao_categoria_impedimento?: CategoriaImpedimentoProntidao | null;
  prontidao_observacoes?: string | null;
  prontidao_avaliado_em?: string | null;
  prontidao_avaliado_por_id?: string | null;
}

export interface ItemAgendaCirurgica {
  id: string;
  sessao_id: string;
  entrada_fila_id: string;
  horario_inicio?: string;
  horario_fim?: string;
  ordem?: number;
  sala_id?: string;
  medico_id?: string;
  status: string;
  motivo_cancelamento?: string;
  observacoes?: string;
  proposta_origem_id?: string | null;
  versao_proposta_origem_id?: string | null;
  item_proposta_origem_id?: string | null;
  aplicado_por_id?: string | null;
  aplicado_em?: string | null;
  paciente_nome?: string;
  procedimento?: string;
  medico_nome?: string;
  sala_nome?: string;
  prioridade?: string;
  medida_judicial?: boolean;
  status_busca_ativa?: string;
  // Campos de Prontidão Operacional
  prontidao_status?: StatusProntidaoOperacional;
  prontidao_categoria_impedimento?: CategoriaImpedimentoProntidao | null;
  prontidao_observacoes?: string | null;
  prontidao_avaliado_em?: string | null;
  prontidao_avaliado_por_id?: string | null;
  // Campos de Desfecho Cirúrgico Simplificado (Épico 3)
  desfecho_status?: StatusDesfechoCirurgico;
  desfecho_motivo?: string | null;
  desfecho_observacoes?: string | null;
  desfecho_registrado_em?: string | null;
  desfecho_registrado_por_id?: string | null;
}


export interface EntradaFilaElegivel {
  id: string;
  paciente_nome: string;
  prontuario?: string;
  telefone: string;
  especialidade?: string;
  procedimento?: string;
  tempo_medio_minutos?: number;
  medico?: string;
  prioridade: string;
  medida_judicial: boolean;
  data_entrada: string;
  tempo_espera_dias: number;
  posicao_fila: number;
  status_busca_ativa?: string;
}

export type TipoAlteracaoAgenda = 'INCLUSAO' | 'REMOCAO' | 'SUBSTITUICAO' | 'REORDENACAO' | 'TROCA_PROFISSIONAL' | 'MUDANCA_SESSAO';

export interface AlteracaoAgenda {
  id: string;
  agenda_id: string;
  sessao_id?: string | null;
  item_agenda_id?: string | null;
  tipo: TipoAlteracaoAgenda;
  estado_anterior_json: Record<string, unknown>;
  estado_posterior_json: Record<string, unknown>;
  justificativa: string;
  alterado_por_id: string;
  alterado_em: string;
}

export interface ResultadoAjusteAgenda {
  alteracao: AlteracaoAgenda;
  itens: ItemAgendaCirurgica[];
}

@Injectable({
  providedIn: 'root'
})
export class AgendaService {
  private http = inject(HttpClient);
  private apiUrl = `${CONFIG.API_URL}/admin/agendas`;
  private ajustesUrl = `${CONFIG.API_URL}/api/admin/agendas`;

  // --- Endpoints Básicos ---
  listarAgendas(filtros?: any): Observable<AgendaCirurgica[]> {
    let params = new HttpParams();
    if (filtros) {
      Object.keys(filtros).forEach(key => {
        if (filtros[key]) params = params.set(key, filtros[key]);
      });
    }
    return this.http.get<AgendaCirurgica[]>(this.apiUrl, { params });
  }

  obterAgenda(id: string): Observable<AgendaCirurgica> {
    return this.http.get<AgendaCirurgica>(`${this.apiUrl}/${id}`);
  }

  criarAgenda(payload: Partial<AgendaCirurgica>): Observable<AgendaCirurgica> {
    return this.http.post<AgendaCirurgica>(this.apiUrl, payload);
  }

  atualizarAgenda(id: string, payload: Partial<AgendaCirurgica>): Observable<AgendaCirurgica> {
    return this.http.patch<AgendaCirurgica>(`${this.apiUrl}/${id}`, payload);
  }

  // --- Regras de Negócio Agenda ---
  consolidarAgenda(id: string): Observable<AgendaCirurgica> {
    return this.http.post<AgendaCirurgica>(`${this.ajustesUrl}/${id}/consolidar`, {});
  }

  cancelarAgenda(id: string, payload: { observacoes?: string }): Observable<AgendaCirurgica> {
    return this.http.patch<AgendaCirurgica>(`${this.apiUrl}/${id}/cancelar`, payload);
  }

  // --- Endpoints Básicos Sessões ---
  criarSessao(agendaId: string, payload: Partial<SessaoCirurgica>): Observable<SessaoCirurgica> {
    return this.http.post<SessaoCirurgica>(`${this.apiUrl}/${agendaId}/sessoes`, payload);
  }

  atualizarSessao(sessaoId: string, payload: Partial<SessaoCirurgica>): Observable<SessaoCirurgica> {
    return this.http.patch<SessaoCirurgica>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}`, payload);
  }

  removerSessao(sessaoId: string): Observable<any> {
    return this.http.delete(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}`);
  }

  consolidarSessao(sessaoId: string): Observable<SessaoCirurgica> {
    return this.http.patch<SessaoCirurgica>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}/consolidar`, {});
  }

  cancelarSessao(sessaoId: string, payload: { observacoes?: string }): Observable<SessaoCirurgica> {
    return this.http.patch<SessaoCirurgica>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}/cancelar`, payload);
  }

  // --- Itens da Sessão ---
  adicionarItem(sessaoId: string, payload: { entrada_fila_id: string; medico_id?: string; ordem?: number; justificativa: string }): Observable<ResultadoAjusteAgenda> {
    return this.http.post<ResultadoAjusteAgenda>(`${this.ajustesUrl}/sessoes/${sessaoId}/itens`, payload);
  }

  atualizarItem(sessaoId: string, itemId: string, payload: Partial<ItemAgendaCirurgica>): Observable<ItemAgendaCirurgica> {
    return this.http.patch<ItemAgendaCirurgica>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}/itens/${itemId}`, payload);
  }

  removerItem(_sessaoId: string, itemId: string, justificativa: string): Observable<ResultadoAjusteAgenda> {
    return this.http.post<ResultadoAjusteAgenda>(`${this.ajustesUrl}/itens/${itemId}/remover`, { justificativa });
  }

  reordenarItens(sessaoId: string, itemIds: string[], justificativa: string): Observable<ResultadoAjusteAgenda> {
    return this.http.post<ResultadoAjusteAgenda>(`${this.ajustesUrl}/sessoes/${sessaoId}/reordenar`, { item_ids: itemIds, justificativa });
  }

  // --- Fase 7: Sugestão e Auto-preenchimento CP-SAT ---
  gerarSugestaoSessao(sessaoId: string): Observable<any> {
    return this.http.post<any>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}/gerar-sugestao`, {});
  }

  preencherAutomatico(sessaoId: string, payload: any): Observable<PreenchimentoAutomaticoResponse> {
    return this.http.post<PreenchimentoAutomaticoResponse>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}/preencher-automatico`, payload);
  }

  // --- Elegibilidade ---
  listarElegiveis(filtros?: any): Observable<EntradaFilaElegivel[]> {
    let params = new HttpParams();
    if (filtros) {
      if (filtros.especialidade_id) params = params.set('especialidade_id', filtros.especialidade_id);
    }
    return this.http.get<EntradaFilaElegivel[]>(`${CONFIG.API_URL}/admin/agenda/elegiveis`, { params });
  }

  // --- Fase 4: Substitutos ---
  listarSubstitutos(sessaoId: string, itemId: string): Observable<EntradaFilaElegivel[]> {
    return this.http.get<EntradaFilaElegivel[]>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}/itens/${itemId}/substitutos`);
  }

  substituirItem(_sessaoId: string, itemId: string, novaEntradaFilaId: string, justificativa: string): Observable<ResultadoAjusteAgenda> {
    return this.http.post<ResultadoAjusteAgenda>(`${this.ajustesUrl}/itens/${itemId}/substituir`, {
      nova_entrada_fila_id: novaEntradaFilaId,
      justificativa,
    });
  }

  trocarProfissional(itemId: string, profissionalId: string, justificativa: string): Observable<ResultadoAjusteAgenda> {
    return this.http.post<ResultadoAjusteAgenda>(`${this.ajustesUrl}/itens/${itemId}/profissional`, {
      profissional_id: profissionalId,
      justificativa,
    });
  }

  moverItem(itemId: string, sessaoDestinoId: string, justificativa: string): Observable<ResultadoAjusteAgenda> {
    return this.http.post<ResultadoAjusteAgenda>(`${this.ajustesUrl}/itens/${itemId}/mover`, {
      sessao_destino_id: sessaoDestinoId,
      justificativa,
    });
  }

  listarAlteracoes(agendaId: string): Observable<AlteracaoAgenda[]> {
    return this.http.get<AlteracaoAgenda[]>(`${this.ajustesUrl}/${agendaId}/alteracoes`);
  }

  // --- Fase 5: Confirmação ---
  enviarLinkConfirmacao(sessaoId: string, itemId: string): Observable<{mensagem: string, link: string}> {
    return this.http.post<{mensagem: string, link: string}>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}/itens/${itemId}/enviar-confirmacao`, {});
  }

  // --- Fase 6 / Épico 3: Desfecho Cirúrgico Padronizado ---
  registrarDesfecho(sessaoId: string, itemId: string, payload: RegistrarDesfechoRequest): Observable<DesfechoCirurgicoResponse> {
    return this.http.post<DesfechoCirurgicoResponse>(`${CONFIG.API_URL}/admin/sessoes/${sessaoId}/itens/${itemId}/desfecho`, payload);
  }

  // --- Prontidão Operacional ---
  atualizarProntidao(sessaoId: string, itemId: string, payload: ProntidaoOperacionalUpdate): Observable<ProntidaoOperacionalResponse> {
    return this.http.patch<ProntidaoOperacionalResponse>(
      `${CONFIG.API_URL}/admin/sessoes/${sessaoId}/itens/${itemId}/prontidao`,
      payload
    );
  }

  // --- Auxiliares ---

  listarSalas(especialidadeId?: string): Observable<SalaCirurgica[]> {
    const params = especialidadeId ? new HttpParams().set('especialidade_id', especialidadeId) : undefined;
    return this.http.get<SalaCirurgica[]>(`${CONFIG.API_URL}/admin/salas-cirurgicas`, { params });
  }

  listarProfissionais(): Observable<Profissional[]> {
    return this.http.get<Profissional[]>(`${CONFIG.API_URL}/admin/profissionais`);
  }

  listarEspecialidades(): Observable<any[]> {
    return this.http.get<any[]>(`${CONFIG.API_URL}/admin/especialidades`);
  }
}
