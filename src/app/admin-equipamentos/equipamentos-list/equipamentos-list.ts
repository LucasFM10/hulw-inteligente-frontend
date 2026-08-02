import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { EquipamentosService } from '../equipamentos.service';
import { Equipamento, EquipamentoCreate, EquipamentoUpdate } from '../equipamento';

import { AdminSidebarComponent } from '../../components/admin-sidebar/admin-sidebar.component';

@Component({
  selector: 'app-equipamentos-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, AdminSidebarComponent],
  templateUrl: './equipamentos-list.html',
  styleUrl: './equipamentos-list.css',
})
export class EquipamentosList implements OnInit {
  private readonly equipamentosService = inject(EquipamentosService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  equipamentos: Equipamento[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  exibirInativas = false;
  filtroDisponibilidade: 'TODOS' | 'DISPONIVEIS' | 'INDISPONIVEIS' = 'TODOS';
  termoBusca = '';

  // Modal de formulário (Criar / Editar)
  isModalOpen = false;
  isEditing = false;
  editingEquipamentoId: string | null = null;
  isSubmitting = false;
  modalError: string | null = null;

  equipamentoForm: FormGroup = this.fb.group({
    nome: ['', [Validators.required]],
    codigo: [''],
    descricao: [''],
    categoria: [''],
    marca: [''],
    modelo: [''],
    numero_patrimonio: [''],
    ativo: [true],
    disponivel: [true],
    motivo_indisponibilidade: [''],
  });

  // Modal de confirmação de desativação
  isDeleteModalOpen = false;
  equipamentoToDelete: Equipamento | null = null;
  isDeleting = false;

  ngOnInit(): void {
    this.carregarEquipamentos();
  }

  get equipamentosExibidos(): Equipamento[] {
    return this.equipamentos.filter((e) => {
      // Filtro de inativos
      if (!this.exibirInativas && !e.ativo) {
        return false;
      }

      // Filtro de disponibilidade
      if (this.filtroDisponibilidade === 'DISPONIVEIS' && !e.disponivel) {
        return false;
      }
      if (this.filtroDisponibilidade === 'INDISPONIVEIS' && e.disponivel) {
        return false;
      }

      // Pesquisa por nome, código ou número de patrimônio
      if (this.termoBusca && this.termoBusca.trim() !== '') {
        const termo = this.termoBusca.trim().toLowerCase();
        const nomeMatch = e.nome ? e.nome.toLowerCase().includes(termo) : false;
        const codigoMatch = e.codigo ? e.codigo.toLowerCase().includes(termo) : false;
        const patMatch = e.numero_patrimonio ? e.numero_patrimonio.toLowerCase().includes(termo) : false;
        if (!nomeMatch && !codigoMatch && !patMatch) {
          return false;
        }
      }

      return true;
    });
  }

  carregarEquipamentos(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.equipamentosService.listarEquipamentos().subscribe({
      next: (dados) => {
        this.equipamentos = dados;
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
    this.editingEquipamentoId = null;
    this.modalError = null;
    this.equipamentoForm.reset({
      nome: '',
      codigo: '',
      descricao: '',
      categoria: '',
      marca: '',
      modelo: '',
      numero_patrimonio: '',
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: '',
    });
    this.isModalOpen = true;
  }

  abrirModalEditar(equipamento: Equipamento): void {
    this.isEditing = true;
    this.editingEquipamentoId = equipamento.id;
    this.modalError = null;
    this.equipamentoForm.patchValue({
      nome: equipamento.nome,
      codigo: equipamento.codigo || '',
      descricao: equipamento.descricao || '',
      categoria: equipamento.categoria || '',
      marca: equipamento.marca || '',
      modelo: equipamento.modelo || '',
      numero_patrimonio: equipamento.numero_patrimonio || '',
      ativo: equipamento.ativo,
      disponivel: equipamento.disponivel,
      motivo_indisponibilidade: equipamento.motivo_indisponibilidade || '',
    });
    this.isModalOpen = true;
  }

  fecharModal(): void {
    if (!this.isSubmitting) {
      this.isModalOpen = false;
      this.modalError = null;
    }
  }

  salvarEquipamento(): void {
    this.modalError = null;

    if (this.equipamentoForm.invalid) {
      this.modalError = 'O campo "Nome do Equipamento" é de preenchimento obrigatório.';
      return;
    }

    const formValues = this.equipamentoForm.value;
    const nomeTrimmed = formValues.nome ? formValues.nome.trim() : '';

    if (!nomeTrimmed) {
      this.modalError = 'O campo "Nome do Equipamento" não pode ser vazio.';
      return;
    }

    this.isSubmitting = true;

    if (this.isEditing && this.editingEquipamentoId) {
      const payload: EquipamentoUpdate = {
        nome: nomeTrimmed,
        codigo: formValues.codigo ? formValues.codigo.trim() : null,
        descricao: formValues.descricao ? formValues.descricao.trim() : null,
        categoria: formValues.categoria ? formValues.categoria.trim() : null,
        marca: formValues.marca ? formValues.marca.trim() : null,
        modelo: formValues.modelo ? formValues.modelo.trim() : null,
        numero_patrimonio: formValues.numero_patrimonio ? formValues.numero_patrimonio.trim() : null,
        ativo: formValues.ativo,
        disponivel: formValues.disponivel,
        motivo_indisponibilidade: formValues.motivo_indisponibilidade ? formValues.motivo_indisponibilidade.trim() : null,
      };

      this.equipamentosService.atualizarEquipamento(this.editingEquipamentoId, payload).subscribe({
        next: (equipamentoAtualizado) => {
          this.isSubmitting = false;
          this.isModalOpen = false;
          this.exibirSucesso('Equipamento cirúrgico atualizado com sucesso!');

          const index = this.equipamentos.findIndex((e) => e.id === equipamentoAtualizado.id);
          if (index !== -1) {
            this.equipamentos[index] = equipamentoAtualizado;
          } else {
            this.carregarEquipamentos();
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
      const payload: EquipamentoCreate = {
        nome: nomeTrimmed,
        codigo: formValues.codigo ? formValues.codigo.trim() : null,
        descricao: formValues.descricao ? formValues.descricao.trim() : null,
        categoria: formValues.categoria ? formValues.categoria.trim() : null,
        marca: formValues.marca ? formValues.marca.trim() : null,
        modelo: formValues.modelo ? formValues.modelo.trim() : null,
        numero_patrimonio: formValues.numero_patrimonio ? formValues.numero_patrimonio.trim() : null,
        ativo: formValues.ativo ?? true,
        disponivel: formValues.disponivel ?? true,
        motivo_indisponibilidade: formValues.motivo_indisponibilidade ? formValues.motivo_indisponibilidade.trim() : null,
      };

      this.equipamentosService.criarEquipamento(payload).subscribe({
        next: (novoEquipamento) => {
          this.isSubmitting = false;
          this.isModalOpen = false;
          this.exibirSucesso('Equipamento cirúrgico cadastrado com sucesso!');
          this.equipamentos.unshift(novoEquipamento);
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

  abrirConfirmacaoDesativacao(equipamento: Equipamento): void {
    this.equipamentoToDelete = equipamento;
    this.isDeleteModalOpen = true;
  }

  fecharConfirmacaoDesativacao(): void {
    if (!this.isDeleting) {
      this.isDeleteModalOpen = false;
      this.equipamentoToDelete = null;
    }
  }

  confirmarDesativacao(): void {
    if (!this.equipamentoToDelete) return;

    this.isDeleting = true;
    const equipamentoId = this.equipamentoToDelete.id;

    this.equipamentosService.desativarEquipamento(equipamentoId).subscribe({
      next: () => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.exibirSucesso('Equipamento cirúrgico desativado com sucesso.');

        const index = this.equipamentos.findIndex((e) => e.id === equipamentoId);
        if (index !== -1) {
          this.equipamentos[index] = { ...this.equipamentos[index], ativo: false };
        }
        this.equipamentoToDelete = null;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.errorMessage = this.extrairMensagemErro(err);
        this.equipamentoToDelete = null;
        this.cdr.detectChanges();
      },
    });
  }

  reativar(equipamento: Equipamento): void {
    this.equipamentosService.reativarEquipamento(equipamento.id).subscribe({
      next: (equipamentoReativado) => {
        this.exibirSucesso('Equipamento cirúrgico reativado com sucesso.');
        const index = this.equipamentos.findIndex((e) => e.id === equipamento.id);
        if (index !== -1) {
          this.equipamentos[index] = equipamentoReativado;
        } else {
          this.carregarEquipamentos();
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

  extrairMensagemErro(err: HttpErrorResponse): string {
    if (err.status === 409) {
      const detail = err.error?.detail || '';
      if (detail.includes('patrimônio')) {
        return 'Já existe um equipamento cadastrado com o número de patrimônio informado.';
      }
      if (detail.includes('código')) {
        return 'Já existe um equipamento cadastrado com o código informado.';
      }
      return detail || 'Já existe um equipamento cadastrado com o código ou número de patrimônio informado.';
    }
    if (err.status === 404) {
      return 'Equipamento não encontrado.';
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
