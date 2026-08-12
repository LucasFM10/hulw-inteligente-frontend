import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AdminSidebarComponent } from '../../components/admin-sidebar/admin-sidebar.component';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import { EspecialidadeResumo, GerarPropostaOtimizacaoRequest, GerarPropostaOtimizacaoResponse } from '../otimizacao.models';
import { OtimizacaoService } from '../otimizacao.service';

@Component({
  selector: 'app-gerar-proposta',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, AdminSidebarComponent, RotuloEnumPipe],
  templateUrl: './gerar-proposta.html',
  styleUrl: './gerar-proposta.css',
})
export class GerarProposta implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly otimizacaoService = inject(OtimizacaoService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  especialidades: EspecialidadeResumo[] = [];
  loadingEspecialidades = false;
  gerando = false;
  erro = '';
  ultimaResposta: GerarPropostaOtimizacaoResponse | null = null;

  form = this.fb.nonNullable.group({
    periodo_inicio: [this.formatarData(new Date()), [Validators.required]],
    periodo_fim: [this.formatarData(this.dataMaisDias(new Date(), 6)), [Validators.required]],
    especialidade_id: [''],
    limite_tempo_segundos: [30, [Validators.required, Validators.min(1), Validators.max(300)]],
    idempotency_key: [''],
    confirmar_geracao: [false, [Validators.requiredTrue]],
  });

  ngOnInit(): void {
    this.carregarEspecialidades();
  }

  carregarEspecialidades(): void {
    this.loadingEspecialidades = true;
    this.otimizacaoService.listarEspecialidades().subscribe({
      next: (especialidades) => {
        this.especialidades = especialidades;
        this.loadingEspecialidades = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadingEspecialidades = false;
        this.erro = 'Não foi possível carregar especialidades. A geração ainda pode ser feita sem filtro.';
        this.cdr.detectChanges();
      },
    });
  }

  gerar(): void {
    this.erro = '';
    this.ultimaResposta = null;
    if (this.form.invalid || !this.periodoValido()) {
      this.form.markAllAsTouched();
      if (!this.periodoValido()) {
        this.erro = 'O período final deve ser igual ou posterior ao período inicial.';
      }
      return;
    }

    const value = this.form.getRawValue();
    const payload: GerarPropostaOtimizacaoRequest = {
      periodo_inicio: value.periodo_inicio,
      periodo_fim: value.periodo_fim,
      especialidade_id: value.especialidade_id || null,
      limite_tempo_segundos: value.limite_tempo_segundos,
      idempotency_key: value.idempotency_key.trim() || null,
      confirmar_geracao: value.confirmar_geracao,
    };

    this.gerando = true;
    this.otimizacaoService.gerarProposta(payload).subscribe({
      next: (resposta) => {
        this.gerando = false;
        this.ultimaResposta = resposta;
        this.router.navigate(['/admin/otimizacao/propostas', resposta.proposta_id]);
      },
      error: (erro) => {
        this.gerando = false;
        this.erro = this.extrairMensagemErro(erro);
        this.cdr.detectChanges();
      },
    });
  }

  periodoValido(): boolean {
    const inicio = this.form.controls.periodo_inicio.value;
    const fim = this.form.controls.periodo_fim.value;
    return !inicio || !fim || inicio <= fim;
  }

  limiteInvalido(): boolean {
    const controle = this.form.controls.limite_tempo_segundos;
    return controle.invalid && (controle.dirty || controle.touched);
  }

  trackById(index: number, item: EspecialidadeResumo): string {
    return item.id;
  }

  private extrairMensagemErro(erro: any): string {
    const detalhe = erro?.error?.detail;
    if (typeof detalhe === 'string') {
      return detalhe;
    }
    if (Array.isArray(detalhe) && detalhe.length > 0 && detalhe[0]?.msg) {
      return detalhe[0].msg;
    }
    return 'Não foi possível gerar a proposta. Verifique os dados e tente novamente.';
  }

  private formatarData(data: Date): string {
    return data.toISOString().slice(0, 10);
  }

  private dataMaisDias(data: Date, dias: number): Date {
    const copia = new Date(data);
    copia.setDate(copia.getDate() + dias);
    return copia;
  }
}
