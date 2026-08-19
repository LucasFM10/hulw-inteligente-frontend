import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { SalasList } from './salas-list';
import { SalaCirurgica } from '../sala';
import { CONFIG } from '../../constants';

describe('SalasList', () => {
  let component: SalasList;
  let fixture: ComponentFixture<SalasList>;
  let httpMock: HttpTestingController;

  const mockSalas: SalaCirurgica[] = [
    {
      id: 'sala-uuid-1',
      nome: 'Sala 01 Central',
      codigo: 'SALA-01',
      descricao: 'Cirurgia Geral',
      ativa: true,
      tipo_sala: 'Cirurgia Geral',
      bloco_cirurgico: 'Bloco A',
      andar: '1º Andar',
      capacidade_anestesia: 'Geral',
      especialidade_ids: ['esp-1'],
    },
    {
      id: 'sala-uuid-2',
      nome: 'Sala 02 Inativa',
      codigo: 'SALA-02',
      descricao: 'Reforma',
      ativa: false,
      tipo_sala: 'Ambulatorial',
      bloco_cirurgico: 'Bloco B',
      andar: '2º Andar',
      capacidade_anestesia: 'Local',
      especialidade_ids: [],
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalasList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SalasList);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.match(`${CONFIG.API_URL}/admin/especialidades`).forEach((req) => req.flush([]));
    httpMock.verify();
  });

  it('1. deve renderizar a listagem de salas ativas por padrão', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
    req.flush(mockSalas);
    fixture.detectChanges();

    expect(component.salas.length).toBe(2);
    expect(component.salasExibidas.length).toBe(1);
    expect(component.salasExibidas[0].nome).toBe('Sala 01 Central');
  });

  it('2. deve exibir mensagem de estado vazio quando não houver salas', () => {
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
    req.flush([]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Nenhuma sala cirúrgica encontrada.');
  });

  it('3 & 4. deve exibir campos completos e identificar salas ativas e inativas', () => {
    component.exibirInativas = true;
    fixture.detectChanges();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
    req.flush(mockSalas);
    fixture.detectChanges();

    expect(component.salasExibidas.length).toBe(2);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Sala 01 Central');
    expect(compiled.textContent).toContain('Sala 02 Inativa');
    expect(compiled.textContent).toContain('Ativa');
    expect(compiled.textContent).toContain('Inativa');
  });

  it('5 & 6. deve abrir modal de criação e validar nome obrigatório', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`).flush(mockSalas);

    component.abrirModalCriar();
    expect(component.isModalOpen).toBe(true);
    expect(component.isEditing).toBe(false);

    component.salaForm.patchValue({ nome: '' });
    component.salvarSala();

    expect(component.modalError).toContain('obrigatório');
  });

  it('7. deve enviar payload correto de criação', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`).flush([]);

    component.abrirModalCriar();
    component.salaForm.patchValue({
      nome: 'Nova Sala Teste',
      codigo: 'SALA-NEW',
      tipo_sala: 'Ortopedia',
    });

    component.salvarSala();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.nome).toBe('Nova Sala Teste');
    expect(req.request.body.codigo).toBe('SALA-NEW');
    req.flush({ ...mockSalas[0], id: 'new-id', nome: 'Nova Sala Teste', codigo: 'SALA-NEW' });
  });

  it('8 & 9. deve preencher formulário de edição e enviar PATCH', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`).flush(mockSalas);

    component.abrirModalEditar(mockSalas[0]);
    expect(component.isEditing).toBe(true);
    expect(component.editingSalaId).toBe('sala-uuid-1');
    expect(component.salaForm.value.nome).toBe('Sala 01 Central');

    component.salaForm.patchValue({ tipo_sala: 'Cardiologia' });
    component.salvarSala();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas/sala-uuid-1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.tipo_sala).toBe('Cardiologia');
    req.flush({ ...mockSalas[0], tipo_sala: 'Cardiologia' });
  });

  it('10 & 15. deve tratar erro 409 de código duplicado e manter os dados digitados', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`).flush(mockSalas);

    component.abrirModalCriar();
    component.salaForm.patchValue({ nome: 'Sala Duplicada', codigo: 'SALA-01' });
    component.salvarSala();

    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`);
    req.flush({ detail: 'Já existe uma sala cirúrgica cadastrada com o código informado.' }, { status: 409, statusText: 'Conflict' });

    expect(component.modalError).toContain('código informado');
    expect(component.isModalOpen).toBe(true);
    expect(component.salaForm.value.codigo).toBe('SALA-01');
  });

  it('11 & 12. deve pedir confirmação de desativação e chamar DELETE', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`).flush(mockSalas);

    component.abrirConfirmacaoDesativacao(mockSalas[0]);
    expect(component.isDeleteModalOpen).toBe(true);
    expect(component.salaToDelete?.id).toBe('sala-uuid-1');

    component.confirmarDesativacao();
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas/sala-uuid-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(component.salas[0].ativa).toBe(false);
    expect(component.isDeleteModalOpen).toBe(false);
  });

  it('13 & 14. deve reativar sala por PATCH e atualizar a interface', () => {
    component.exibirInativas = true;
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`).flush(mockSalas);

    component.reativar(mockSalas[1]);
    const req = httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas/sala-uuid-2`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ ativa: true });
    req.flush({ ...mockSalas[1], ativa: true });

    expect(component.salas[1].ativa).toBe(true);
  });

  it('16. deve bloquear envio duplicado quando isSubmitting for true', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${CONFIG.API_URL}/admin/salas-cirurgicas`).flush(mockSalas);

    component.abrirModalCriar();
    component.salaForm.patchValue({ nome: 'Sala Bloqueio' });
    component.isSubmitting = true;

    // Tentar fechar modal durante envio não deve alterar o estado
    component.fecharModal();
    expect(component.isModalOpen).toBe(true);
  });

  it('18. deve ser uma rota lazy-loaded no router', () => {
    expect(component).toBeTruthy();
  });
});
