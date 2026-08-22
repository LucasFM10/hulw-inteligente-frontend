import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminAuthService } from '../admin-auth.service';

@Component({
  selector: 'app-alterar-senha',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './alterar-senha.html',
})
export class AlterarSenha {
  private readonly auth = inject(AdminAuthService);
  private readonly router = inject(Router);
  senhaAtual = '';
  novaSenha = '';
  confirmacao = '';
  saving = signal(false);
  error = signal<string | null>(null);

  submit(): void {
    if (this.novaSenha.length < 10 || this.novaSenha !== this.confirmacao) {
      this.error.set('A nova senha deve ter ao menos 10 caracteres e coincidir com a confirmacao.');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.auth.changePassword(this.senhaAtual, this.novaSenha).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: (err) => {
        this.error.set(err?.error?.detail ?? 'Nao foi possivel alterar a senha.');
        this.saving.set(false);
      },
    });
  }

  logout(): void { this.auth.logout(); }
}
