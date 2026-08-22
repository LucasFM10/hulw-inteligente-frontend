import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { AdminAuthService } from '../../admin-auth.service';

/**
 * Componente standalone reutilizável para a barra lateral de navegação administrativa (Sidebar).
 * Centraliza os 6 itens de menu, a identificação visual do HULW, os ícones, a rota ativa
 * e o encerramento da sessão (Logout).
 */
@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-sidebar.component.html',
})
export class AdminSidebarComponent {
  readonly authService = inject(AdminAuthService);

  canManageUsers(): boolean {
    return this.authService.isGlobalAdmin?.() ?? false;
  }

  /**
   * Encerra a sessão do administrador através do AdminAuthService.
   */
  logout(): void {
    this.authService.logout();
  }
}
