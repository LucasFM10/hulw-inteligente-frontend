# HULW Inteligente - Frontend

Aplicação Angular para a fila cirúrgica, programação operatória e portal do
paciente do Hospital Universitário Lauro Wanderley (HULW).

## Estado atual

A interface administrativa cobre o happy path dos Processos 01 a 09:

1. consultar e manter a demanda na fila e executar a busca ativa;
2. consultar pacientes elegíveis para programação;
3. preparar agendas mensais em `RASCUNHO` e suas sessões;
4. gerar uma proposta CP-SAT sobre sessões que já existem;
5. revisar conflitos, itens, versões e justificativas;
6. aprovar uma versão e, em ação separada, aplicá-la à agenda;
7. fazer ajustes finais com justificativa e consultar o histórico;
8. consolidar a agenda;
9. consultar e exportar o mapa oficial, abrir a explicação do item e executar o Bate Mapa.

A aplicação não implementa o Processo 10. Retificação pós-publicação, retorno
completo à fila e integração produtiva com o AGHU continuam fora do escopo.

O contrato funcional canônico está no repositório do backend, em
`processos-e-fluxos/00-VISAO-GERAL.md`. O [guia visual](guia_visual.md)
descreve as telas e os estados desta interface.

## Regra de publicação

O otimizador gera uma proposta e não publica diretamente. O fluxo vigente é:

```text
agenda RASCUNHO com sessões existentes
  -> proposta gerada
  -> revisão e versionamento
  -> aprovação da versão corrente
  -> aplicação explícita na agenda
  -> ajustes finais auditáveis
  -> consolidação da agenda
  -> mapa cirúrgico oficial
```

A aplicação não cria agenda, sessão ou item oficial durante a geração da
proposta. O endpoint legado de preenchimento automático é apenas compatível com
a geração de proposta e não representa publicação.

## Autenticação e autorização

O login administrativo chama `POST /api/admin/login`. O backend valida a
identidade local no PostgreSQL e devolve o JWT, armazenado pelo frontend em
`localStorage`. O interceptor envia `Authorization: Bearer <token>` nas
requisições administrativas.

Autenticação não concede permissão por si só. O backend resolve papéis e
permissões nas tabelas locais; um usuário autenticado sem vínculo local ativo
recebe `403`. Não existe fallback administrativo no frontend.

O portal do paciente usa tokens próprios recebidos por link e não compartilha o
fluxo de autorização administrativa.

## Principais rotas

| Rota | Finalidade |
|---|---|
| `/login` | Login administrativo |
| `/admin` | Dashboard e fila cirúrgica |
| `/admin/agenda` | Agendas mensais |
| `/admin/agenda/:id` | Sessões, aplicação, ajustes, histórico e consolidação |
| `/admin/otimizacao/gerar` | Geração de proposta |
| `/admin/otimizacao/propostas/:propostaId` | Análise, versões, aprovação e aplicação |
| `/admin/programacao/mapa/diario` | Mapa oficial diário |
| `/admin/programacao/mapa/semanal` | Mapa oficial semanal |
| `/admin/salas-cirurgicas` | Cadastro de salas |
| `/admin/equipamentos` | Cadastro de equipamentos |
| `/admin/materiais` | Cadastro de materiais |
| `/admin/opme` | Cadastro de OPME |
| `/atualizar` | Busca ativa pelo paciente |
| `/confirmar-cirurgia` | Confirmação de cirurgia |
| `/docs-projeto` | Guia visual renderizado |

Todas as rotas `/admin/*` são protegidas por `adminAuthGuard`. A autorização
efetiva de cada operação permanece no backend.

## Estrutura relevante

```text
src/app/
  admin-agenda/             agendas, sessões e ajustes
  admin-dashboard/          fila e busca ativa
  admin-otimizacao/         geração, análise, versões, aprovação e aplicação
  admin-mapa-cirurgico/     mapas, exportações, explicação e Bate Mapa
  admin-salas/              salas cirúrgicas
  admin-equipamentos/       equipamentos
  admin-materiais/          materiais
  admin-opme/               OPME
  patient-portal/           fluxo de busca ativa do paciente
  confirmar-cirurgia/       resposta à convocação cirúrgica
  admin-auth.*              sessão administrativa, guard e interceptor
  constants.ts              URLs locais e de produção
public/docs-projeto/
  guia_visual.md            cópia publicada do guia visual
```

## Stack

- Angular 21.2 e TypeScript 5.9;
- RxJS 7.8;
- Tailwind CSS 3.4;
- Angular CDK;
- Vitest 4;
- Markdown com `marked` e diagramas com Mermaid.

As versões exatas estão em `package.json` e `package-lock.json`.

## Execução local

Pré-requisitos: Node.js compatível com Angular 21, npm e backend disponível em
`http://localhost:8000`.

```bash
npm ci
npm start
```

A interface fica em `http://localhost:4200`. Em localhost, `constants.ts`
aponta para o backend local; fora dele, usa as URLs de produção configuradas no
arquivo.

## Verificação

```bash
npm test -- --watch=false
npm run build
```

O primeiro comando executa os testes uma vez. O segundo valida a compilação de
produção e gera os artefatos em `dist/`.

## Deploy

O projeto é uma SPA estática preparada para Vercel. Antes de publicar, confirme
as URLs em `src/app/constants.ts` e a disponibilidade das variáveis e
migrations do backend. Migrations e seed pertencem exclusivamente ao backend.

### Container de produção

O `Dockerfile` usa Node apenas no estágio de build e serve o resultado com
Nginx não-root na porta `8080`. A configuração de API é lida de
`runtime-config.js`, gerado no startup a partir de:

- `API_PUBLIC_URL`: base pública da API; no Compose, `/backend`;
- `PORTAL_PUBLIC_URL`: URL pública usada nos links do portal.

O Nginx entrega a SPA, responde `/healthz` e encaminha `/backend/*` para o
serviço FastAPI. O Compose e os comandos operacionais estão no arquivo
`DOCKER.md` do repositório backend, que deve estar no diretório irmão.
