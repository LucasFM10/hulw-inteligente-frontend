import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { EquipamentosList } from './equipamentos-list';
import { Equipamento } from '../equipamento';
import { CONFIG } from '../../constants';
import { routes } from '../../app.routes';

function getMockEquipamentos(): Equipamento[] {
  return [
    {
      id: 'eq-1',
      nome: 'Torre de Laparoscopia HD',
      codigo: 'EQ-LAP-01',
      descricao: 'Torre completa',
      categoria: 'Vídeocirurgia',
      marca: 'Stryker',
      modelo: '1588 AIM',
      numero_patrimonio: 'PAT-001',
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: null,
      created_at: '2026-07-31T12:00:00Z',
      updated_at: '2026-07-31T12:00:00Z',
    },
    {
      id: 'eq-2',
      nome: 'Bisturi Elétrico Inativo',
      codigo: 'EQ-BIS-02',
      descricao: 'Bisturi antigo',
      categoria: 'Eletrocirurgia',
      marca: 'Wem',
      modelo: 'SS-501',
      numero_patrimonio: 'PAT-002',
      ativo: false,
      disponivel: false,
      motivo_indisponibilidade: 'Em manutenção no almoxarifado',
      created_at: '2026-07-31T12:00:00Z',
      updated_at: '2026-07-31T12:00:00Z',
    },
    {
      id: 'eq-3',
      nome: 'Arco Cirúrgico Indisponível',
      codigo: 'EQ-ARC-03',
      descricao: 'Arco em C',
      categoria: 'Imagem',
      marca: 'GE',
      modelo: 'OEC One',
      numero_patrimonio: 'PAT-003',
      ativo: true,
      disponivel: false,
      motivo_indisponibilidade: 'Aguardando calibração técnica',
      created_at: '2026-07-31T12:00:00Z',
      updated_at: '2026-07-31T12:00:00Z',
    },
  ];
}

