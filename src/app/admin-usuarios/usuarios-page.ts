import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AdminSidebarComponent } from '../components/admin-sidebar/admin-sidebar.component';
import { CONFIG } from '../constants';
import { EspecialidadeUsuario, PapelUsuario } from '../admin-auth.service';
import { UsuarioAdmin, UsuarioPayload, UsuariosService } from './usuarios.service';

@Component({
  selector: 'app-usuarios-page',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminSidebarComponent],
  templateUrl: './usuarios-page.html',
  styleUrl: './usuarios-page.css',
})
export class UsuariosPage implements OnInit {
  private readonly service = inject(UsuariosService);
  private readonly http = inject(HttpClient);

  usuarios = signal<UsuarioAdmin[]>([]);
  especialidades = signal<EspecialidadeUsuario[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  selectedId = signal<string | null>(null);
  createMode = signal(false);

  form: UsuarioPayload = this.emptyForm();
  resetPassword = '';
  readonly papeis: { value: PapelUsuario; label: string }[] = [
    { value: 'ADMINISTRADOR_GLOBAL', label: 'Administrador global' },
    { value: 'REVISOR_ESPECIALIDADE', label: 'Revisor de especialidade' },
    { value: 'VISUALIZADOR', label: 'Visualizador' },
  ];

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    forkJoin({
      usuarios: this.service.listar(),
      especialidades: this.http.get<EspecialidadeUsuario[]>(`${CONFIG.API_URL}/admin/especialidades`),
    }).subscribe({
      next: ({ usuarios, especialidades }) => {
        this.usuarios.set(usuarios);
        this.especialidades.set(especialidades);
        this.loading.set(false);
      },
      error: (err) => this.handleError(err),
    });
  }

  newUser(): void {
    this.form = this.emptyForm();
    this.resetPassword = '';
    this.selectedId.set(null);
    this.createMode.set(true);
    this.clearMessages();
  }

  edit(usuario: UsuarioAdmin): void {
    this.form = {
      nome: usuario.nome,
      email: usuario.email,
      papel: usuario.papel,
      especialidade_ids: usuario.especialidades.map((item) => item.id),
      ativo: usuario.ativo,
    };
    this.resetPassword = '';
    this.selectedId.set(usuario.id);
    this.createMode.set(false);
    this.clearMessages();
  }

  cancel(): void {
    this.selectedId.set(null);
    this.createMode.set(false);
    this.clearMessages();
  }

  save(): void {
    this.saving.set(true);
    this.clearMessages();
    const id = this.selectedId();
    const request = this.createMode()
      ? this.service.criar(this.form)
      : this.service.editar(id!, {
          nome: this.form.nome,
          email: this.form.email,
          papel: this.form.papel,
          especialidade_ids: this.form.especialidade_ids,
          ativo: this.form.ativo,
        });
    request.subscribe({
      next: () => {
        this.success.set(this.createMode() ? 'Usuario criado.' : 'Usuario atualizado.');
        this.saving.set(false);
        this.selectedId.set(null);
        this.createMode.set(false);
        this.reload();
      },
      error: (err) => this.handleError(err),
    });
  }

  toggleActive(usuario: UsuarioAdmin): void {
    this.service.editar(usuario.id, { ativo: !usuario.ativo }).subscribe({
      next: () => this.reload(),
      error: (err) => this.handleError(err),
    });
  }

  reset(): void {
    const id = this.selectedId();
    if (!id || this.resetPassword.length < 10) return;
    this.saving.set(true);
    this.service.resetarSenha(id, this.resetPassword).subscribe({
      next: () => {
        this.resetPassword = '';
        this.saving.set(false);
        this.success.set('Senha temporaria redefinida. A troca sera exigida no proximo acesso.');
        this.reload();
      },
      error: (err) => this.handleError(err),
    });
  }

  toggleEspecialidade(id: string, checked: boolean): void {
    this.form.especialidade_ids = checked
      ? [...this.form.especialidade_ids, id]
      : this.form.especialidade_ids.filter((item) => item !== id);
  }

  hasEspecialidade(id: string): boolean {
    return this.form.especialidade_ids.includes(id);
  }

  private emptyForm(): UsuarioPayload {
    return { nome: '', email: '', senha_temporaria: '', papel: 'VISUALIZADOR', especialidade_ids: [], ativo: true };
  }

  private clearMessages(): void {
    this.error.set(null);
    this.success.set(null);
  }

  private handleError(err: any): void {
    this.error.set(err?.error?.detail ?? 'Nao foi possivel concluir a operacao.');
    this.loading.set(false);
    this.saving.set(false);
  }
}
