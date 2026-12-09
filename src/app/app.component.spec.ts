import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { CampoBuscaDropdownComponent } from './componentes/filmes/campo-busca-dropdown/campo-busca-dropdown.component';
import { FilmesComponent } from './componentes/filmes/filmes/filmes.component';
import { TemaService } from './servicos/tema.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.body.classList.remove('tema-escuro');
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.body.classList.remove('tema-escuro');
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should load saved theme on init', () => {
    localStorage.setItem('altcine-tema', 'escuro');
    const temaService = TestBed.inject(TemaService);
    const spy = vi.spyOn(temaService, 'carregarTema');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(document.body.classList.contains('tema-escuro')).toBe(true);
  });

  it('should update header mode, background class and footer visibility per route', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    expect(fixture.componentInstance.modoAtual()).toBe('home');
    expect(fixture.componentInstance.mostrarFooter()).toBe(true);
    expect(fixture.componentInstance.classeFundo()).toContain('pagina-altcine');

    await router.navigateByUrl('/planos');
    fixture.detectChanges();
    const planosEl = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance.modoAtual()).toBe('planos');
    expect(fixture.componentInstance.mostrarFooter()).toBe(false);
    expect(fixture.componentInstance.classeFundo()).toContain('fundo-planos');
    expect(planosEl.textContent).not.toContain('THROWBACKS');
    expect(planosEl.querySelector('a[title="Voltar para Home"]')).toBeTruthy();

    await router.navigateByUrl('/login');
    fixture.detectChanges();
    const loginEl = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance.modoAtual()).toBe('auth');
    expect(fixture.componentInstance.mostrarFooter()).toBe(false);
    expect(fixture.componentInstance.classeFundo()).toContain('fundo-login');
    expect(loginEl.querySelector('img[src="img/assets/logo-main.svg"]')).toBeNull();
    expect(loginEl.querySelector('img[src="img/assets/logo--simple-bw.svg"]')).toBeTruthy();

    await router.navigateByUrl('/cadastro');
    fixture.detectChanges();
    expect(fixture.componentInstance.modoAtual()).toBe('auth');
    expect(fixture.componentInstance.mostrarFooter()).toBe(false);
    expect(fixture.componentInstance.classeFundo()).toContain('fundo-cadastro');

    await router.navigateByUrl('/filmes');
    fixture.detectChanges();
    expect(fixture.componentInstance.modoAtual()).toBe('busca');
    expect(fixture.componentInstance.mostrarFooter()).toBe(true);
    expect(fixture.componentInstance.classeFundo()).toContain('pagina-altcine');

    await router.navigateByUrl('/filmes/f1');
    fixture.detectChanges();
    const detalheEl = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance.modoAtual()).toBe('detalhe');
    expect(fixture.componentInstance.mostrarFooter()).toBe(true);
    expect(detalheEl.querySelector('.lista-categorias')).toBeTruthy();
    expect(detalheEl.querySelector('.logo-altcine.icone-pb')).toBeTruthy();
  });

  it('should filter options in CampoBuscaDropdownComponent ignoring accents', () => {
    const fixture = TestBed.createComponent(CampoBuscaDropdownComponent);
    const cmp = fixture.componentInstance;
    cmp.opcoes = ['MG - Minas Gerais', 'SP - São Paulo', 'CE - Ceará'];
    cmp.valor = 'sao';
    expect(cmp.opcoesFiltradas()).toEqual(['SP - São Paulo']);
    cmp.valor = 'CE - Ceará';
    expect(cmp.opcoesFiltradas().length).toBe(3);
  });

  it('should cascade cities and sessions by state in FilmesComponent', () => {
    const fixture = TestBed.createComponent(FilmesComponent);
    const filmes = fixture.componentInstance;
    filmes.aoMudarEstado('MG - Minas Gerais');
    expect(filmes.cidadesDisponiveis()).toContain('Belo Horizonte');
    expect(filmes.sessoesEncontradas.length).toBeGreaterThan(0);
    filmes.aoMudarEstado('SP - São Paulo');
    expect(filmes.cidadesDisponiveis()).toContain('Campinas');
    expect(filmes.sessoesEncontradas.length).toBe(0);
  });

  it('should redirect /perfil and /gerenciar to /login when anonymous', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigateByUrl('/perfil');
    fixture.detectChanges();
    expect(router.url).toContain('/login');
    expect(fixture.componentInstance.modoAtual()).toBe('auth');

    await router.navigateByUrl('/gerenciar');
    fixture.detectChanges();
    expect(router.url).toContain('/login');
    expect(fixture.componentInstance.modoAtual()).toBe('auth');
  });

  it('should render busca mode for /perfil and /gerenciar when authenticated', async () => {
    localStorage.setItem(
      'altcine-usuario',
      JSON.stringify({
        id: 'u1',
        nomeCompleto: 'Lucas Andrade',
        nomeUsuario: 'cinefilo_bh',
        email: 'lucas@altcine.com.br',
        senha: '123',
        planoId: 'cinefilo'
      })
    );
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigateByUrl('/perfil');
    fixture.detectChanges();
    expect(router.url).toBe('/perfil');
    expect(fixture.componentInstance.modoAtual()).toBe('busca');
    expect(fixture.componentInstance.mostrarFooter()).toBe(true);

    await router.navigateByUrl('/gerenciar');
    fixture.detectChanges();
    expect(router.url).toBe('/');
  });

  it('should allow /gerenciar only for admin', async () => {
    localStorage.setItem(
      'altcine-usuario',
      JSON.stringify({
        id: 'iG-LHME8GIQ',
        nomeCompleto: 'Admin',
        nomeUsuario: 'admin',
        email: 'leo@gmail.com',
        senha: '1234leo',
        planoId: 'apreciador'
      })
    );
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigateByUrl('/gerenciar');
    fixture.detectChanges();
    expect(router.url).toBe('/gerenciar');
    expect(fixture.componentInstance.modoAtual()).toBe('busca');
    expect(fixture.componentInstance.mostrarFooter()).toBe(true);
  });
});
