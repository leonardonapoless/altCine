import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Usuario } from '../../Usuario';
import { TemaService } from '../../servicos/tema.service';
import { UsuarioService } from '../../servicos/usuario.service';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.body.classList.remove('tema-escuro');
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
    document.body.classList.remove('tema-escuro');
  });

  it('deve renderizar os modos home, busca, planos e auth corretamente', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    const el = fixture.nativeElement as HTMLElement;

    fixture.componentRef.setInput('modo', 'home');
    fixture.detectChanges();
    const linksCategoria = Array.from(el.querySelectorAll('.lista-categorias a'));
    expect(linksCategoria.length).toBe(3);
    expect(linksCategoria[0].getAttribute('href')).toContain('categoria=NACIONAL');
    expect(linksCategoria[1].getAttribute('href')).toContain('categoria=INTERNACIONAL');
    expect(linksCategoria[2].getAttribute('href')).toContain('categoria=THROWBACKS');
    expect(el.querySelector('img[src="img/icone-login.svg"]')).toBeTruthy();
    expect(el.querySelector('img[src="img/assets/menu-hamburger.svg"]')).toBeTruthy();

    fixture.componentRef.setInput('modo', 'busca');
    fixture.detectChanges();
    expect(el.querySelector('.logo-busca.icone-pb')).toBeTruthy();

    fixture.componentRef.setInput('modo', 'detalhe');
    fixture.detectChanges();
    expect(el.querySelectorAll('.lista-categorias a').length).toBe(3);
    expect(el.querySelector('app-logo-altcine.logo-altcine.icone-pb svg.logo-svg')).toBeTruthy();

    fixture.componentRef.setInput('modo', 'planos');
    fixture.detectChanges();
    expect(el.querySelector('header.header-planos')).toBeTruthy();
    expect(el.querySelector('.cartao-cult-header')?.textContent).toContain('O quão CULT você é???');
    const homeImgPlanos = el.querySelector('a[title="Voltar para Home"] img') as HTMLImageElement;
    expect(homeImgPlanos.getAttribute('src')).toBe('img/assets/icone-home.svg');
    expect(homeImgPlanos.classList.contains('icone-tema-invertido')).toBe(false);

    fixture.componentRef.setInput('modo', 'auth');
    fixture.detectChanges();
    expect(el.querySelector('header.header-planos')).toBeNull();
    expect(el.querySelector('.barra-topo-auth')).toBeNull();
  });

  it('deve alternar o menu suspenso ao clicar no botao hamburguer', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    expect(el.querySelector('.menu-suspenso')).toBeNull();

    const btnMenu = el.querySelector('.btn-menu-hamburguer') as HTMLButtonElement;
    btnMenu.click();
    fixture.detectChanges();

    const menu = el.querySelector('.menu-suspenso');
    expect(menu).toBeTruthy();
    expect(menu?.textContent).toContain('Throwbacks');
    expect(menu?.textContent).toContain('Entrar');

    (el.querySelector('.menu-fundo-clique') as HTMLElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.menu-suspenso')).toBeNull();
  });

  it('deve exibir usuario logado e encerrar sessao ao clicar em Sair', () => {
    const usuarioMock: Usuario = {
      id: 'u1',
      nomeCompleto: 'Lucas Andrade',
      nomeUsuario: 'cinefilo_bh',
      email: 'lucas@altcine.com.br',
      senha: '123',
      planoId: 'cinefilo'
    };
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });

    const fixture = TestBed.createComponent(HeaderComponent);
    const usuarioService = TestBed.inject(UsuarioService);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    (el.querySelector('.btn-menu-hamburguer') as HTMLButtonElement).click();
    fixture.detectChanges();

    const badgeHeader = el.querySelector('a.badge-usuario-header') as HTMLAnchorElement;
    expect(badgeHeader).toBeTruthy();
    expect(el.querySelectorAll('a.acao-perfil-header').length).toBe(1);
    expect(badgeHeader.getAttribute('href')).toContain('/perfil');

    const profileImg = badgeHeader.querySelector('img[src="img/assets/profile.svg"]') as HTMLImageElement;
    expect(profileImg).toBeTruthy();
    expect(badgeHeader.querySelector('.nome-usuario-header')?.textContent).toContain('@cinefilo_bh');
    expect(el.querySelector('img[src="img/icone-login.svg"]')).toBeNull();

    expect(el.querySelector('.menu-usuario-arroba')?.textContent).toContain('@cinefilo_bh');
    const menuText = el.querySelector('.menu-suspenso')?.textContent ?? '';
    expect(menuText).toContain('Meu Perfil');
    expect(menuText).not.toContain('Gerenciar Catálogo');
    expect(menuText).not.toContain('Criar Conta');

    (el.querySelector('.btn-sair-menu') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(usuarioService.getUsuarioLogado()).toBeNull();
    expect(el.querySelector('.menu-suspenso')).toBeNull();
    expect(el.querySelector('img[src="img/icone-login.svg"]')).toBeTruthy();
    expect(el.querySelector('img[src="img/assets/profile.svg"]')).toBeNull();
  });

  it('nao deve exibir Meu Perfil nem Gerenciar Catálogo quando deslogado', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    (el.querySelector('.btn-menu-hamburguer') as HTMLButtonElement).click();
    fixture.detectChanges();

    const menuText = el.querySelector('.menu-suspenso')?.textContent ?? '';
    expect(menuText).not.toContain('Meu Perfil');
    expect(menuText).not.toContain('Gerenciar Catálogo');
    expect(menuText).toContain('Entrar');
    expect(menuText).toContain('Criar Conta');
  });

  it('deve alternar o tema escuro e trocar o icone Home para branco', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    const temaService = TestBed.inject(TemaService);
    const el = fixture.nativeElement as HTMLElement;

    fixture.componentRef.setInput('modo', 'planos');
    fixture.detectChanges();

    (el.querySelector('.btn-menu-hamburguer') as HTMLButtonElement).click();
    fixture.detectChanges();

    (el.querySelector('.btn-tema-menu') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(temaService.modoEscuro).toBe(true);
    expect(document.body.classList.contains('tema-escuro')).toBe(true);
    const homeImg = el.querySelector('a[title="Voltar para Home"] img') as HTMLImageElement;
    expect(homeImg.getAttribute('src')).toBe('img/assets/icone-home-branco.svg');
  });

  it('deve exibir avatar customizado no header quando diferente do padrao', () => {
    const usuarioComFoto: Usuario = {
      id: 'u1',
      nomeCompleto: 'Lucas Andrade',
      nomeUsuario: 'cinefilo_bh',
      email: 'lucas@altcine.com.br',
      senha: '123',
      planoId: 'cinefilo',
      avatar: 'https://exemplo.com/avatar.jpg'
    };
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioComFoto));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });

    const fixture = TestBed.createComponent(HeaderComponent);
    const usuarioService = TestBed.inject(UsuarioService);
    const httpMock = TestBed.inject(HttpTestingController);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    const avatarImg = el.querySelector('img.avatar-perfil-header') as HTMLImageElement;
    expect(avatarImg).toBeTruthy();
    expect(avatarImg.getAttribute('src')).toBe('https://exemplo.com/avatar.jpg');
    expect(el.querySelector('img[src="img/assets/profile.svg"]')).toBeNull();

    usuarioService.atualizarUsuario('u1', { avatar: 'img/assets/boy.svg' }).subscribe();
    httpMock.expectOne('http://localhost:3000/usuarios/u1').flush({
      ...usuarioComFoto,
      avatar: 'img/assets/boy.svg'
    });
    fixture.detectChanges();
    expect(el.querySelector('img.avatar-perfil-header')).toBeNull();
    expect(el.querySelector('img[src="img/assets/profile.svg"]')).toBeTruthy();
    httpMock.verify();
  });
});
