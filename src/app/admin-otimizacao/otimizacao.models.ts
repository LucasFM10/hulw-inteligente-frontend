export type StatusExecucaoOtimizacao = 'OTIMA' | 'VIAVEL' | 'INVIAVEL' | 'LIMITE_TEMPO' | 'ERRO';
export type StatusPropostaProgramacao = 'GERADA' | 'EM_REVISAO' | 'DESCARTADA' | 'APROVADA' | 'CONVERTIDA' | 'ERRO_CONVERSAO';
export type PrioridadeFila = 'SEM' | 'ONC' | 'BRE';
export type MotivoNaoAlocacaoProposta =
  | 'CAPACIDADE_INSUFICIENTE'
  | 'INCOMPATIBILIDADE_RECURSO'
  | 'INDISPONIBILIDADE_CIRURGIAO'
  | 'INDISPONIBILIDADE_SALA'
  | 'INDISPONIBILIDADE_EQUIPAMENTO'
  | 'RESTRICAO_DATA'
  | 'PRIORIDADE_INFERIOR'
  | 'OUTRO';
export type TipoAlteracaoProposta =
  | 'ADICIONAR_ITEM'
  | 'REMOVER_ITEM'
  | 'SUBSTITUIR_ITEM'
  | 'ALTERAR_SALA'
  | 'ALTERAR_DATA'
  | 'ALTERAR_HORARIO'
  | 'ALTERAR_ORDEM'
  | 'ALTERAR_CIRURGIAO';

export interface GerarPropostaOtimizacaoRequest {
  periodo_inicio: string;
  periodo_fim: string;
  especialidade_id?: string | null;
  limite_tempo_segundos: number;
  idempotency_key?: string | null;
  confirmar_geracao: boolean;
}

export interface GerarPropostaOtimizacaoResponse {
  execucao_id: string;
  proposta_id: string;
  versao_id?: string | null;
  status: StatusExecucaoOtimizacao;
  solucao_encontrada: boolean;
  quantidade_total_demandas: number;
  quantidade_alocada: number;
  quantidade_nao_alocada: number;
  total_conflitos: number;
  metricas_json: Record<string, unknown>;
  idempotente: boolean;
  mensagem: string;
}

export interface ExplicacaoDecisao {
  tipo: string;
  categoria: string;
  texto: string;
  constraint_id?: string | null;
}

export interface ExecucaoOtimizacaoAnalise {
  id: string;
  status: StatusExecucaoOtimizacao;
  solucao_encontrada: boolean;
  versao_contrato: string;
  versao_algoritmo: string;
  iniciado_em: string;
  finalizado_em?: string | null;
  duracao_segundos?: number | null;
  parametros_json: Record<string, unknown>;
  pesos_json: Record<string, unknown>;
  mensagem_erro?: string | null;
}

export interface ItemPropostaAnalise {
  id: string;
  entrada_fila_id: string;
  demanda_rotulo: string;
  procedimento?: string | null;
  especialidade?: string | null;
  prioridade?: PrioridadeFila | null;
  medida_judicial: boolean;
  tempo_espera_dias?: number | null;
  sala_id: string;
  sala_nome?: string | null;
  sala_codigo?: string | null;
  data: string;
  horario_inicio: string;
  horario_fim: string;
  ordem: number;
  duracao_minutos: number;
  cirurgiao_principal_id: string;
  cirurgiao_principal_nome?: string | null;
  equipamentos_utilizados_ids: string[];
  escore_contribuicao?: number | null;
  explicacoes: ExplicacaoDecisao[];
}

export interface DemandaNaoAlocadaAnalise {
  id: string;
  entrada_fila_id: string;
  demanda_rotulo: string;
  procedimento?: string | null;
  especialidade?: string | null;
  prioridade?: PrioridadeFila | null;
  medida_judicial: boolean;
  tempo_espera_dias?: number | null;
  motivo: MotivoNaoAlocacaoProposta;
  detalhe?: string | null;
  prioridade_considerada?: number | null;
  explicacoes: ExplicacaoDecisao[];
}

export interface ConflitoPropostaAnalise {
  id: string;
  item_proposta_id?: string | null;
  segundo_item_proposta_id?: string | null;
  constraint_id: string;
  tipo: string;
  severidade: string;
  origem: string;
  mensagem: string;
  correcao_sugerida?: string | null;
  sala_id?: string | null;
  profissional_id?: string | null;
  equipamento_id?: string | null;
  demanda_id?: string | null;
  detectado_em?: string | null;
  resolvido: boolean;
}

export interface VersaoPropostaResumo {
  id: string;
  numero_versao: number;
  origem: string;
  criada_por_id?: string | null;
  criada_em?: string | null;
  justificativa_geral?: string | null;
  resumo_alteracoes?: string | null;
  eh_versao_corrente: boolean;
}

