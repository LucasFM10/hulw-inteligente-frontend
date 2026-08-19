export type ModoMapa = 'diario' | 'semanal';

export interface MapaOpcao {
  id: string;
  nome: string;
}

export interface MapaAgendaResumo {
  id: string;
  ano: number;
  mes: number;
  especialidade_id: string;
  especialidade: string;
  status: string;
  oficial: boolean;
  proposta_origem_id: string | null;
  versao_origem_id: string | null;
  numero_versao_origem: number | null;
  aprovacao_id: string | null;
  aprovada_em: string | null;
  aprovada_por: string | null;
  ultima_atualizacao: string;
}

export interface MapaRecurso {
  tipo: 'EQUIPAMENTO' | 'MATERIAL' | 'OPME';
  nome: string;
  quantidade: number;
  disponivel: boolean | null;
}

export interface MapaAlerta {
  id: string;
  constraint_id: string;
  severidade: string;
  mensagem: string;
}

export interface MapaCirurgicoItem {
  id: string;
  sessao_id: string;
  demanda_rotulo: string;
  procedimento: string;
  especialidade_id: string;
  especialidade: string;
  cirurgiao_id: string | null;
  cirurgiao: string;
  prioridade: string;
  medida_judicial: boolean;
  data: string;
  horario_inicio: string | null;
  horario_fim: string | null;
  duracao_minutos: number | null;
  ordem: number;
  status: string;
  prontidao: string;
  sala_id: string | null;
  sala: string;
  area: string;
  recursos: MapaRecurso[];
  alertas: MapaAlerta[];
  explicacao_resumida: string;
  origem_alocacao: string;
  item_proposta_origem_id: string | null;
}

export interface MapaCirurgicoSessao {
  id: string;
  agenda_id: string;
  data: string;
  hora_inicio: string | null;
  hora_fim: string | null;
  status: string;
  responsavel: string | null;
  itens: MapaCirurgicoItem[];
}

export interface MapaCirurgicoSala {
  id: string | null;
  codigo: string | null;
  nome: string;
  ativa: boolean | null;
  sessoes: MapaCirurgicoSessao[];
  total_itens: number;
}

export interface MapaCirurgicoArea {
  nome: string;
  salas: MapaCirurgicoSala[];
  total_itens: number;
}

export interface MapaCirurgicoDia {
  data: string;
  dia_semana: string;
  areas: MapaCirurgicoArea[];
  total_itens: number;
  possui_programacao: boolean;
}

export interface ResumoMapaCirurgico {
  total_cirurgias: number;
  total_salas: number;
  total_areas: number;
  total_alertas: number;
  total_prontidao_pendente: number;
  duracao_estimada_minutos: number;
  total_por_dia: Record<string, number>;
  total_por_sala: Record<string, number>;
  total_por_especialidade: Record<string, number>;
}

export interface FiltrosMapaCirurgico {
  agenda_id: string;
  area: string;
  sala_id: string;
  especialidade_id: string;
  cirurgiao_id: string;
  status: string;
  prontidao: string;
  somente_alertas: boolean;
}

export interface MapaCirurgico {
  tipo_visualizacao: 'DIARIO' | 'SEMANAL' | 'PERIODO';
  oficial: boolean;
  rotulo_estado: string;
  periodo_inicio: string;
  periodo_fim: string;
  agendas: MapaAgendaResumo[];
  dias: MapaCirurgicoDia[];
  areas_disponiveis: string[];
  salas_disponiveis: MapaCirurgicoSala[];
  especialidades_disponiveis: MapaOpcao[];
  cirurgioes_disponiveis: MapaOpcao[];
  resumo: ResumoMapaCirurgico;
  filtros: FiltrosMapaCirurgico;
  gerado_em: string;
  aviso_layout: string;
}

export interface RestricaoExplicacao {
  constraint_id: string;
  nome: string;
  categoria: string;
  texto: string;
}

export interface PreferenciaExplicacao {
  constraint_id: string;
  nome: string;
  peso: number;
  contribuicao: number | null;
  texto: string;
}

export interface AlteracaoAlocacao {
  id: string;
  versao: number;
  tipo: string;
  campo: string | null;
  justificativa: string;
  autor: string | null;
  alterado_em: string;
  valor_anterior: Record<string, unknown> | null;
  valor_novo: Record<string, unknown> | null;
}

export interface ExplicacaoAlocacao {
  item_agenda_id: string;
  demanda_rotulo: string;
  origem: string;
  resumo: string;
  restricoes_satisfeitas: RestricaoExplicacao[];
  preferencias_atendidas: PreferenciaExplicacao[];
  contribuicoes_escore: PreferenciaExplicacao[];
  alertas: MapaAlerta[];
  alteracoes_manuais: AlteracaoAlocacao[];
  limitacoes: string[];
}

export interface AlteracaoBateMapa {
  id: string;
  versao: number;
  tipo: string;
  grupo: string;
  campo: string | null;
  demanda_rotulo: string | null;
  justificativa: string;
  autor: string | null;
  alterado_em: string;
  valor_anterior: Record<string, unknown> | null;
  valor_novo: Record<string, unknown> | null;
}

export interface EventoBateMapa {
  tipo: string;
  titulo: string;
  descricao: string;
  ocorrido_em: string;
  autor: string | null;
}

export interface DiferencaBateMapa {
  tipo: string;
  item_proposta_id: string | null;
  item_agenda_id: string | null;
  demanda_origem_rotulo: string | null;
  demanda_publicada_rotulo: string | null;
  descricao: string;
  justificativa: string | null;
  alteracao_agenda_id: string | null;
  valor_aprovado: Record<string, unknown> | null;
  valor_publicado: Record<string, unknown> | null;
}

export interface ResumoBateMapa {
  agenda_id: string;
  proposta_id: string | null;
  versao_inicial: number | null;
  versao_aprovada: number | null;
  quantidade_versoes: number;
  quantidade_alteracoes: number;
  totais_por_tipo: Record<string, number>;
  conflitos_criados: number;
  conflitos_resolvidos: number;
  alertas_aceitos: boolean | null;
  justificativa_aprovacao: string | null;
  observacao_aprovacao: string | null;
  aprovada_em: string | null;
  aprovada_por: string | null;
  historico_completo: boolean;
  limitacoes_historico: string[];
  totais_diferencas: Record<string, number>;
  diferencas: DiferencaBateMapa[];
  alteracoes: AlteracaoBateMapa[];
  linha_tempo: EventoBateMapa[];
}
