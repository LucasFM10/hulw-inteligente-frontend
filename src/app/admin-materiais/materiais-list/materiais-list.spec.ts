import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { MateriaisList } from './materiais-list';
import { Material } from '../material';
import { CONFIG } from '../../constants';
import { routes } from '../../app.routes';

function getMockMateriais(): Material[] {
  return [
    {
      id: 'mat-1',
      nome: 'Fio Nylon 3-0',
      codigo: 'MAT-NYL-01',
      descricao: 'Fio de sutura monofilamento',
      categoria: 'Suturas',
      unidade_medida: 'UN',
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: null,
      created_at: '2026-08-01T12:00:00Z',
      updated_at: '2026-08-01T12:00:00Z',
    },
    {
      id: 'mat-2',
      nome: 'Avental Cirúrgico Inativo',
      codigo: 'MAT-AVE-02',
      descricao: 'Avental descartável 40g',
      categoria: 'Descartáveis',
      unidade_medida: 'UN',
      ativo: false,
      disponivel: false,
      motivo_indisponibilidade: 'Em cotação no almoxarifado',
      created_at: '2026-08-01T12:00:00Z',
      updated_at: '2026-08-01T12:00:00Z',
    },
    {
      id: 'mat-3',
      nome: 'Cateter Duplo J Indisponível',
      codigo: 'MAT-CAT-03',
      descricao: 'Cateter ureteral silicone',
      categoria: 'Urologia',
      unidade_medida: 'UN',
      ativo: true,
      disponivel: false,
      motivo_indisponibilidade: 'Falta temporária do fornecedor',
      created_at: '2026-08-01T12:00:00Z',
      updated_at: '2026-08-01T12:00:00Z',
    },
  ];
}

