import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';
import { Equipamento, EquipamentoCreate, EquipamentoUpdate } from './equipamento';

@Injectable({
  providedIn: 'root',
})
export class EquipamentosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${CONFIG.API_URL}/admin/equipamentos`;

  listarEquipamentos(): Observable<Equipamento[]> {
    return this.http.get<Equipamento[]>(this.baseUrl);
  }

  buscarEquipamento(id: string): Observable<Equipamento> {
    return this.http.get<Equipamento>(`${this.baseUrl}/${id}`);
  }

  criarEquipamento(payload: EquipamentoCreate): Observable<Equipamento> {
    return this.http.post<Equipamento>(this.baseUrl, payload);
  }

  atualizarEquipamento(id: string, payload: EquipamentoUpdate): Observable<Equipamento> {
    return this.http.patch<Equipamento>(`${this.baseUrl}/${id}`, payload);
  }

  desativarEquipamento(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  reativarEquipamento(id: string): Observable<Equipamento> {
    return this.http.patch<Equipamento>(`${this.baseUrl}/${id}`, { ativo: true });
  }
}
