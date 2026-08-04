import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AdminAuthService } from '../../admin-auth.service';
import { OtimizacaoService } from '../otimizacao.service';
import { GerarProposta } from './gerar-proposta';

describe('GerarProposta', () => {
  let fixture: ComponentFixture<GerarProposta>;
  let component: GerarProposta;
  let serviceMock: {
    listarEspecialidades: ReturnType<typeof vi.fn>;
    gerarProposta: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    serviceMock = {
      listarEspecialidades: vi.fn().mockReturnValue(of([{ id: 'esp-1', nome: 'Cirurgia Geral' }])),
      gerarProposta: vi.fn().mockReturnValue(of({
        execucao_id: 'exec-1',
        proposta_id: 'prop-1',
        versao_id: 'versao-1',
        status: 'VIAVEL',
        solucao_encontrada: true,
        quantidade_total_demandas: 2,
        quantidade_alocada: 1,
        quantidade_nao_alocada: 1,
        total_conflitos: 0,
        metricas_json: {},
        idempotente: false,
        mensagem: 'Gerada',
      })),
    };

    await TestBed.configureTestingModule({
      imports: [GerarProposta],
      providers: [
        provideRouter([]),
        { provide: OtimizacaoService, useValue: serviceMock },
        { provide: AdminAuthService, useValue: { logout: vi.fn() } },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(GerarProposta);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve criar a tela e carregar especialidades', () => {
    expect(component).toBeTruthy();
    expect(serviceMock.listarEspecialidades).toHaveBeenCalledTimes(1);
    expect(component.especialidades.length).toBe(1);
  });

  it('deve enviar payload confirmado e navegar para a analise', () => {
    component.form.patchValue({
      periodo_inicio: '2026-08-10',
      periodo_fim: '2026-08-14',
      especialidade_id: 'esp-1',
      limite_tempo_segundos: 20,
      idempotency_key: 'epico-8-ui',
      confirmar_geracao: true,
    });

    component.gerar();

    expect(serviceMock.gerarProposta).toHaveBeenCalledWith({
      periodo_inicio: '2026-08-10',
      periodo_fim: '2026-08-14',
      especialidade_id: 'esp-1',
      limite_tempo_segundos: 20,
      idempotency_key: 'epico-8-ui',
      confirmar_geracao: true,
    });
    expect(router.navigate).toHaveBeenCalledWith(['/admin/otimizacao/propostas', 'prop-1']);
  });
});
