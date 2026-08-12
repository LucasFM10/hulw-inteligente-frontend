import { Pipe, PipeTransform } from '@angular/core';

const ROTULOS: Record<string, string> = {
  NAO_AVALIADO: 'Não avaliado',
  NAO_INFORMADO: 'Não informado',
  NAO_REALIZADA: 'Não realizada',
  PRE_AGENDADO: 'Pré-agendado',
  AGUARDANDO_CONFIRMACAO: 'Aguardando confirmação',
  CIRURGIA_AGENDADA: 'Cirurgia agendada',
  CIRURGIA_CANCELADA: 'Cirurgia cancelada',
  CIRURGIA_REALIZADA: 'Cirurgia realizada',
  RASCUNHO_AGENDA: 'Rascunho da agenda',
  EM_REVISAO: 'Em revisão',
  ERRO_CONVERSAO: 'Erro na conversão',
  LIMITE_TEMPO: 'Limite de tempo',
  OTIMA: 'Ótima',
  VIAVEL: 'Viável',
  INVIAVEL: 'Inviável',
  GERADA_PELO_SOLVER: 'Gerada pelo otimizador',
  REVISAO_MANUAL: 'Revisão manual',
  RESTRICAO_DURA: 'Restrição obrigatória',
  RESTRICAO_FLEXIVEL: 'Preferência operacional',
  ALOCACAO_VALIDA: 'Alocação válida',
  BLOQUEIO_ALOCACAO: 'Bloqueio de alocação',
  CIRURGIAO_PRINCIPAL: 'Cirurgião principal',
  EXCESSO_CARGA_JANELA: 'Capacidade insuficiente na janela',
  JUD: 'Judicial',
  ONC: 'Oncológica',
  BRE: 'Brevidade',
  SEM: 'Sem prioridade',
  ALTERAR_HORARIO: 'Alterar horário',
  ALTERAR_CIRURGIAO: 'Alterar cirurgião',
  ALTERAR_SALA: 'Alterar sala',
  ALTERAR_DATA: 'Alterar data',
  ALTERAR_ORDEM: 'Alterar ordem',
  ADICIONAR_ITEM: 'Adicionar item',
  REMOVER_ITEM: 'Remover item',
  SUBSTITUIR_ITEM: 'Substituir cirurgia',
};

const PALAVRAS: Record<string, string> = {
  nao: 'não',
  avaliacao: 'avaliação',
  confirmacao: 'confirmação',
  conversao: 'conversão',
  revisao: 'revisão',
  restricao: 'restrição',
  alocacao: 'alocação',
  cirurgiao: 'cirurgião',
  otimizacao: 'otimização',
  programacao: 'programação',
  horario: 'horário',
  indisponibilidade: 'indisponibilidade',
};

@Pipe({
  name: 'rotuloEnum',
  standalone: true,
})
export class RotuloEnumPipe implements PipeTransform {
  transform(valor: string | null | undefined): string {
    if (!valor) return '-';

    const chave = valor.toUpperCase();
    if (ROTULOS[chave]) return ROTULOS[chave];

    const texto = valor
      .toLowerCase()
      .split('_')
      .map((palavra) => PALAVRAS[palavra] || palavra)
      .join(' ');
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }
}