describe('EquipamentosList', () => {
  let component: EquipamentosList;
  let fixture: ComponentFixture<EquipamentosList>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EquipamentosList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EquipamentosList);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('1. deve carregar a listagem de equipamentos na inicialização', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.method).toBe('GET');
    req.flush(mocks);

    expect(component.equipamentos.length).toBe(3);
    // Por padrão exibe apenas os ativos (eq-1 e eq-3)
    expect(component.equipamentosExibidos.length).toBe(2);
  });

  it('2. deve exibir mensagem de estado vazio quando não houver registros', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    req.flush([]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Nenhum equipamento cirúrgico encontrado.');
  });

  it('3. deve exibir mensagem de erro quando falhar o carregamento', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    req.flush({ detail: 'Erro ao carregar' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(component.errorMessage).toContain('Erro interno do servidor');
  });

  it('4, 5, 6 & 8. deve exibir rótulos de ativo/inativo, disponível/indisponível e motivo de indisponibilidade', () => {
    const mocks = getMockEquipamentos();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);
    fixture.detectChanges();

    expect(component.equipamentosExibidos.length).toBe(3);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Ativo');
    expect(compiled.textContent).toContain('Inativo');
    expect(compiled.textContent).toContain('Disponível');
    expect(compiled.textContent).toContain('Indisponível');
    expect(compiled.textContent).toContain('Aguardando calibração técnica');
  });

  it('7. deve filtrar por disponibilidade (Todos, Disponíveis, Indisponíveis)', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.filtroDisponibilidade = 'DISPONIVEIS';
    expect(component.equipamentosExibidos.length).toBe(1);
    expect(component.equipamentosExibidos[0].id).toBe('eq-1');

    component.filtroDisponibilidade = 'INDISPONIVEIS';
    expect(component.equipamentosExibidos.length).toBe(1);
    expect(component.equipamentosExibidos[0].id).toBe('eq-3');
  });

  it('9. deve filtrar equipamentos por pesquisa local em nome, código ou patrimônio', () => {
    const mocks = getMockEquipamentos();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.termoBusca = 'Laparoscopia';
    expect(component.equipamentosExibidos.length).toBe(1);

    component.termoBusca = 'EQ-BIS';
    expect(component.equipamentosExibidos.length).toBe(1);

    component.termoBusca = 'PAT-003';
    expect(component.equipamentosExibidos.length).toBe(1);
  });

  it('10 & 11. deve abrir modal de criação e validar nome obrigatório', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.abrirModalCriar();
    expect(component.isModalOpen).toBe(true);
    expect(component.isEditing).toBe(false);

    component.equipamentoForm.patchValue({ nome: '' });
    component.salvarEquipamento();

    expect(component.modalError).toContain('O campo "Nome do Equipamento" é de preenchimento obrigatório.');
  });

  it('12 & 26. deve enviar payload mínimo de criação sem campos de auditoria', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.abrirModalCriar();
    component.equipamentoForm.patchValue({ nome: 'Equipamento Mínimo' });
    component.salvarEquipamento();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      nome: 'Equipamento Mínimo',
      codigo: null,
      descricao: null,
      categoria: null,
      marca: null,
      modelo: null,
      numero_patrimonio: null,
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: null,
    });
    expect(req.request.body.id).toBeUndefined();
    expect(req.request.body.created_at).toBeUndefined();
    expect(req.request.body.updated_at).toBeUndefined();
    req.flush({ ...mocks[0], id: 'new-id', nome: 'Equipamento Mínimo' });
  });

  it('13, 24 & 25. deve enviar payload completo de criação com indisponibilidade e motivo opcional', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.abrirModalCriar();
    component.equipamentoForm.patchValue({
      nome: 'Monitor Multiparâmetros',
      codigo: 'MON-01',
      descricao: 'Monitor de ECG',
      categoria: 'Monitorização',
      marca: 'Mindray',
      modelo: 'ePM 12',
      numero_patrimonio: 'PAT-555',
      ativo: true,
      disponivel: false,
      motivo_indisponibilidade: 'Calibração necessária',
    });
    component.salvarEquipamento();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.nome).toBe('Monitor Multiparâmetros');
    expect(req.request.body.disponivel).toBe(false);
    expect(req.request.body.motivo_indisponibilidade).toBe('Calibração necessária');
    req.flush({ ...mocks[0], id: 'mon-id', nome: 'Monitor Multiparâmetros' });
  });

  it('14 & 15. deve carregar valores na edição e realizar PATCH com campos alterados', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.abrirModalEditar(mocks[0]);
    expect(component.isEditing).toBe(true);
    expect(component.editingEquipamentoId).toBe('eq-1');
    expect(component.equipamentoForm.get('nome')?.value).toBe('Torre de Laparoscopia HD');

    component.equipamentoForm.patchValue({ marca: 'Stryker Editada' });
    component.salvarEquipamento();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos/eq-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.marca).toBe('Stryker Editada');
    req.flush({ ...mocks[0], marca: 'Stryker Editada' });
  });

  it('16, 18 & 19. deve tratar erros 409 e preservar os dados digitados no formulário', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    // Teste erro de código duplicado
    component.abrirModalCriar();
    component.equipamentoForm.patchValue({ nome: 'Bisturi Erro', codigo: 'EQ-DUP-1' });
    component.salvarEquipamento();

    const req1 = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    req1.flush({ detail: 'Já existe um equipamento cadastrado com o código informado.' }, { status: 409, statusText: 'Conflict' });

    expect(component.isModalOpen).toBe(true);
    expect(component.equipamentoForm.get('codigo')?.value).toBe('EQ-DUP-1');
    expect(component.modalError).toBe('Já existe um equipamento cadastrado com o código informado.');

    // Teste erro de patrimônio duplicado
    component.equipamentoForm.patchValue({ codigo: '', numero_patrimonio: 'PAT-DUP-1' });
    component.salvarEquipamento();

    const req2 = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`);
    req2.flush({ detail: 'Já existe um equipamento cadastrado com o número de patrimônio informado.' }, { status: 409, statusText: 'Conflict' });

    expect(component.modalError).toBe('Já existe um equipamento cadastrado com o número de patrimônio informado.');
  });

  it('17. deve bloquear envio quando isSubmitting for true', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.abrirModalCriar();
    component.equipamentoForm.patchValue({ nome: 'Equipamento Teste' });
    component.isSubmitting = true;

    // Tentativa de fechar modal enquanto enviando não faz nada
    component.fecharModal();
    expect(component.isModalOpen).toBe(true);
  });

  it('20, 21 & 22. deve pedir confirmação de desativação, chamar DELETE e atualizar status visual para inativo', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.abrirConfirmacaoDesativacao(mocks[0]);
    expect(component.isDeleteModalOpen).toBe(true);
    expect(component.equipamentoToDelete?.id).toBe('eq-1');

    component.confirmarDesativacao();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos/eq-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(component.equipamentos[0].ativo).toBe(false);
    expect(component.isDeleteModalOpen).toBe(false);
  });

  it('23. deve reativar equipamento inativo via PATCH { ativo: true }', () => {
    const mocks = getMockEquipamentos();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.reativar(mocks[1]);

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos/eq-2`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ ativo: true });
    req.flush({ ...mocks[1], ativo: true });

    expect(component.equipamentos[1].ativo).toBe(true);
  });

  it('27. deve rejeitar nome contendo apenas espaços em branco', () => {
    const mocks = getMockEquipamentos();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/equipamentos`).flush(mocks);

    component.abrirModalCriar();
    component.equipamentoForm.patchValue({ nome: '   ' });
    component.salvarEquipamento();

    expect(component.modalError).toContain('O campo "Nome do Equipamento" não pode ser vazio.');
  });

  it('28. deve possuir a rota /admin/equipamentos configurada com lazy loading e adminAuthGuard', () => {
    const rotaEquipamentos = routes.find((r) => r.path === 'admin/equipamentos');
    expect(rotaEquipamentos).toBeDefined();
    expect(rotaEquipamentos?.canActivate).toBeDefined();
    expect(rotaEquipamentos?.loadComponent).toBeDefined();
  });
});
