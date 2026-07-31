export interface Equipamento {
  id: string;
  nome: string;
  codigo: string | null;
  descricao: string | null;
  categoria: string | null;
  marca: string | null;
  modelo: string | null;
  numero_patrimonio: string | null;
  ativo: boolean;
  disponivel: boolean;
  motivo_indisponibilidade: string | null;
  created_at: string;
  updated_at: string;
}

export interface EquipamentoCreate {
  nome: string;
  codigo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  marca?: string | null;
  modelo?: string | null;
  numero_patrimonio?: string | null;
  ativo?: boolean;
  disponivel?: boolean;
  motivo_indisponibilidade?: string | null;
}

export interface EquipamentoUpdate {
  nome?: string;
  codigo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  marca?: string | null;
  modelo?: string | null;
  numero_patrimonio?: string | null;
  ativo?: boolean;
  disponivel?: boolean;
  motivo_indisponibilidade?: string | null;
}
