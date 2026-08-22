import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';
import { PapelUsuario, UsuarioAtual } from '../admin-auth.service';

export interface UsuarioAdmin extends UsuarioAtual {
  ultimo_login: string | null;
  created_at: string;
  updated_at: string;
}

export interface UsuarioPayload {
  nome: string;
  email: string;
  papel: PapelUsuario;
  especialidade_ids: string[];
  ativo: boolean;
  senha_temporaria?: string;
}

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly http = inject(HttpClient);
  private readonly base = `${CONFIG.API_URL}/api/admin/usuarios`;

  listar(): Observable<UsuarioAdmin[]> {
    return this.http.get<UsuarioAdmin[]>(this.base);
  }

  criar(payload: UsuarioPayload): Observable<UsuarioAdmin> {
    return this.http.post<UsuarioAdmin>(this.base, payload);
  }

  editar(id: string, payload: Partial<UsuarioPayload>): Observable<UsuarioAdmin> {
    return this.http.patch<UsuarioAdmin>(`${this.base}/${id}`, payload);
  }

  resetarSenha(id: string, senhaTemporaria: string): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/resetar-senha`, {
      senha_temporaria: senhaTemporaria,
    });
  }
}
