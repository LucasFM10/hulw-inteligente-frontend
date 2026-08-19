export interface SalaCirurgica {
  id: string;
  nome: string;
  codigo: string | null;
  descricao: string | null;
  ativa: boolean;
  tipo_sala: string | null;
  bloco_cirurgico: string | null;
  andar: string | null;
  capacidade_anestesia: string | null;
  especialidade_ids: string[];
}

export interface SalaCirurgicaCreate {
  nome: string;
  codigo?: string | null;
  descricao?: string | null;
  ativa?: boolean;
  tipo_sala?: string | null;
  bloco_cirurgico?: string | null;
  andar?: string | null;
  capacidade_anestesia?: string | null;
  especialidade_ids?: string[];
}

export interface SalaCirurgicaUpdate {
  nome?: string;
  codigo?: string | null;
  descricao?: string | null;
  ativa?: boolean;
  tipo_sala?: string | null;
  bloco_cirurgico?: string | null;
  andar?: string | null;
  capacidade_anestesia?: string | null;
  especialidade_ids?: string[];
}
