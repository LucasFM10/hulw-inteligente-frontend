import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { SalasService } from '../salas.service';
import { SalaCirurgica, SalaCirurgicaCreate, SalaCirurgicaUpdate } from '../sala';

import { AdminSidebarComponent } from '../../components/admin-sidebar/admin-sidebar.component';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';

@Component({
  selector: 'app-salas-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, AdminSidebarComponent, RotuloEnumPipe],
  templateUrl: './salas-list.html',
  styleUrl: './salas-list.css',
})
export class SalasList implements OnInit {
  private readonly salasService = inject(SalasService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  salas: SalaCirurgica[] = [];
  especialidades: { id: string; nome: string }[] = [];
  especialidadeIdsSelecionadas = new Set<string>();
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  exibirInativas = false;

  // Modal de formulário (Criar / Editar)
  isModalOpen = false;
  isEditing = false;
  editingSalaId: string | null = null;
  isSubmitting = false;
  modalError: string | null = null;

  salaForm: FormGroup = this.fb.group({
    nome: ['', [Validators.required]],
    codigo: [''],
    descricao: [''],
    tipo_sala: [''],
    bloco_cirurgico: [''],
    andar: [''],
    capacidade_anestesia: [''],
    ativa: [true],
  });

  // Modal de confirmação de desativação
  isDeleteModalOpen = false;
  salaToDelete: SalaCirurgica | null = null;
  isDeleting = false;

  ngOnInit(): void {
    this.carregarSalas();
    this.salasService.listarEspecialidades().subscribe({
      next: (dados) => {
        this.especialidades = dados;
        this.cdr.detectChanges();
      },
    });
  }

  get salasExibidas(): SalaCirurgica[] {
    if (this.exibirInativas) {
      return this.salas;
    }
    return this.salas.filter((s) => s.ativa);
  }

  carregarSalas(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.salasService.listarSalas().subscribe({
      next: (dados) => {
        this.salas = dados;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = this.extrairMensagemErro(err);
        this.cdr.detectChanges();
      },
    });
  }

  toggleExibirInativas(): void {
    this.exibirInativas = !this.exibirInativas;
  }

  abrirModalCriar(): void {
    this.isEditing = false;
    this.editingSalaId = null;
    this.modalError = null;
    this.especialidadeIdsSelecionadas.clear();
    this.salaForm.reset({
      nome: '',
      codigo: '',
      descricao: '',
      tipo_sala: '',
      bloco_cirurgico: '',
      andar: '',
      capacidade_anestesia: '',
      ativa: true,
    });
    this.isModalOpen = true;
  }

  abrirModalEditar(sala: SalaCirurgica): void {
    this.isEditing = true;
    this.editingSalaId = sala.id;
    this.modalError = null;
    this.especialidadeIdsSelecionadas = new Set(sala.especialidade_ids || []);
    this.salaForm.patchValue({
      nome: sala.nome,
      codigo: sala.codigo || '',
      descricao: sala.descricao || '',
      tipo_sala: sala.tipo_sala || '',
      bloco_cirurgico: sala.bloco_cirurgico || '',
      andar: sala.andar || '',
      capacidade_anestesia: sala.capacidade_anestesia || '',
      ativa: sala.ativa,
    });
    this.isModalOpen = true;
  }

  fecharModal(): void {
    if (!this.isSubmitting) {
      this.isModalOpen = false;
      this.modalError = null;
    }
  }

  alternarEspecialidade(especialidadeId: string, marcada: boolean): void {
    if (marcada) {
      this.especialidadeIdsSelecionadas.add(especialidadeId);
    } else {
      this.especialidadeIdsSelecionadas.delete(especialidadeId);
    }
  }

  nomesEspecialidades(sala: SalaCirurgica): string {
    const ids = new Set(sala.especialidade_ids || []);
    return this.especialidades.filter((item) => ids.has(item.id)).map((item) => item.nome).join(', ') || '-';
  }

  salvarSala(): void {
    this.modalError = null;

    if (this.salaForm.invalid) {
      this.modalError = 'O campo "Nome da Sala" é de preenchimento obrigatório.';
      return;
    }

    const formValues = this.salaForm.value;
    const nomeTrimmed = formValues.nome ? formValues.nome.trim() : '';

    if (!nomeTrimmed) {
      this.modalError = 'O campo "Nome da Sala" não pode ser vazio.';
      return;
    }

    this.isSubmitting = true;

    if (this.isEditing && this.editingSalaId) {
      const payload: SalaCirurgicaUpdate = {
        nome: nomeTrimmed,
        codigo: formValues.codigo ? formValues.codigo.trim() : null,
        descricao: formValues.descricao ? formValues.descricao.trim() : null,
        tipo_sala: formValues.tipo_sala ? formValues.tipo_sala.trim() : null,
        bloco_cirurgico: formValues.bloco_cirurgico ? formValues.bloco_cirurgico.trim() : null,
        andar: formValues.andar ? formValues.andar.trim() : null,
        capacidade_anestesia: formValues.capacidade_anestesia ? formValues.capacidade_anestesia.trim() : null,
        ativa: formValues.ativa,
        especialidade_ids: Array.from(this.especialidadeIdsSelecionadas),
      };

      this.salasService.atualizarSala(this.editingSalaId, payload).subscribe({
        next: (salaAtualizada) => {
          this.isSubmitting = false;
          this.isModalOpen = false;
          this.exibirSucesso('Sala cirúrgica atualizada com sucesso!');

          const index = this.salas.findIndex((s) => s.id === salaAtualizada.id);
          if (index !== -1) {
            this.salas[index] = salaAtualizada;
          } else {
            this.carregarSalas();
          }
          this.cdr.detectChanges();
        },
        error: (err: HttpErrorResponse) => {
          this.isSubmitting = false;
          this.modalError = this.extrairMensagemErro(err);
          this.cdr.detectChanges();
        },
      });
    } else {
      const payload: SalaCirurgicaCreate = {
        nome: nomeTrimmed,
        codigo: formValues.codigo ? formValues.codigo.trim() : null,
        descricao: formValues.descricao ? formValues.descricao.trim() : null,
        tipo_sala: formValues.tipo_sala ? formValues.tipo_sala.trim() : null,
        bloco_cirurgico: formValues.bloco_cirurgico ? formValues.bloco_cirurgico.trim() : null,
        andar: formValues.andar ? formValues.andar.trim() : null,
        capacidade_anestesia: formValues.capacidade_anestesia ? formValues.capacidade_anestesia.trim() : null,
        ativa: formValues.ativa ?? true,
        especialidade_ids: Array.from(this.especialidadeIdsSelecionadas),
      };

      this.salasService.criarSala(payload).subscribe({
        next: (novaSala) => {
          this.isSubmitting = false;
          this.isModalOpen = false;
          this.exibirSucesso('Sala cirúrgica cadastrada com sucesso!');
          this.salas.unshift(novaSala);
          this.cdr.detectChanges();
        },
        error: (err: HttpErrorResponse) => {
          this.isSubmitting = false;
          this.modalError = this.extrairMensagemErro(err);
          this.cdr.detectChanges();
        },
      });
    }
  }

  abrirConfirmacaoDesativacao(sala: SalaCirurgica): void {
    this.salaToDelete = sala;
    this.isDeleteModalOpen = true;
  }

  fecharConfirmacaoDesativacao(): void {
    if (!this.isDeleting) {
      this.isDeleteModalOpen = false;
      this.salaToDelete = null;
    }
  }

  confirmarDesativacao(): void {
    if (!this.salaToDelete) return;

    this.isDeleting = true;
    const salaId = this.salaToDelete.id;

    this.salasService.desativarSala(salaId).subscribe({
      next: () => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.exibirSucesso('Sala cirúrgica desativada com sucesso.');

        const index = this.salas.findIndex((s) => s.id === salaId);
        if (index !== -1) {
          this.salas[index] = { ...this.salas[index], ativa: false };
        }
        this.salaToDelete = null;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.errorMessage = this.extrairMensagemErro(err);
        this.salaToDelete = null;
        this.cdr.detectChanges();
      },
    });
  }

