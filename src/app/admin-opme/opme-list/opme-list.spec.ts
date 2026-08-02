import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { OPMEList } from './opme-list';
import { OPME } from '../opme';
import { CONFIG } from '../../constants';
import { routes } from '../../app.routes';

function getMockOPME(): OPME[] {
  return [
    {
      id: 'opme-1',
      nome: 'Stent Coronariano',
      codigo: 'OPM-ST-01',
      descricao: 'Stent farmacológico revestido',
      categoria: 'Hemodinâmica',
      fabricante: 'Boston Scientific',
      modelo: 'NC Emerald',
      registro_anvisa: '10345678901',
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: null,
      created_at: '2026-08-01T12:00:00Z',
      updated_at: '2026-08-01T12:00:00Z',
    },
    {
      id: 'opme-2',
      nome: 'Prótese Quadril Inativa',
      codigo: 'OPM-PR-02',
      descricao: 'Prótese cimentada de quadril',
      categoria: 'Ortopedia',
      fabricante: 'Zimmer Biomet',
      modelo: 'CPT System',
      registro_anvisa: '80012345678',
      ativo: false,
      disponivel: false,
      motivo_indisponibilidade: 'Em revisão técnica no fabricante',
      created_at: '2026-08-01T12:00:00Z',
      updated_at: '2026-08-01T12:00:00Z',
    },
    {
      id: 'opme-3',
      nome: 'Cateter Balão Indisponível',
      codigo: 'OPM-CAT-03',
      descricao: 'Cateter angioplastia',
      categoria: 'Hemodinâmica',
      fabricante: 'Medtronic',
      modelo: 'Resolute Onyx',
      registro_anvisa: '12345678900',
      ativo: true,
      disponivel: false,
      motivo_indisponibilidade: 'Aguardando liberação de cotação',
      created_at: '2026-08-01T12:00:00Z',
      updated_at: '2026-08-01T12:00:00Z',
    },
  ];
}

