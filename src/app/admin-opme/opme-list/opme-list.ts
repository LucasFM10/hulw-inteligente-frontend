import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { OPMEService } from '../opme.service';
import { OPME, OPMECreate, OPMEUpdate } from '../opme';

import { AdminSidebarComponent } from '../../components/admin-sidebar/admin-sidebar.component';

@Component({
  selector: 'app-opme-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, AdminSidebarComponent],
  templateUrl: './opme-list.html',
  styleUrl: './opme-list.css',
})
export class OPMEList implements OnInit {
  private readonly opmeService = inject(OPMEService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  itens: OPME[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  exibirInativas = false;
  filtroDisponibilidade: 'TODOS' | 'DISPONIVEIS' | 'INDISPONIVEIS' = 'TODOS';
  termoBusca = '';

  // Modal de formulário (Criar / Editar)
  isModalOpen = false;
  isEditing = false;
  editingOPMEId: string | null = null;
  isSubmitting = false;
  modalError: string | null = null;

  opmeForm: FormGroup = this.fb.group({
    nome: ['', [Validators.required]],
    codigo: [''],
    descricao: [''],
    categoria: [''],
    fabricante: [''],
    modelo: [''],
    registro_anvisa: [''],
    ativo: [true],
    disponivel: [true],
    motivo_indisponibilidade: [''],
  });

  // Modal de confirmação de desativação
  isDeleteModalOpen = false;
  itemToDelete: OPME | null = null;
  isDeleting = false;

  ngOnInit(): void {
    this.carregarItens();
  }

  get itensExibidos(): OPME[] {
    return this.itens.filter((item) => {
      // Filtro de inativos
      if (!this.exibirInativas && !item.ativo) {
        return false;
      }

      // Filtro de disponibilidade
      if (this.filtroDisponibilidade === 'DISPONIVEIS' && !item.disponivel) {
        return false;
      }
      if (this.filtroDisponibilidade === 'INDISPONIVEIS' && item.disponivel) {
        return false;
      }

      // Pesquisa por nome, código, categoria, fabricante, modelo ou registro_anvisa
      if (this.termoBusca && this.termoBusca.trim() !== '') {
        const termo = this.termoBusca.trim().toLowerCase();
        const nomeMatch = item.nome ? item.nome.toLowerCase().includes(termo) : false;
        const codigoMatch = item.codigo ? item.codigo.toLowerCase().includes(termo) : false;
        const categoriaMatch = item.categoria ? item.categoria.toLowerCase().includes(termo) : false;
        const fabricanteMatch = item.fabricante ? item.fabricante.toLowerCase().includes(termo) : false;
        const modeloMatch = item.modelo ? item.modelo.toLowerCase().includes(termo) : false;
        const anvisaMatch = item.registro_anvisa ? item.registro_anvisa.toLowerCase().includes(termo) : false;

        if (!nomeMatch && !codigoMatch && !categoriaMatch && !fabricanteMatch && !modeloMatch && !anvisaMatch) {
          return false;
        }
      }

      return true;
    });
  }

  carregarItens(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.opmeService.listarItens().subscribe({
      next: (dados) => {
        this.itens = dados;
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
    this.editingOPMEId = null;
    this.modalError = null;
    this.opmeForm.reset({
      nome: '',
      codigo: '',
      descricao: '',
      categoria: '',
      fabricante: '',
      modelo: '',
      registro_anvisa: '',
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: '',
    });
    this.isModalOpen = true;
  }

  abrirModalEditar(item: OPME): void {
    this.isEditing = true;
    this.editingOPMEId = item.id;
    this.modalError = null;
    this.opmeForm.patchValue({
      nome: item.nome,
      codigo: item.codigo || '',
      descricao: item.descricao || '',
      categoria: item.categoria || '',
      fabricante: item.fabricante || '',
      modelo: item.modelo || '',
      registro_anvisa: item.registro_anvisa || '',
      ativo: item.ativo,
      disponivel: item.disponivel,
      motivo_indisponibilidade: item.motivo_indisponibilidade || '',
    });
    this.isModalOpen = true;
  }

  fecharModal(): void {
    if (!this.isSubmitting) {
      this.isModalOpen = false;
      this.modalError = null;
    }
  }

  salvarOPME(): void {
    this.modalError = null;

    if (this.opmeForm.invalid) {
      this.modalError = 'O campo "Nome do Insumo (OPME)" é de preenchimento obrigatório.';
      return;
    }

    const formValues = this.opmeForm.value;
    const nomeTrimmed = formValues.nome ? formValues.nome.trim() : '';

    if (!nomeTrimmed) {
      this.modalError = 'O campo "Nome do Insumo (OPME)" não pode ser vazio.';
      return;
    }

    this.isSubmitting = true;

    if (this.isEditing && this.editingOPMEId) {
      const payload: OPMEUpdate = {
        nome: nomeTrimmed,
        codigo: formValues.codigo ? formValues.codigo.trim() : null,
        descricao: formValues.descricao ? formValues.descricao.trim() : null,
        categoria: formValues.categoria ? formValues.categoria.trim() : null,
        fabricante: formValues.fabricante ? formValues.fabricante.trim() : null,
        modelo: formValues.modelo ? formValues.modelo.trim() : null,
        registro_anvisa: formValues.registro_anvisa ? formValues.registro_anvisa.trim() : null,
        ativo: formValues.ativo,
        disponivel: formValues.disponivel,
        motivo_indisponibilidade: formValues.motivo_indisponibilidade ? formValues.motivo_indisponibilidade.trim() : null,
      };

      this.opmeService.atualizarItem(this.editingOPMEId, payload).subscribe({
        next: (itemAtualizado) => {
          this.isSubmitting = false;
          this.isModalOpen = false;
          this.exibirSucesso('Item de OPME atualizado com sucesso!');

          const index = this.itens.findIndex((i) => i.id === itemAtualizado.id);
          if (index !== -1) {
            this.itens[index] = itemAtualizado;
          } else {
            this.carregarItens();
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
      const payload: OPMECreate = {
        nome: nomeTrimmed,
        codigo: formValues.codigo ? formValues.codigo.trim() : null,
        descricao: formValues.descricao ? formValues.descricao.trim() : null,
        categoria: formValues.categoria ? formValues.categoria.trim() : null,
        fabricante: formValues.fabricante ? formValues.fabricante.trim() : null,
        modelo: formValues.modelo ? formValues.modelo.trim() : null,
        registro_anvisa: formValues.registro_anvisa ? formValues.registro_anvisa.trim() : null,
        ativo: formValues.ativo ?? true,
        disponivel: formValues.disponivel ?? true,
        motivo_indisponibilidade: formValues.motivo_indisponibilidade ? formValues.motivo_indisponibilidade.trim() : null,
      };

      this.opmeService.criarItem(payload).subscribe({
        next: (novoItem) => {
          this.isSubmitting = false;
          this.isModalOpen = false;
          this.exibirSucesso('Item de OPME cadastrado com sucesso!');
          this.itens.unshift(novoItem);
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

  abrirConfirmacaoDesativacao(item: OPME): void {
    this.itemToDelete = item;
    this.isDeleteModalOpen = true;
  }

  fecharConfirmacaoDesativacao(): void {
    if (!this.isDeleting) {
      this.isDeleteModalOpen = false;
      this.itemToDelete = null;
    }
  }

  confirmarDesativacao(): void {
    if (!this.itemToDelete) return;

    this.isDeleting = true;
    const itemId = this.itemToDelete.id;

    this.opmeService.desativarItem(itemId).subscribe({
      next: () => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.exibirSucesso('Item de OPME desativado com sucesso.');

        const index = this.itens.findIndex((i) => i.id === itemId);
        if (index !== -1) {
          this.itens[index] = { ...this.itens[index], ativo: false };
        }
        this.itemToDelete = null;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.errorMessage = this.extrairMensagemErro(err);
        this.itemToDelete = null;
        this.cdr.detectChanges();
      },
    });
  }

  reativar(item: OPME): void {
    this.opmeService.reativarItem(item.id).subscribe({
      next: (itemReativado) => {
        this.exibirSucesso('Item de OPME reativado com sucesso.');
        const index = this.itens.findIndex((i) => i.id === item.id);
        if (index !== -1) {
          this.itens[index] = itemReativado;
        } else {
          this.carregarItens();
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
      return 'Já existe um item de OPME cadastrado com o código informado.';
    }
    if (err.status === 404) {
      return 'Item de OPME não encontrado.';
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
