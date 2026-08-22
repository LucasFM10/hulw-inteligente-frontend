import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';
import { AdminSidebarComponent } from './admin-sidebar.component';
import { AdminAuthService } from '../../admin-auth.service';

describe('AdminSidebarComponent', () => {
  let component: AdminSidebarComponent;
  let fixture: ComponentFixture<AdminSidebarComponent>;
  let authServiceMock: {
    logout: ReturnType<typeof vi.fn>;
    isGlobalAdmin: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    authServiceMock = {
      logout: vi.fn(),
      isGlobalAdmin: vi.fn(() => false),
    };

    await TestBed.configureTestingModule({
      imports: [AdminSidebarComponent],
      providers: [
        provideRouter([
          { path: 'admin', component: AdminSidebarComponent },
          { path: 'admin/agenda', component: AdminSidebarComponent },
          { path: 'admin/programacao/mapa/diario', component: AdminSidebarComponent },
          { path: 'admin/otimizacao/gerar', component: AdminSidebarComponent },
          { path: 'admin/salas-cirurgicas', component: AdminSidebarComponent },
          { path: 'admin/equipamentos', component: AdminSidebarComponent },
          { path: 'admin/materiais', component: AdminSidebarComponent },
          { path: 'admin/opme', component: AdminSidebarComponent },
        ]),
        { provide: AdminAuthService, useValue: authServiceMock },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(AdminSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('1 & 9. deve criar o componente standalone e renderizar 8 itens de navegação', () => {
    expect(component).toBeTruthy();
    const links = fixture.debugElement.queryAll(By.css('nav a'));
    expect(links.length).toBe(8);
  });

  it('2 & 3. os oito links devem apontar para as rotas corretas na ordem exata', () => {
    const links = fixture.debugElement.queryAll(By.css('nav a'));
    const rotasEsperadas = [
      '/admin',
      '/admin/agenda',
      '/admin/programacao/mapa/diario',
      '/admin/otimizacao/gerar',
      '/admin/salas-cirurgicas',
      '/admin/equipamentos',
      '/admin/materiais',
      '/admin/opme',
    ];
    const textosEsperados = [
      'Dashboard',
      'Agenda Cirúrgica',
      'Mapa Cirúrgico',
      'Otimização',
      'Salas Cirúrgicas',
      'Equipamentos',
      'Materiais',
      'OPME',
    ];

    links.forEach((link, idx) => {
      const href = link.nativeElement.getAttribute('href') || link.nativeElement.getAttribute('ng-reflect-router-link');
      expect(href).toBe(rotasEsperadas[idx]);
      expect(link.nativeElement.textContent.trim()).toContain(textosEsperados[idx]);
    });
  });

  it('4 & 5. Dashboard deve utilizar correspondência exata e receber classe de rota ativa', async () => {
    await router.navigateByUrl('/admin');
    fixture.detectChanges();

    const links = fixture.debugElement.queryAll(By.css('nav a'));
    const dashboardLink = links[0].nativeElement;
    expect(dashboardLink.classList.contains('bg-slate-700')).toBe(true);

    // Navega para rota filha /admin/agenda
    await router.navigateByUrl('/admin/agenda');
    fixture.detectChanges();

    expect(dashboardLink.classList.contains('bg-slate-700')).toBe(false);
    expect(links[1].nativeElement.classList.contains('bg-slate-700')).toBe(true);
  });

  it('6 & 7. deve renderizar o botão de logout e chamar o método do AdminAuthService ao clicar', () => {
    const btnLogout = fixture.debugElement.query(By.css('#btn-logout'));
    expect(btnLogout).toBeTruthy();

    btnLogout.nativeElement.click();
    expect(authServiceMock.logout).toHaveBeenCalledTimes(1);
  });

  it('8. nenhuma informação de token ou credencial deve ser exibida no HTML da sidebar', () => {
    const htmlContent = fixture.nativeElement.innerHTML;
    expect(htmlContent).not.toContain('Bearer');
    expect(htmlContent).not.toContain('access_token');
    expect(htmlContent).not.toContain('fake-jwt-token');
  });

  it('10. deve ser capaz de ser renderizado dentro de uma rota administrativa', async () => {
    await router.navigateByUrl('/admin/salas-cirurgicas');
    fixture.detectChanges();
    const activeLink = fixture.debugElement.query(By.css('a[routerLink="/admin/salas-cirurgicas"]'));
    expect(activeLink).toBeTruthy();
  });

  it('exibe a gestao de usuarios somente para administrador global', () => {
    expect(fixture.debugElement.query(By.css('a[routerLink="/admin/usuarios"]'))).toBeNull();

    fixture.destroy();
    authServiceMock.isGlobalAdmin.mockReturnValue(true);
    fixture = TestBed.createComponent(AdminSidebarComponent);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('a[routerLink="/admin/usuarios"]'))).toBeTruthy();
  });
});
