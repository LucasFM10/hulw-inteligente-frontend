export interface Material {
  id: string;
  nome: string;
  codigo: string | null;
  descricao: string | null;
  categoria: string | null;
  unidade_medida: string | null;
  ativo: boolean;
  disponivel: boolean;
  motivo_indisponibilidade: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaterialCreate {
  nome: string;
  codigo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  unidade_medida?: string | null;
  ativo?: boolean;
  disponivel?: boolean;
  motivo_indisponibilidade?: string | null;
}

export interface MaterialUpdate {
  nome?: string;
  codigo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  unidade_medida?: string | null;
  ativo?: boolean;
  disponivel?: boolean;
  motivo_indisponibilidade?: string | null;
}
