# 🏥 HULW Inteligente — Frontend

Aplicação web para gestão inteligente da fila cirúrgica e agenda operatória do **Hospital Universitário Lauro Wanderley (HULW)**, desenvolvida com **Angular 21** e **TailwindCSS**.

O sistema provê duas interfaces distintas: um **painel administrativo** para a equipe hospitalar gerenciar a fila cirúrgica e montar agendas, e um **portal do paciente** acessível via links seguros (JWT) enviados por WhatsApp.

---

## 📑 Índice

- [Visão Geral](#-visão-geral)
- [Stack Tecnológica](#-stack-tecnológica)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Módulos e Funcionalidades](#-módulos-e-funcionalidades)
- [Arquitetura de Autenticação](#-arquitetura-de-autenticação)
- [Roteamento](#-roteamento)
- [Comunicação com o Backend](#-comunicação-com-o-backend)
- [Como Executar Localmente](#-como-executar-localmente)
- [Deploy em Produção (Vercel)](#-deploy-em-produção-vercel)

---

## 🔭 Visão Geral

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       HULW Inteligente — Frontend                      │
│                                                                         │
│  ┌──────────────────────────────┐   ┌────────────────────────────────┐ │
│  │    PAINEL ADMINISTRATIVO     │   │     PORTAL DO PACIENTE         │ │
│  │                              │   │                                │ │
│  │  • Login (Supabase Auth)     │   │  • Validação de Identidade    │ │
│  │  • Dashboard de Fila (KPIs) │   │    (CPF + Data de Nascimento) │ │
│  │  • Gestão da Fila Cirúrgica │   │  • Atualização de Status       │ │
│  │  • Busca Ativa (WhatsApp)   │   │    (Confirmar / Cancelar)      │ │
│  │  • Agenda Cirúrgica Mensal  │   │  • Confirmação de Cirurgia    │ │
│  │  • Sessões + Itens          │   │    (Aceitar / Recusar)         │ │
│  │  • Auto-Preenchimento       │   │                                │ │
│  │  • Desfecho Cirúrgico       │   │                                │ │
│  └──────────────┬───────────────┘   └─────────────┬──────────────────┘ │
│                 │                                  │                    │
│                 ▼                                  ▼                    │
│         ┌─────────────────────────────────────────────────┐            │
│         │            constants.ts (CONFIG)                 │            │
│         │  Detecção automática: localhost vs produção      │            │
│         └────────────────────┬────────────────────────────┘            │
└──────────────────────────────┼──────────────────────────────────────────┘
                               │ HTTPS (REST JSON)
                               ▼
                  ┌─────────────────────────┐
                  │   FastAPI Backend API    │
                  │  (hulw-inteligente-backend)│
                  └─────────────────────────┘
```

---

## 🧰 Stack Tecnológica

| Camada           | Tecnologia                     | Versão   |
|------------------|--------------------------------|----------|
| Framework        | Angular                        | 21.2.0   |
| Linguagem        | TypeScript                     | 5.9.2    |
| Estilização      | TailwindCSS                    | 3.4.19   |
| Build Tool       | Angular CLI (`@angular/build`) | 21.2.0   |
| HTTP Client      | Angular HttpClient             | 21.2.0   |
| Reatividade      | RxJS                           | 7.8.x    |
| Drag & Drop      | Angular CDK                    | 21.2.0   |
| Time Picker      | ngx-material-timepicker        | 13.1.1   |
| Markdown         | marked                         | 18.0.5   |
| Diagramas        | Mermaid                        | 11.15.0  |
| Testes           | Vitest                         | 4.0.8    |
| Formatação       | Prettier                       | 3.8.1    |
| Deploy           | Vercel (SPA estática)          | —        |

---

## 📁 Estrutura do Projeto

```
hulw-inteligente-frontend/
├── src/
│   ├── app/
│   │   ├── admin-login/                # Tela de login do administrador
│   │   │   ├── admin-login.ts
│   │   │   ├── admin-login.html
│   │   │   └── admin-login.css
│   │   │
│   │   ├── admin-dashboard/            # Dashboard principal + gestão da fila
│   │   │   ├── admin-dashboard.ts
│   │   │   ├── admin-dashboard.html
│   │   │   └── admin-dashboard.css
│   │   │
│   │   ├── admin-agenda/               # Módulo de agenda cirúrgica
│   │   │   ├── agenda.ts               # AgendaService (HTTP client)
│   │   │   ├── agenda-list/            # Listagem de agendas mensais
│   │   │   │   ├── agenda-list.ts
│   │   │   │   └── agenda-list.html
│   │   │   └── agenda-detail/          # Detalhe: sessões, itens, preenchimento
│   │   │       ├── agenda-detail.ts
│   │   │       └── agenda-detail.html
│   │   │
│   │   ├── patient-portal/             # Portal do paciente (link mágico)
│   │   │   ├── patient-portal.ts
│   │   │   └── patient-portal.html
│   │   │
│   │   ├── identity-validation/        # Validação de identidade (CPF + nascimento)
│   │   │   ├── identity-validation.ts
│   │   │   └── identity-validation.html
│   │   │
│   │   ├── surgical-update-form/       # Formulário de atualização de status
│   │   │   ├── surgical-update-form.ts
│   │   │   └── surgical-update-form.html
│   │   │
│   │   ├── confirmar-cirurgia/         # Confirmação de cirurgia pelo paciente
│   │   │   ├── confirmar-cirurgia.component.ts
│   │   │   └── confirmar-cirurgia.component.html
│   │   │
│   │   ├── docs-projeto/               # Página de documentação do projeto (Markdown + Mermaid)
│   │   │
│   │   ├── admin-auth.service.ts       # Serviço de autenticação (login/logout/token)
│   │   ├── admin-auth.guard.ts         # Guard funcional (protege rotas admin)
│   │   ├── admin-auth.interceptor.ts   # Interceptor HTTP (injeta Bearer token)
│   │   ├── fila.service.ts             # Serviço da fila cirúrgica (CRUD + busca ativa)
│   │   ├── constants.ts                # CONFIG: URLs dinâmicas (dev vs prod)
│   │   ├── app.routes.ts               # Definição de rotas
│   │   ├── app.config.ts               # Providers globais (router, HTTP, interceptors)
│   │   ├── app.ts                      # Componente raiz
│   │   └── app.html                    # Template raiz (<router-outlet>)
│   │
│   ├── main.ts                         # Bootstrap da aplicação
│   ├── index.html                      # HTML principal (SPA entry point)
│   └── styles.css                      # Estilos globais (TailwindCSS)
│
├── public/                             # Assets estáticos
├── angular.json                        # Configuração do Angular CLI
├── package.json                        # Dependências e scripts NPM
├── tailwind.config.js                  # Configuração do TailwindCSS
├── tsconfig.json                       # Configuração TypeScript base
├── tsconfig.app.json                   # Configuração TypeScript da aplicação
├── .gitignore
├── .prettierrc                         # Configuração do Prettier
└── README.md
```

---

## 🧩 Módulos e Funcionalidades

### 1. Login Administrativo (`admin-login/`)

Tela de autenticação para a equipe hospitalar. Comunica-se com o endpoint `POST /api/admin/login` do backend, que por sua vez autentica contra o **Supabase Auth**. O token JWT retornado é armazenado no `localStorage`.

### 2. Dashboard & Gestão da Fila (`admin-dashboard/`)

Painel central do sistema. Exibe:

- **Cards de KPI**: total de pacientes, pendentes, mensagens enviadas, confirmados, cancelados, oncológicos, medidas judiciais
- **Tabela da fila**: listagem completa com filtros por status de busca ativa, status da fila, prioridade, medida judicial e situação (ativo/inativo)
- **Edição inline**: possibilidade de editar prioridade, observações e ativo/inativo diretamente na tabela
- **Histórico**: visualização cronológica de todos os eventos de uma entrada na fila
- **Busca Ativa**: botão para gerar lote de links mágicos (até 14 pacientes pendentes) para envio via WhatsApp

### 3. Agenda Cirúrgica (`admin-agenda/`)

Módulo completo para montagem de agendas cirúrgicas mensais por especialidade:

- **Listagem de Agendas** (`agenda-list/`): visualização de todas as agendas, filtráveis por ano, mês, status e especialidade. Criação de novas agendas.
- **Detalhe da Agenda** (`agenda-detail/`): visão completa de uma agenda com:
  - **Sessões cirúrgicas**: criação, edição, consolidação e cancelamento. Cada sessão tem data, turno (manhã/tarde/noite/integral), sala, cirurgião responsável, hora início/fim.
  - **Itens da agenda**: adição manual de pacientes elegíveis à sessão, com validação de conflitos de sala e cirurgião. Suporte a drag & drop para reordenação.
  - **Auto-preenchimento** (Fase 7): preenchimento automático da sessão com pacientes confirmados da fila, respeitando tempo médio dos procedimentos e conflitos.
  - **Substituição** (Fase 4): troca de pacientes mantendo o slot (horário, sala, médico).
  - **Envio de confirmação** (Fase 5): geração de link JWT (72h) para o paciente confirmar presença.
  - **Desfecho cirúrgico** (Fase 6): registro de cirurgia realizada ou não (com motivo).

### 4. Portal do Paciente (`patient-portal/`, `identity-validation/`, `surgical-update-form/`)

Fluxo acessado pelo paciente ao clicar no link mágico recebido via WhatsApp:

```
Link mágico (JWT 48h)
        │
        ▼
┌─────────────────────────┐
│  Validação de Identidade │  ← 3 dígitos CPF + Data de Nascimento
└──────────┬──────────────┘
           │ (sucesso)
           ▼
┌─────────────────────────┐
│  Formulário de Status    │  ← Confirmar presença / Cancelar vaga
└─────────────────────────┘
```

### 5. Confirmação de Cirurgia (`confirmar-cirurgia/`)

Página standalone acessível via link JWT (72h) gerado pelo administrador. Exibe ao paciente os detalhes da cirurgia agendada (procedimento, data, turno, horário estimado, sala, orientações) e permite aceitar ou recusar com motivo.

### 6. Documentação do Projeto (`docs-projeto/`)

Página interativa que renderiza documentação em Markdown com suporte a diagramas Mermaid, utilizada para documentação técnica interna do projeto.

---

## 🔐 Arquitetura de Autenticação

O sistema implementa dois fluxos de autenticação distintos:

### Fluxo Administrativo (Supabase Auth)

```
┌─────────┐     ┌──────────┐     ┌─────────┐     ┌─────────────┐
│  Login   │────▶│ Backend  │────▶│Supabase │────▶│   Token     │
│  Form    │     │ /admin/  │     │  Auth   │     │ JWT salvo   │
│          │     │ login    │     │         │     │ localStorage│
└─────────┘     └──────────┘     └─────────┘     └──────┬──────┘
                                                         │
                                          ┌──────────────┴──────────────┐
                                          │   adminAuthInterceptor      │
                                          │   Injeta Authorization:     │
                                          │   Bearer <token> em rotas   │
                                          │   que contenham /api/admin  │
                                          └─────────────────────────────┘
```

| Componente            | Arquivo                       | Responsabilidade                             |
|-----------------------|-------------------------------|----------------------------------------------|
| `AdminAuthService`    | `admin-auth.service.ts`       | Login, logout, getToken, isAuthenticated     |
| `adminAuthGuard`      | `admin-auth.guard.ts`         | Protege rotas `/admin/*` → redireciona `/login` |
| `adminAuthInterceptor`| `admin-auth.interceptor.ts`   | Injeta `Bearer` em requisições `/api/admin`  |

### Fluxo do Paciente (JWT direto)

O paciente recebe um link com token JWT na querystring (`?token=...`). O token é extraído pelo componente e enviado manualmente no header `Authorization` das requisições ao backend. Não passa pelo interceptor administrativo.

---

## 🗺 Roteamento

| Rota                        | Componente                  | Guard           | Descrição                                   |
|-----------------------------|-----------------------------|-----------------|----------------------------------------------|
| `/login`                    | `AdminLoginComponent`       | —               | Tela de login pública                        |
| `/admin`                    | `AdminDashboard`            | `adminAuthGuard`| Dashboard + gestão da fila                   |
| `/admin/fila`               | (redirect → `/admin`)       | —               | Alias para o dashboard                       |
| `/admin/agenda`             | `AgendaList`                | `adminAuthGuard`| Listagem de agendas cirúrgicas               |
| `/admin/agenda/:id`         | `AgendaDetail`              | `adminAuthGuard`| Detalhe da agenda (sessões + itens)          |
| `/admin/programacao/mapa/diario` | `MapaCirurgicoPage`    | `adminAuthGuard`| Mapa cirurgico oficial por dia                 |
| `/admin/programacao/mapa/semanal` | `MapaCirurgicoPage`   | `adminAuthGuard`| Mapa cirurgico oficial por semana              |
| `/atualizar`                | `PatientPortalComponent`    | —               | Portal do paciente (link mágico)             |
| `/confirmar-cirurgia`       | `ConfirmarCirurgiaComponent`| —               | Confirmação de cirurgia (lazy loaded)        |
| `/docs-projeto`             | `DocsProjeto`               | —               | Documentação técnica (lazy loaded)           |
| `/` (raiz)                  | (redirect → `/admin`)       | —               | Redireciona para o painel                    |

---

## 🔌 Comunicação com o Backend

As URLs da API são gerenciadas dinamicamente pelo arquivo `constants.ts`:

```typescript
const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

export const CONFIG = {
  API_URL: isLocalhost
    ? 'http://localhost:8000'
    : 'https://hulw-inteligente-backend.vercel.app',

  PORTAL_URL: isLocalhost
    ? 'http://localhost:4200'
    : window.location.origin,
};
```

**Em desenvolvimento** (`localhost`): conecta à API em `http://localhost:8000`.
**Em produção** (Vercel): conecta automaticamente a `https://hulw-inteligente-backend.vercel.app`.

### Serviços HTTP

| Serviço          | Arquivo             | Responsabilidade                                           |
|------------------|---------------------|------------------------------------------------------------|
| `FilaService`    | `fila.service.ts`   | CRUD da fila, busca ativa, resumo, histórico              |
| `AgendaService`  | `agenda.ts`         | CRUD de agendas, sessões, itens, elegíveis, substituição  |
| `MapaCirurgicoService` | `admin-mapa-cirurgico/mapa-cirurgico.service.ts` | Consultas, explicacoes, Bate Mapa e exportacoes PDF/XLSX |
| `AdminAuthService`| `admin-auth.service.ts` | Login e gestão de sessão administrativa              |

---

## 🚀 Como Executar Localmente

### 1. Pré-requisitos

- **Node.js** 18+ (recomendado: 20+)
- **npm** 10+
- Backend rodando localmente em `http://localhost:8000` ([ver README do backend](https://github.com/LucasFM10/hulw-inteligente-backend))

### 2. Clonar e Instalar

```bash
git clone https://github.com/LucasFM10/hulw-inteligente-frontend.git
cd hulw-inteligente-frontend

npm install
```

### 3. Executar em Desenvolvimento

```bash
ng serve
# ou
npm start
```

A aplicação estará disponível em: **`http://localhost:4200`**

O `constants.ts` detectará automaticamente o ambiente local e apontará para a API em `http://localhost:8000`.

### 4. Build de Produção

```bash
ng build
# ou
npm run build
```

Os artefatos são gerados em `dist/portal-paciente/`.

### 5. Executar Testes

```bash
npm test
```

---

## ☁ Deploy em Produção (Vercel)

O deploy é feito automaticamente pela Vercel a cada push na branch `master`.

A Vercel detecta automaticamente o projeto Angular e executa `ng build`. O `constants.ts` detectará o hostname de produção e conectará à API em `https://hulw-inteligente-backend.vercel.app`.

**URL de produção**: `https://hulw-inteligente-frontend.vercel.app`

### Configuração Essencial na Vercel

Para que o roteamento SPA funcione corretamente (evitando 404 em rotas como `/admin`), certifique-se de que existe um arquivo `vercel.json` na raiz ou configure o **Rewrites** no painel da Vercel para redirecionar todas as rotas para `index.html`.

---

## 📜 Licença

Projeto acadêmico desenvolvido para o **Hospital Universitário Lauro Wanderley (HULW/UFPB)**.