export interface PropostaOtimizacaoDetalhe {
  id: string;
  execucao_otimizacao_id: string;
  periodo_inicio: string;
  periodo_fim: string;
  status: StatusPropostaProgramacao;
  versao: number;
  escore_total?: number | null;
  quantidade_total_demandas: number;
  quantidade_alocada: number;
  quantidade_nao_alocada: number;
  total_conflitos: number;
  metricas_json: Record<string, unknown>;
  resumo_tecnico?: string | null;
  created_at: string;
  updated_at: string;
  execucao: ExecucaoOtimizacaoAnalise;
  itens: ItemPropostaAnalise[];
  demandas_nao_alocadas: DemandaNaoAlocadaAnalise[];
  conflitos: ConflitoPropostaAnalise[];
  versoes: VersaoPropostaResumo[];
}

export interface EspecialidadeResumo {
  id: string;
  codigo?: string | null;
  nome: string;
}

export interface SalaResumoOtimizacao {
  id: string;
  nome: string;
  codigo?: string | null;
  ativa: boolean;
}

export interface ProfissionalResumoOtimizacao {
  id: string;
  nome: string;
  matricula?: string | null;
}

export interface AlteracaoRevisaoPropostaRequest {
  tipo_alteracao: TipoAlteracaoProposta;
  justificativa: string;
  item_proposta_id?: string | null;
  entrada_fila_id?: string | null;
  sala_id?: string | null;
  data?: string | null;
  horario_inicio?: string | null;
  horario_fim?: string | null;
  ordem?: number | null;
  cirurgiao_principal_id?: string | null;
  retornar_para_nao_alocadas?: boolean;
  motivo_nao_alocacao?: MotivoNaoAlocacaoProposta;
  detalhe_nao_alocacao?: string | null;
}

export interface CriarVersaoRevisaoRequest {
  versao_base_id: string;
  justificativa_geral: string;
  resumo_alteracoes?: string | null;
  alteracoes: AlteracaoRevisaoPropostaRequest[];
}

export interface VersaoRevisao extends VersaoPropostaResumo {
  conflitos_ativos_antes?: number | null;
  conflitos_ativos_depois?: number | null;
}

export interface AlteracaoProposta {
  id: string;
  versao_id: string;
  item_proposta_id?: string | null;
  tipo_alteracao: TipoAlteracaoProposta;
  campo_alterado?: string | null;
  valor_anterior_json?: Record<string, unknown> | null;
  valor_novo_json?: Record<string, unknown> | null;
  justificativa: string;
  impacto?: string | null;
  alterado_por_id?: string | null;
  alterado_em: string;
  created_at: string;
}

export interface RevisaoPropostaResponse {
  proposta: PropostaOtimizacaoDetalhe;
  versao_anterior: VersaoRevisao;
  nova_versao: VersaoRevisao;
  alteracoes: AlteracaoProposta[];
  conflitos_ativos: ConflitoPropostaAnalise[];
  bloqueantes: number;
  alertas: number;
  status: StatusPropostaProgramacao;
}

export interface ComparacaoDiferenca {
  tipo: 'adicionado' | 'removido' | 'alterado' | string;
  tipo_alteracao: TipoAlteracaoProposta;
  item_proposta_id?: string | null;
  campo_alterado?: string | null;
  valor_anterior?: Record<string, unknown> | null;
  valor_novo?: Record<string, unknown> | null;
  justificativa: string;
  alterado_por_id?: string | null;
  alterado_em: string;
  impacto?: string | null;
}

export interface ComparacaoVersoes {
  proposta_id: string;
  versao_origem: VersaoRevisao;
  versao_destino: VersaoRevisao;
  total_diferencas: number;
  diferencas: ComparacaoDiferenca[];
  conflitos_ativos: ConflitoPropostaAnalise[];
  bloqueantes: number;
  alertas: number;
}

export interface AprovarPropostaRequest {
  versao_base_id: string;
  justificativa?: string | null;
  alertas_aceitos: boolean;
  observacao?: string | null;
}

export interface AprovarPropostaResponse {
  aprovacao_id: string;
  proposta_id: string;
  versao_id: string;
  aprovada_por_id: string;
  aprovada_em: string;
  idempotente: boolean;
  status: StatusPropostaProgramacao;
  mensagem: string;
}

export interface AplicarPropostaRequest {
  versao_aprovada_id: string;
}

export interface AplicarPropostaResponse {
  proposta_id: string;
  versao_aprovada_id: string;
  aprovacao_id: string;
  agenda_ids: string[];
  sessao_ids: string[];
  itens_agenda_ids: string[];
  aplicado_por_id: string;
  aplicado_em: string;
  idempotente: boolean;
  status: StatusPropostaProgramacao;
  mensagem: string;
}
