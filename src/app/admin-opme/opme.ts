export interface OPME {
  id: string;
  nome: string;
  codigo: string | null;
  descricao: string | null;
  categoria: string | null;
  fabricante: string | null;
  modelo: string | null;
  registro_anvisa: string | null;
  ativo: boolean;
  disponivel: boolean;
  motivo_indisponibilidade: string | null;
  created_at: string;
  updated_at: string;
}

export interface OPMECreate {
  nome: string;
  codigo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  fabricante?: string | null;
  modelo?: string | null;
  registro_anvisa?: string | null;
  ativo?: boolean;
  disponivel?: boolean;
  motivo_indisponibilidade?: string | null;
}

export interface OPMEUpdate {
  nome?: string;
  codigo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  fabricante?: string | null;
  modelo?: string | null;
  registro_anvisa?: string | null;
  ativo?: boolean;
  disponivel?: boolean;
  motivo_indisponibilidade?: string | null;
}