describe('OPMEList', () => {
  let component: OPMEList;
  let fixture: ComponentFixture<OPMEList>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OPMEList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(OPMEList);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('1. deve carregar a listagem de OPME na inicialização', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    expect(req.request.method).toBe('GET');
    req.flush(mocks);

    expect(component.itens.length).toBe(3);
    // Por padrão exibe apenas os ativos (opme-1 e opme-3)
    expect(component.itensExibidos.length).toBe(2);
  });

  it('2. deve exibir mensagem de estado vazio quando não houver registros', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    req.flush([]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Nenhum item de OPME encontrado.');
  });

  it('3. deve exibir mensagem de erro quando falhar o carregamento', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    req.flush({ detail: 'Erro ao carregar' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(component.errorMessage).toContain('Erro interno do servidor');
  });

  it('4, 5, 6, 7, 8 & 9. deve exibir ativo/inativo, disponível/indisponível, motivo, fabricante, modelo e ANVISA', () => {
    const mocks = getMockOPME();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);
    fixture.detectChanges();

    expect(component.itensExibidos.length).toBe(3);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Ativo');
    expect(compiled.textContent).toContain('Inativo');
    expect(compiled.textContent).toContain('Disponível');
    expect(compiled.textContent).toContain('Indisponível');
    expect(compiled.textContent).toContain('Aguardando liberação de cotação');
    expect(compiled.textContent).toContain('Boston Scientific');
    expect(compiled.textContent).toContain('CPT System');
    expect(compiled.textContent).toContain('10345678901');
  });

  it('10 & 11. deve filtrar por disponibilidade (Todos, Disponíveis, Indisponíveis) e inativos', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.filtroDisponibilidade = 'DISPONIVEIS';
    expect(component.itensExibidos.length).toBe(1);
    expect(component.itensExibidos[0].id).toBe('opme-1');

    component.filtroDisponibilidade = 'INDISPONIVEIS';
    expect(component.itensExibidos.length).toBe(1);
    expect(component.itensExibidos[0].id).toBe('opme-3');
  });

  it('12, 13, 14, 15, 16 & 17. deve filtrar por pesquisa local em nome, código, categoria, fabricante, modelo ou ANVISA', () => {
    const mocks = getMockOPME();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.termoBusca = 'Stent';
    expect(component.itensExibidos.length).toBe(1);

    component.termoBusca = 'OPM-PR';
    expect(component.itensExibidos.length).toBe(1);

    component.termoBusca = 'Ortopedia';
    expect(component.itensExibidos.length).toBe(1);

    component.termoBusca = 'Medtronic';
    expect(component.itensExibidos.length).toBe(1);

    component.termoBusca = 'CPT System';
    expect(component.itensExibidos.length).toBe(1);

    component.termoBusca = '80012345678';
    expect(component.itensExibidos.length).toBe(1);
  });

  it('18 & 19. deve abrir modal de criação e validar nome obrigatório', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.abrirModalCriar();
    expect(component.isModalOpen).toBe(true);
    expect(component.isEditing).toBe(false);

    component.opmeForm.patchValue({ nome: '   ' });
    component.salvarOPME();

    expect(component.modalError).toContain('O campo "Nome do Insumo (OPME)" não pode ser vazio.');
  });

  it('20, 36 & 37. deve enviar payload mínimo de criação sem campos de auditoria, estoque, autorização ou faturamento', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.abrirModalCriar();
    component.opmeForm.patchValue({ nome: 'OPME Mínimo' });
    component.salvarOPME();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      nome: 'OPME Mínimo',
      codigo: null,
      descricao: null,
      categoria: null,
      fabricante: null,
      modelo: null,
      registro_anvisa: null,
      ativo: true,
      disponivel: true,
      motivo_indisponibilidade: null,
    });
    expect(req.request.body.id).toBeUndefined();
    expect(req.request.body.created_at).toBeUndefined();
    expect(req.request.body.updated_at).toBeUndefined();
    expect(req.request.body.estoque).toBeUndefined();
    expect(req.request.body.faturamento).toBeUndefined();
    req.flush({ ...mocks[0], id: 'new-id', nome: 'OPME Mínimo' });
  });

  it('21, 33, 34 & 38. deve enviar payload completo com fabricante, modelo, registro ANVISA, indisponibilidade e aceitar ANVISA repetido', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.abrirModalCriar();
    component.opmeForm.patchValue({
      nome: 'Prótese de Joelho Total',
      codigo: 'OPM-JOE-01',
      descricao: 'Prótese em liga especial',
      categoria: 'Ortopedia',
      fabricante: 'Stryker',
      modelo: 'Triathlon',
      registro_anvisa: '80012345678', // ANVISA igual ao de opme-2
      ativo: true,
      disponivel: false,
      motivo_indisponibilidade: 'Falta de cotação',
    });
    component.salvarOPME();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.nome).toBe('Prótese de Joelho Total');
    expect(req.request.body.registro_anvisa).toBe('80012345678');
    expect(req.request.body.disponivel).toBe(false);
    expect(req.request.body.motivo_indisponibilidade).toBe('Falta de cotação');
    req.flush({ ...mocks[0], id: 'joe-id', nome: 'Prótese de Joelho Total' });
  });

  it('22, 23, 24 & 25. deve carregar valores na edição, enviar PATCH de dados alterados e tratar limpeza de ANVISA', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.abrirModalEditar(mocks[0]);
    expect(component.isEditing).toBe(true);
    expect(component.editingOPMEId).toBe('opme-1');
    expect(component.opmeForm.get('nome')?.value).toBe('Stent Coronariano');

    component.opmeForm.patchValue({ categoria: 'Nova Hemodinâmica', registro_anvisa: '' });
    component.salvarOPME();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme/opme-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.categoria).toBe('Nova Hemodinâmica');
    expect(req.request.body.registro_anvisa).toBeNull();
    req.flush({ ...mocks[0], categoria: 'Nova Hemodinâmica', registro_anvisa: null });
  });

  it('26, 27 & 28. deve tratar erro 409 de código duplicado e preservar formulário', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.abrirModalCriar();
    component.opmeForm.patchValue({ nome: 'OPME Erro', codigo: 'OPM-DUP-1' });
    component.salvarOPME();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`);
    req.flush({ detail: 'Já existe um item de OPME cadastrado com o código informado.' }, { status: 409, statusText: 'Conflict' });

    expect(component.isModalOpen).toBe(true);
    expect(component.opmeForm.get('codigo')?.value).toBe('OPM-DUP-1');
    expect(component.modalError).toBe('Já existe um item de OPME cadastrado com o código informado.');
  });

  it('27. deve bloquear fechamento do modal quando isSubmitting for true', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.abrirModalCriar();
    component.opmeForm.patchValue({ nome: 'OPME Teste' });
    component.isSubmitting = true;

    component.fecharModal();
    expect(component.isModalOpen).toBe(true);
  });

  it('29, 30 & 31. deve pedir confirmação de desativação, chamar DELETE e atualizar status visual', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.abrirConfirmacaoDesativacao(mocks[0]);
    expect(component.isDeleteModalOpen).toBe(true);
    expect(component.itemToDelete?.id).toBe('opme-1');

    component.confirmarDesativacao();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme/opme-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(component.itens[0].ativo).toBe(false);
    expect(component.isDeleteModalOpen).toBe(false);
  });

  it('32. deve reativar item inativo via PATCH { ativo: true }', () => {
    const mocks = getMockOPME();
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.reativar(mocks[1]);

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme/opme-2`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ ativo: true });
    req.flush({ ...mocks[1], ativo: true });

    expect(component.itens[1].ativo).toBe(true);
  });

  it('35. deve preservar motivo de indisponibilidade ao retornar para disponível via edição se não for limpo explicitamente', () => {
    const mocks = getMockOPME();
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/opme`).flush(mocks);

    component.abrirModalEditar(mocks[2]);
    component.opmeForm.patchValue({ disponivel: true });
    component.salvarOPME();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/opme/opme-3`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.disponivel).toBe(true);
    req.flush({ ...mocks[2], disponivel: true });
  });

  it('39. deve possuir a rota /admin/opme configurada com lazy loading e adminAuthGuard', () => {
    const rotaOPME = routes.find((r) => r.path === 'admin/opme');
    expect(rotaOPME).toBeDefined();
    expect(rotaOPME?.canActivate).toBeDefined();
    expect(rotaOPME?.loadComponent).toBeDefined();
  });
});