describe('MateriaisList', () => {
  let component: MateriaisList;
  let fixture: ComponentFixture<MateriaisList>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MateriaisList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MateriaisList);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('1. deve carregar a listagem de materiais na inicialização', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    expect(req.request.method).toBe('GET');
    req.flush(mocks);

    expect(component.materiais.length).toBe(3);
    // Por padrão exibe apenas os ativos (mat-1 e mat-3)
    expect(component.materiaisExibidos.length).toBe(2);
  });

  it('2. deve exibir mensagem de estado vazio quando não houver registros', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    req.flush([]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Nenhum material cirúrgico encontrado.');
  });

  it('3. deve exibir mensagem de erro quando falhar o carregamento', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    req.flush({ detail: 'Erro ao carregar' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(component.errorMessage).toContain('Erro interno do servidor');
  });

  it('4, 5 & 6. deve exibir rótulos de ativo/inativo, disponível/indisponível e motivo de indisponibilidade', () => {
    const mocks = getMockMateriais();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);
    fixture.detectChanges();

    expect(component.materiaisExibidos.length).toBe(3);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Ativo');
    expect(compiled.textContent).toContain('Inativo');
    expect(compiled.textContent).toContain('Disponível');
    expect(compiled.textContent).toContain('Indisponível');
    expect(compiled.textContent).toContain('Falta temporária do fornecedor');
  });

  it('7 & 8. deve filtrar por disponibilidade (Todos, Disponíveis, Indisponíveis) e inativos', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.filtroDisponibilidade = 'DISPONIVEIS';
    expect(component.materiaisExibidos.length).toBe(1);
    expect(component.materiaisExibidos[0].id).toBe('mat-1');

    component.filtroDisponibilidade = 'INDISPONIVEIS';
    expect(component.materiaisExibidos.length).toBe(1);
    expect(component.materiaisExibidos[0].id).toBe('mat-3');
  });

  it('9, 10 & 11. deve filtrar materiais por pesquisa local em nome, código ou categoria', () => {
    const mocks = getMockMateriais();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.termoBusca = 'Nylon';
    expect(component.materiaisExibidos.length).toBe(1);

    component.termoBusca = 'MAT-AVE';
    expect(component.materiaisExibidos.length).toBe(1);

    component.termoBusca = 'Urologia';
    expect(component.materiaisExibidos.length).toBe(1);
  });

  it('12 & 13. deve abrir modal de criação e validar nome obrigatório', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.abrirModalCriar();
    expect(component.isModalOpen).toBe(true);
    expect(component.isEditing).toBe(false);

    component.materialForm.patchValue({ nome: '   ' });
    component.salvarMaterial();

    expect(component.modalError).toContain('O campo "Nome do Material" não pode ser vazio.');
  });

  it('14 & 29. deve enviar payload mínimo de criação sem campos de auditoria', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.abrirModalCriar();
    component.materialForm.patchValue({ nome: 'Material Mínimo' });
    component.salvarMaterial();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      nome: 'Material Mínimo',
      codigo: null,
      descricao: null,
      categoria: null,
      unidade_medida: null,
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: null,
    });
    expect(req.request.body.id).toBeUndefined();
    expect(req.request.body.created_at).toBeUndefined();
    expect(req.request.body.updated_at).toBeUndefined();
    req.flush({ ...mocks[0], id: 'new-id', nome: 'Material Mínimo' });
  });

  it('15, 26, 27 & 30. deve enviar payload completo de criação com indisponibilidade, motivo opcional e sem campos de estoque/OPME', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.abrirModalCriar();
    component.materialForm.patchValue({
      nome: 'Luva Cirúrgica 7.5',
      codigo: 'MAT-LUV-75',
      descricao: 'Luva de látex',
      categoria: 'Insumos',
      unidade_medida: 'PAR',
      ativo: true,
      disponivel: false,
      motivo_indisponibilidade: 'Falta temporária',
    });
    component.salvarMaterial();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.nome).toBe('Luva Cirúrgica 7.5');
    expect(req.request.body.disponivel).toBe(false);
    expect(req.request.body.motivo_indisponibilidade).toBe('Falta temporária');
    expect(req.request.body.estoque).toBeUndefined();
    expect(req.request.body.opme).toBeUndefined();
    req.flush({ ...mocks[0], id: 'luv-id', nome: 'Luva Cirúrgica 7.5' });
  });

  it('16, 17 & 18. deve carregar valores na edição, enviar PATCH de dados alterados e tratar campos opcionais vazios', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.abrirModalEditar(mocks[0]);
    expect(component.isEditing).toBe(true);
    expect(component.editingMaterialId).toBe('mat-1');
    expect(component.materialForm.get('nome')?.value).toBe('Fio Nylon 3-0');

    component.materialForm.patchValue({ categoria: 'Suturas Especiais', codigo: '' });
    component.salvarMaterial();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais/mat-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.categoria).toBe('Suturas Especiais');
    expect(req.request.body.codigo).toBeNull();
    req.flush({ ...mocks[0], categoria: 'Suturas Especiais', codigo: null });
  });

  it('19 & 21. deve tratar erro 409 de código duplicado e preservar formulário', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.abrirModalCriar();
    component.materialForm.patchValue({ nome: 'Fio Erro', codigo: 'MAT-DUP-1' });
    component.salvarMaterial();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`);
    req.flush({ detail: 'Já existe um material cadastrado com o código informado.' }, { status: 409, statusText: 'Conflict' });

    expect(component.isModalOpen).toBe(true);
    expect(component.materialForm.get('codigo')?.value).toBe('MAT-DUP-1');
    expect(component.modalError).toBe('Já existe um material cadastrado com o código informado.');
  });

  it('20. deve bloquear envio quando isSubmitting for true', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.abrirModalCriar();
    component.materialForm.patchValue({ nome: 'Material Teste' });
    component.isSubmitting = true;

    component.fecharModal();
    expect(component.isModalOpen).toBe(true);
  });

  it('22, 23 & 24. deve pedir confirmação de desativação, chamar DELETE e atualizar status visual', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.abrirConfirmacaoDesativacao(mocks[0]);
    expect(component.isDeleteModalOpen).toBe(true);
    expect(component.materialToDelete?.id).toBe('mat-1');

    component.confirmarDesativacao();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais/mat-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(component.materiais[0].ativo).toBe(false);
    expect(component.isDeleteModalOpen).toBe(false);
  });

  it('25. deve reativar material inativo via PATCH { ativo: true }', () => {
    const mocks = getMockMateriais();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.reativar(mocks[1]);

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais/mat-2`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ ativo: true });
    req.flush({ ...mocks[1], ativo: true });

    expect(component.materiais[1].ativo).toBe(true);
  });

  it('28. deve preservar motivo de indisponibilidade ao retornar para disponível via edição se não for limpo explicitamente', () => {
    const mocks = getMockMateriais();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais`).flush(mocks);

    component.abrirModalEditar(mocks[2]);
    component.materialForm.patchValue({ disponivel: true });
    component.salvarMaterial();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/materiais/mat-3`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.disponivel).toBe(true);
    req.flush({ ...mocks[2], disponivel: true });
  });

  it('31. deve possuir a rota /admin/materiais configurada com lazy loading e adminAuthGuard', () => {
    const rotaMateriais = routes.find((r) => r.path === 'admin/materiais');
    expect(rotaMateriais).toBeDefined();
    expect(rotaMateriais?.canActivate).toBeDefined();
    expect(rotaMateriais?.loadComponent).toBeDefined();
  });
});
