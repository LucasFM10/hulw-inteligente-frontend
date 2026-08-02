import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';
import { Material, MaterialCreate, MaterialUpdate } from './material';

@Injectable({
  providedIn: 'root',
})
export class MateriaisService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${CONFIG.API_URL}/admin/materiais`;

  listarMateriais(): Observable<Material[]> {
    return this.http.get<Material[]>(this.baseUrl);
  }

  buscarMaterial(id: string): Observable<Material> {
    return this.http.get<Material>(`${this.baseUrl}/${id}`);
  }

  criarMaterial(payload: MaterialCreate): Observable<Material> {
    return this.http.post<Material>(this.baseUrl, payload);
  }

  atualizarMaterial(id: string, payload: MaterialUpdate): Observable<Material> {
    return this.http.patch<Material>(`${this.baseUrl}/${id}`, payload);
  }

  desativarMaterial(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  reativarMaterial(id: string): Observable<Material> {
    return this.http.patch<Material>(`${this.baseUrl}/${id}`, { ativo: true });
  }
}
