import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';
import { SalaCirurgica, SalaCirurgicaCreate, SalaCirurgicaUpdate } from './sala';

@Injectable({
  providedIn: 'root',
})
export class SalasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${CONFIG.API_URL}/admin/salas-cirurgicas`;

  listarSalas(): Observable<SalaCirurgica[]> {
    return this.http.get<SalaCirurgica[]>(this.baseUrl);
  }

  listarEspecialidades(): Observable<{ id: string; nome: string }[]> {
    return this.http.get<{ id: string; nome: string }[]>(`${CONFIG.API_URL}/admin/especialidades`);
  }

  buscarSala(id: string): Observable<SalaCirurgica> {
    return this.http.get<SalaCirurgica>(`${this.baseUrl}/${id}`);
  }

  criarSala(payload: SalaCirurgicaCreate): Observable<SalaCirurgica> {
    return this.http.post<SalaCirurgica>(this.baseUrl, payload);
  }

  atualizarSala(id: string, payload: SalaCirurgicaUpdate): Observable<SalaCirurgica> {
    return this.http.patch<SalaCirurgica>(`${this.baseUrl}/${id}`, payload);
  }

  desativarSala(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  reativarSala(id: string): Observable<SalaCirurgica> {
    return this.http.patch<SalaCirurgica>(`${this.baseUrl}/${id}`, { ativa: true });
  }
}
