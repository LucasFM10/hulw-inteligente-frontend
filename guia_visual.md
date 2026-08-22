# Guia visual e operacional do HULW Inteligente

> Documento vigente para a interface dos Processos 01 a 09. O Processo 10 ainda
> não está implementado. O arquivo em `public/docs-projeto/guia_visual.md` é a
> cópia servida pela rota `/docs-projeto`.

## Visão de ponta a ponta

```mermaid
flowchart LR
    A[Fila e busca ativa] --> B[Elegibilidade]
    B --> C[Agenda RASCUNHO e sessões]
    C --> D[Proposta CP-SAT]
    D --> E[Revisão e versões]
    E --> F[Aprovação]
    F --> G[Aplicação]
    G --> H[Ajustes auditáveis]
    H --> I[Consolidação]
    I --> J[Mapa oficial e Bate Mapa]
```

A proposta é uma simulação persistida. Ela não cria capacidade e não altera a
agenda até a aplicação explícita. Apenas a agenda `CONSOLIDADA` aparece como
oficial no mapa.

## 1. Fila e busca ativa

A rota `/admin` reúne indicadores, filtros, edição dos dados operacionais da
fila, histórico e geração dos links de busca ativa. A fonte corrente continua
sendo `EntradaFilaCirurgica`; a interface não apresenta uma segunda fila de
programação como fonte independente.

O retorno do paciente atualiza a mesma demanda. Integração produtiva com o AGHU
continua pendente.

## 2. Elegibilidade

A seleção de pacientes na agenda e na geração de proposta consome a
elegibilidade derivada pelo backend. Entre os motivos de bloqueio estão ausência
de confirmação, inatividade, saída da fila, ausência de duração e
indisponibilidade declarada.

Cirurgião previamente definido é opcional. Quando informado, suas restrições são
validadas; a ausência isolada não bloqueia a demanda. Capacidade e disponibilidade
profissional não são usadas para definir elegibilidade.

## 3. Capacidade em rascunho

Em `/admin/agenda`, o usuário cria ou seleciona uma agenda mensal
`RASCUNHO`. Em `/admin/agenda/:id`, prepara sessões com data, sala e janela
horária explícita. A sessão pode começar vazia e o profissional responsável é
opcional.

A combinação Sala x Especialidade é uma preferência operacional, não uma posse
fixa da sala. As sessões constituem a capacidade disponível para o otimizador.

## 4. Geração da proposta

A rota `/admin/otimizacao/gerar` solicita uma proposta para uma agenda em
rascunho. O CP-SAT aloca somente em sessões existentes e usa a regra central de
duração do backend. A tela apresenta sucesso, falha de validação e ausência de
solução sem transformar automaticamente o resultado em agenda oficial.

O antigo “preenchimento automático” é apenas uma entrada compatível para gerar
proposta. Ele não é um segundo motor nem uma ação de publicação.

## 5. Revisão e versões

Em `/admin/otimizacao/propostas/:propostaId`, a equipe consulta:

- itens alocados e demandas não alocadas;
- conflitos e alertas;
- métricas e explicações;
- versão corrente e comparação entre versões;
- edição justificada que cria nova versão.

A análise e o versionamento permanecem no domínio da proposta. Nenhuma dessas
ações altera itens oficiais da agenda.

## 6. Aprovação e aplicação

A aprovação registra a decisão sobre a versão corrente. A aplicação é uma ação
posterior e explícita que materializa exatamente a versão aprovada nas sessões
existentes da agenda.

As ações são separadas na interface e na API. A aplicação é transacional e
idempotente; repetição segura não deve duplicar itens. Usuários sem o papel local
necessário recebem `403`, ainda que possuam um JWT válido.

## 7. Ajustes finais

Depois da aplicação, o detalhe da agenda permite adicionar, remover, substituir,
mover e reordenar itens, além de alterar o profissional quando a operação for
válida. Cada alteração exige justificativa e gera histórico auditável.

A reordenação reutiliza a duração central calculada pelo backend. O frontend não
recalcula horários por uma regra paralela.

## 8. Consolidação

A ação “Consolidar agenda” promove a agenda de `RASCUNHO` para
`CONSOLIDADA` depois das validações aplicáveis. Esse status da agenda é a única
fronteira de publicação do fluxo atual.

Não há publicação separada por proposta, sessão ou item. Indicadores de prontidão
são informativos e não criam um segundo estado oficial.

## 9. Mapa cirúrgico e Bate Mapa

As rotas diária e semanal exibem apenas agendas consolidadas. A tela oferece
filtros, exportação PDF/XLSX, explicação de alocação por item e Bate Mapa da
agenda.

O Bate Mapa é somente leitura. Ele compara a agenda oficial com a origem
rastreável mais recente e trata históricos antigos sem vínculo de forma
conservadora. Não corrige nem republica dados.

## Estados de interface esperados

As telas operacionais devem representar carregamento, vazio, erro de validação,
`401`, `403`, conflito e sucesso. Um JWT identifica o usuário; a autorização
para gerar, revisar, aprovar, aplicar, ajustar, consolidar ou consultar depende
dos papéis locais resolvidos pelo backend.

## Limites atuais

- Processo 10 e retificação pós-publicação não implementados;
- retorno completo à fila após cancelamentos posteriores não implementado;
- integração produtiva com AGHU pendente;
- autenticação local por JWT e PostgreSQL substitui o provedor externo;
- PostgreSQL e Alembic permanecem no backend como persistência e governança de schema.
