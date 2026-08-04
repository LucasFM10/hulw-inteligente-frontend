import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CONFIG } from '../constants';
import { ExplicacaoAlocacao, FiltrosMapaCirurgico, MapaCirurgico, ModoMapa, ResumoBateMapa } from './mapa-cirurgico.models';

@Injectable({ providedIn: 'root' })
export class MapaCirurgicoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${CONFIG.API_URL}/api/admin/mapa-cirurgico`;

  consultar(modo: ModoMapa, data: string, filtros: FiltrosMapaCirurgico): Observable<MapaCirurgico> {
    let params = this.parametrosFiltros(filtros);
    params = params.set(modo === 'diario' ? 'data' : 'inicio', data);
    return this.http.get<MapaCirurgico>(`${this.baseUrl}/${modo}`, { params });
  }

  obterExplicacao(itemId: string): Observable<ExplicacaoAlocacao> {
    return this.http.get<ExplicacaoAlocacao>(`${this.baseUrl}/itens/${itemId}/explicacao`);
  }

  obterBateMapa(agendaId: string): Observable<ResumoBateMapa> {
    return this.http.get<ResumoBateMapa>(`${this.baseUrl}/agendas/${agendaId}/bate-mapa`);
  }

  exportar(
    formato: 'pdf' | 'xlsx',
    inicio: string,
    fim: string,
    filtros: FiltrosMapaCirurgico,
    incluirBateMapa: boolean,
  ): Observable<HttpResponse<Blob>> {
    let params = this.parametrosFiltros(filtros)
      .set('inicio', inicio)
      .set('fim', fim)
      .set('incluir_bate_mapa', incluirBateMapa);
    return this.http.get(`${this.baseUrl}/exportar/${formato}`, {
      params,
      observe: 'response',
      responseType: 'blob',
    });
  }

  private parametrosFiltros(filtros: FiltrosMapaCirurgico): HttpParams {
    let params = new HttpParams();
    const valores: Array<[string, string]> = [
      ['agenda_id', filtros.agenda_id],
      ['area', filtros.area],
      ['sala_id', filtros.sala_id],
      ['especialidade_id', filtros.especialidade_id],
      ['cirurgiao_id', filtros.cirurgiao_id],
      ['turno', filtros.turno],
      ['status', filtros.status],
      ['prontidao', filtros.prontidao],
    ];
    for (const [chave, valor] of valores) {
      if (valor) {
        params = params.set(chave, valor);
      }
    }
    if (filtros.somente_alertas) {
      params = params.set('somente_alertas', true);
    }
    return params;
  }
}
