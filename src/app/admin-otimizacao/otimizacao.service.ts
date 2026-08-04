import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';
import {
  EspecialidadeResumo,
  GerarPropostaOtimizacaoRequest,
  GerarPropostaOtimizacaoResponse,
  PropostaOtimizacaoDetalhe,
} from './otimizacao.models';

@Injectable({
  providedIn: 'root',
})
export class OtimizacaoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${CONFIG.API_URL}/api/admin/otimizacao`;

  gerarProposta(payload: GerarPropostaOtimizacaoRequest): Observable<GerarPropostaOtimizacaoResponse> {
    return this.http.post<GerarPropostaOtimizacaoResponse>(`${this.baseUrl}/propostas/gerar`, payload);
  }

  obterProposta(propostaId: string): Observable<PropostaOtimizacaoDetalhe> {
    return this.http.get<PropostaOtimizacaoDetalhe>(`${this.baseUrl}/propostas/${propostaId}`);
  }

  listarEspecialidades(): Observable<EspecialidadeResumo[]> {
    return this.http.get<EspecialidadeResumo[]>(`${CONFIG.API_URL}/admin/especialidades`);
  }
}
