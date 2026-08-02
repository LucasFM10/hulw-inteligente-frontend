import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { MateriaisService } from '../materiais.service';
import { Material, MaterialCreate, MaterialUpdate } from '../material';

import { AdminSidebarComponent } from '../../components/admin-sidebar/admin-sidebar.component';

@Component({
  selector: 'app-materiais-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, AdminSidebarComponent],
  templateUrl: './materiais-list.html',
  styleUrl: './materiais-list.css',
})
export class MateriaisList implements OnInit {
  private readonly materiaisService = inject(MateriaisService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  materiais: Material[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  exibirInativas = false;
  filtroDisponibilidade: 'TODOS' | 'DISPONIVEIS' | 'INDISPONIVEIS' = 'TODOS';
  termoBusca = '';

  // Modal de formulário (Criar / Editar)
  isModalOpen = false;
  isEditing = false;
  editingMaterialId: string | null = null;
  isSubmitting = false;
  modalError: string | null = null;

  materialForm: FormGroup = this.fb.group({
    nome: ['', [Validators.required]],
    codigo: [''],
    descricao: [''],
    categoria: [''],
    unidade_medida: [''],
    ativo: [true],
    disponivel: [true],
    motivo_indisponibilidade: [''],
  });

  // Modal de confirmação de desativação
  isDeleteModalOpen = false;
  materialToDelete: Material | null = null;
  isDeleting = false;

  ngOnInit(): void {
    this.carregarMateriais();
  }

  get materiaisExibidos(): Material[] {
    return this.materiais.filter((m) => {
      // Filtro de inativos
      if (!this.exibirInativas && !m.ativo) {
        return false;
      }

      // Filtro de disponibilidade
      if (this.filtroDisponibilidade === 'DISPONIVEIS' && !m.disponivel) {
        return false;
      }
      if (this.filtroDisponibilidade === 'INDISPONIVEIS' && m.disponivel) {
        return false;
      }

      // Pesquisa por nome, código ou categoria
      if (this.termoBusca && this.termoBusca.trim() !== '') {
        const termo = this.termoBusca.trim().toLowerCase();
        const nomeMatch = m.nome ? m.nome.toLowerCase().includes(termo) : false;
        const codigoMatch = m.codigo ? m.codigo.toLowerCase().includes(termo) : false;
        const categoriaMatch = m.categoria ? m.categoria.toLowerCase().includes(termo) : false;
        if (!nomeMatch && !codigoMatch && !categoriaMatch) {
          return false;
        }
      }

      return true;
    });
  }

  carregarMateriais(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.materiaisService.listarMateriais().subscribe({
      next: (dados) => {
        this.materiais = dados;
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
    this.editingMaterialId = null;
    this.modalError = null;
    this.materialForm.reset({
      nome: '',
      codigo: '',
      descricao: '',
      categoria: '',
      unidade_medida: '',
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: '',
    });
    this.isModalOpen = true;
  }

  abrirModalEditar(material: Material): void {
    this.isEditing = true;
    this.editingMaterialId = material.id;
    this.modalError = null;
    this.materialForm.patchValue({
      nome: material.nome,
      codigo: material.codigo || '',
      descricao: material.descricao || '',
      categoria: material.categoria || '',
      unidade_medida: material.unidade_medida || '',
      ativo: material.ativo,
      disponivel: material.disponivel,
      motivo_indisponibilidade: material.motivo_indisponibilidade || '',
    });
    this.isModalOpen = true;
  }

  fecharModal(): void {
    if (!this.isSubmitting) {
      this.isModalOpen = false;
      this.modalError = null;
    }
  }

  salvarMaterial(): void {
    this.modalError = null;

    if (this.materialForm.invalid) {
      this.modalError = 'O campo "Nome do Material" é de preenchimento obrigatório.';
      return;
    }

    const formValues = this.materialForm.value;
    const nomeTrimmed = formValues.nome ? formValues.nome.trim() : '';

    if (!nomeTrimmed) {
      this.modalError = 'O campo "Nome do Material" não pode ser vazio.';
      return;
    }

    this.isSubmitting = true;

    if (this.isEditing && this.editingMaterialId) {
      const payload: MaterialUpdate = {
        nome: nomeTrimmed,
        codigo: formValues.codigo ? formValues.codigo.trim() : null,
        descricao: formValues.descricao ? formValues.descricao.trim() : null,
        categoria: formValues.categoria ? formValues.categoria.trim() : null,
        unidade_medida: formValues.unidade_medida ? formValues.unidade_medida.trim() : null,
        ativo: formValues.ativo,
        disponivel: formValues.disponivel,
        motivo_indisponibilidade: formValues.motivo_indisponibilidade ? formValues.motivo_indisponibilidade.trim() : null,
      };

      this.materiaisService.atualizarMaterial(this.editingMaterialId, payload).subscribe({
        next: (materialAtualizado) => {
          this.isSubmitting = false;
          this.isModalOpen = false;
          this.exibirSucesso('Material cirúrgico atualizado com sucesso!');

          const index = this.materiais.findIndex((m) => m.id === materialAtualizado.id);
          if (index !== -1) {
            this.materiais[index] = materialAtualizado;
          } else {
            this.carregarMateriais();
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
      const payload: MaterialCreate = {
        nome: nomeTrimmed,
        codigo: formValues.codigo ? formValues.codigo.trim() : null,
        descricao: formValues.descricao ? formValues.descricao.trim() : null,
        categoria: formValues.categoria ? formValues.categoria.trim() : null,
        unidade_medida: formValues.unidade_medida ? formValues.unidade_medida.trim() : null,
        ativo: formValues.ativo ?? true,
        disponivel: formValues.disponivel ?? true,
        motivo_indisponibilidade: formValues.motivo_indisponibilidade ? formValues.motivo_indisponibilidade.trim() : null,
      };

      this.materiaisService.criarMaterial(payload).subscribe({
        next: (novoMaterial) => {
          this.isSubmitting = false;
          this.isModalOpen = false;
          this.exibirSucesso('Material cirúrgico cadastrado com sucesso!');
          this.materiais.unshift(novoMaterial);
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

  abrirConfirmacaoDesativacao(material: Material): void {
    this.materialToDelete = material;
    this.isDeleteModalOpen = true;
  }

  fecharConfirmacaoDesativacao(): void {
    if (!this.isDeleting) {
      this.isDeleteModalOpen = false;
      this.materialToDelete = null;
    }
  }

  confirmarDesativacao(): void {
    if (!this.materialToDelete) return;

    this.isDeleting = true;
    const materialId = this.materialToDelete.id;

    this.materiaisService.desativarMaterial(materialId).subscribe({
      next: () => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.exibirSucesso('Material cirúrgico desativado com sucesso.');

        const index = this.materiais.findIndex((m) => m.id === materialId);
        if (index !== -1) {
          this.materiais[index] = { ...this.materiais[index], ativo: false };
        }
        this.materialToDelete = null;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.isDeleting = false;
        this.isDeleteModalOpen = false;
        this.errorMessage = this.extrairMensagemErro(err);
        this.materialToDelete = null;
        this.cdr.detectChanges();
      },
    });
  }

  reativar(material: Material): void {
    this.materiaisService.reativarMaterial(material.id).subscribe({
      next: (materialReativado) => {
        this.exibirSucesso('Material cirúrgico reativado com sucesso.');
        const index = this.materiais.findIndex((m) => m.id === material.id);
        if (index !== -1) {
          this.materiais[index] = materialReativado;
        } else {
          this.carregarMateriais();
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
      return 'Já existe um material cadastrado com o código informado.';
    }
    if (err.status === 404) {
      return 'Material não encontrado.';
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