  reativar(sala: SalaCirurgica): void {
    this.salasService.reativarSala(sala.id).subscribe({
      next: (salaReativada) => {
        this.exibirSucesso('Sala cirúrgica reativada com sucesso.');
        const index = this.salas.findIndex((s) => s.id === sala.id);
        if (index !== -1) {
          this.salas[index] = salaReativada;
        } else {
          this.carregarSalas();
        }
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = this.extrairMensagemErro(err);
        this.cdr.detectChanges();
      },
    });
  }

  private exibirSucesso(msg: string): void {
    this.successMessage = msg;
    setTimeout(() => {
      if (this.successMessage === msg) {
        this.successMessage = null;
        this.cdr.detectChanges();
      }
    }, 4000);
  }

  private extrairMensagemErro(err: HttpErrorResponse): string {
    if (err.status === 409) {
      return 'Já existe uma sala cirúrgica cadastrada com o código informado.';
    }
    if (err.status === 404) {
      return 'Sala cirúrgica não encontrada.';
    }
    if (err.status === 400) {
      return err.error?.detail || 'Erro na requisição. Verifique os dados digitados.';
    }
    if (err.status === 422) {
      return 'Dados inválidos ou incompletos. Verifique os campos do formulário.';
    }
    if (err.status === 500) {
      return 'Erro interno do servidor. Tente novamente mais tarde.';
    }
    return err.error?.detail || 'Falha de comunicação com o servidor.';
  }
}
