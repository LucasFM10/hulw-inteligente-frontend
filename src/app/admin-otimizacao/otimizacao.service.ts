import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';
import {
  AprovarConverterPropostaRequest,
  AprovarConverterPropostaResponse,
  ComparacaoVersoes,
  CriarVersaoRevisaoRequest,
  EspecialidadeResumo,
  GerarPropostaOtimizacaoRequest,
  GerarPropostaOtimizacaoResponse,
  ProfissionalResumoOtimizacao,
  PropostaOtimizacaoDetalhe,
  RevisaoPropostaResponse,
  SalaResumoOtimizacao,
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

  revisarProposta(propostaId: string, payload: CriarVersaoRevisaoRequest): Observable<RevisaoPropostaResponse> {
    return this.http.post<RevisaoPropostaResponse>(`${this.baseUrl}/propostas/${propostaId}/versoes`, payload);
  }

  compararVersoes(propostaId: string, versaoOrigemId: string, versaoDestinoId: string): Observable<ComparacaoVersoes> {
    return this.http.get<ComparacaoVersoes>(
      `${this.baseUrl}/propostas/${propostaId}/comparar`,
      { params: { versao_origem_id: versaoOrigemId, versao_destino_id: versaoDestinoId } },
    );
  }

  aprovarConverterProposta(
    propostaId: string,
    payload: AprovarConverterPropostaRequest,
  ): Observable<AprovarConverterPropostaResponse> {
    return this.http.post<AprovarConverterPropostaResponse>(`${this.baseUrl}/propostas/${propostaId}/aprovar-e-converter`, payload);
  }

  listarEspecialidades(): Observable<EspecialidadeResumo[]> {
    return this.http.get<EspecialidadeResumo[]>(`${CONFIG.API_URL}/admin/especialidades`);
  }

  listarSalas(): Observable<SalaResumoOtimizacao[]> {
    return this.http.get<SalaResumoOtimizacao[]>(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
  }

  listarProfissionais(): Observable<ProfissionalResumoOtimizacao[]> {
    return this.http.get<ProfissionalResumoOtimizacao[]>(`${CONFIG.API_URL}/admin/profissionais`);
  }
}
