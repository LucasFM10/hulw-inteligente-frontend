import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';
import { OPME, OPMECreate, OPMEUpdate } from './opme';

@Injectable({
  providedIn: 'root',
})
export class OPMEService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${CONFIG.API_URL}/admin/opme`;

  listarItens(): Observable<OPME[]> {
    return this.http.get<OPME[]>(this.baseUrl);
  }

  buscarItem(id: string): Observable<OPME> {
    return this.http.get<OPME>(`${this.baseUrl}/${id}`);
  }

  criarItem(payload: OPMECreate): Observable<OPME> {
    return this.http.post<OPME>(this.baseUrl, payload);
  }

  atualizarItem(id: string, payload: OPMEUpdate): Observable<OPME> {
    return this.http.patch<OPME>(`${this.baseUrl}/${id}`, payload);
  }

  desativarItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  reativarItem(id: string): Observable<OPME> {
    return this.http.patch<OPME>(`${this.baseUrl}/${id}`, { ativo: true });
  }
}
