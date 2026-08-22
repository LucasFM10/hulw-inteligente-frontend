import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';
import { CONFIG } from './constants';

export type PapelUsuario =
  | 'ADMINISTRADOR_GLOBAL'
  | 'REVISOR_ESPECIALIDADE'
  | 'VISUALIZADOR';

export interface EspecialidadeUsuario {
  id: string;
  nome: string;
}

export interface UsuarioAtual {
  id: string;
  nome: string;
  email: string;
  ativo: boolean;
  papel: PapelUsuario;
  especialidades: EspecialidadeUsuario[];
  troca_senha_obrigatoria: boolean;
}

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  access_token: string;
  token_type: string;
  user_id: string;
  email: string;
}

const API_BASE = CONFIG.API_URL;
const TOKEN_KEY = 'admin_access_token';
const USER_EMAIL_KEY = 'admin_user_email';

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly currentUserSubject = new BehaviorSubject<UsuarioAtual | null>(null);
  private readonly currentEmailSubject = new BehaviorSubject<string | null>(
    localStorage.getItem(USER_EMAIL_KEY)
  );

  readonly currentUser$ = this.currentUserSubject.asObservable();
  readonly currentUserEmail$ = this.currentEmailSubject.asObservable();

  login(credentials: AdminLoginRequest): Observable<AdminLoginResponse> {
    return this.http.post<AdminLoginResponse>(`${API_BASE}/api/admin/login`, credentials).pipe(
      tap((response) => {
        localStorage.setItem(TOKEN_KEY, response.access_token);
        localStorage.setItem(USER_EMAIL_KEY, response.email);
        this.currentEmailSubject.next(response.email);
        this.currentUserSubject.next(null);
      })
    );
  }

  loadCurrentUser(force = false): Observable<UsuarioAtual> {
    const cached = this.currentUserSubject.value;
    if (cached && !force) {
      return of(cached);
    }
    return this.http.get<UsuarioAtual>(`${API_BASE}/api/admin/me`).pipe(
      tap((usuario) => {
        this.currentUserSubject.next(usuario);
        localStorage.setItem(USER_EMAIL_KEY, usuario.email);
        this.currentEmailSubject.next(usuario.email);
      })
    );
  }

  changePassword(senhaAtual: string, novaSenha: string): Observable<void> {
    return this.http.post<void>(`${API_BASE}/api/admin/me/password`, {
      senha_atual: senhaAtual,
      nova_senha: novaSenha,
    }).pipe(tap(() => {
      const atual = this.currentUserSubject.value;
      if (atual) {
        this.currentUserSubject.next({ ...atual, troca_senha_obrigatoria: false });
      }
    }));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_EMAIL_KEY);
    this.currentUserSubject.next(null);
    this.currentEmailSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  get currentUser(): UsuarioAtual | null {
    return this.currentUserSubject.value;
  }

  isGlobalAdmin(): boolean {
    return this.currentUser?.papel === 'ADMINISTRADOR_GLOBAL';
  }
}
