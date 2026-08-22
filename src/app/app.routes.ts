import { Routes } from '@angular/router';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { PatientPortalComponent } from './patient-portal/patient-portal';
import { AdminLoginComponent } from './admin-login/admin-login';
import { adminAuthGuard, adminGlobalGuard } from './admin-auth.guard';
import { AgendaList } from './admin-agenda/agenda-list/agenda-list';
import { AgendaDetail } from './admin-agenda/agenda-detail/agenda-detail';

export const routes: Routes = [
  {
    path: 'docs-projeto',
    loadComponent: () => import('./docs-projeto/docs-projeto').then(m => m.DocsProjeto),
  },

  // Tela de login (pública)
  { path: 'login', component: AdminLoginComponent },

  {
    path: 'admin/alterar-senha',
    loadComponent: () => import('./admin-alterar-senha/alterar-senha').then(m => m.AlterarSenha),
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/usuarios',
    loadComponent: () => import('./admin-usuarios/usuarios-page').then(m => m.UsuariosPage),
    canActivate: [adminAuthGuard, adminGlobalGuard],
  },

  // Painel admin — protegido pelo guard de autenticação
  {
    path: 'admin',
    component: AdminDashboard,
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/fila',
    redirectTo: '/admin',
    pathMatch: 'full'
  },
  {
    path: 'admin/agenda',
    component: AgendaList,
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/agenda/:id',
    component: AgendaDetail,
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/otimizacao/gerar',
    loadComponent: () => import('./admin-otimizacao/gerar-proposta/gerar-proposta').then(m => m.GerarProposta),
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/otimizacao/propostas/:propostaId',
    loadComponent: () => import('./admin-otimizacao/proposta-analise/proposta-analise').then(m => m.PropostaAnalise),
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/programacao/mapa/diario',
    loadComponent: () => import('./admin-mapa-cirurgico/mapa-cirurgico-page/mapa-cirurgico-page').then(m => m.MapaCirurgicoPage),
    canActivate: [adminAuthGuard],
    data: { modo: 'diario' },
  },
  {
    path: 'admin/programacao/mapa/semanal',
    loadComponent: () => import('./admin-mapa-cirurgico/mapa-cirurgico-page/mapa-cirurgico-page').then(m => m.MapaCirurgicoPage),
    canActivate: [adminAuthGuard],
    data: { modo: 'semanal' },
  },
  {
    path: 'admin/salas-cirurgicas',
    loadComponent: () => import('./admin-salas/salas-list/salas-list').then(m => m.SalasList),
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/equipamentos',
    loadComponent: () => import('./admin-equipamentos/equipamentos-list/equipamentos-list').then(m => m.EquipamentosList),
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/materiais',
    loadComponent: () => import('./admin-materiais/materiais-list/materiais-list').then(m => m.MateriaisList),
    canActivate: [adminAuthGuard],
  },
  {
    path: 'admin/opme',
    loadComponent: () => import('./admin-opme/opme-list/opme-list').then(m => m.OPMEList),
    canActivate: [adminAuthGuard],
  },

  // Portal do paciente (link mágico via token JWT)
  { path: 'atualizar', component: PatientPortalComponent },
  
  // Fase 5: Confirmação de Cirurgia do Paciente
  { 
    path: 'confirmar-cirurgia', 
    loadComponent: () => import('./confirmar-cirurgia/confirmar-cirurgia.component').then(m => m.ConfirmarCirurgiaComponent) 
  },

  // Rota padrão → redireciona para o painel (o guard lida com não autenticados)
  { path: '', redirectTo: '/admin', pathMatch: 'full' },
];
