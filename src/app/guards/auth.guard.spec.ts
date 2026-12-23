import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Usuario } from '../Usuario';
import { UsuarioService } from '../servicos/usuario.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const usuarioMock: Usuario = {
    id: 'u1',
    nomeCompleto: 'Lucas Andrade',
    nomeUsuario: 'cinefilo_bh',
    email: 'lucas@altcine.com.br',
    senha: '123456',
    planoId: 'cinefilo'
  };

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('deve permitir acesso quando usuario estiver logado', () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });

    const route = {} as ActivatedRouteSnapshot;
    const state = { url: '/perfil' } as RouterStateSnapshot;

    const resultado = TestBed.runInInjectionContext(() => authGuard(route, state));

    expect(resultado).toBe(true);
  });

  it('deve redirecionar para /login com redirect quando usuario for anonimo', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });

    const usuarioService = TestBed.inject(UsuarioService);
    const router = TestBed.inject(Router);
    expect(usuarioService.isAuthenticated()).toBe(false);

    const route = {} as ActivatedRouteSnapshot;
    const state = { url: '/perfil' } as RouterStateSnapshot;

    const resultado = TestBed.runInInjectionContext(() => authGuard(route, state));

    expect(resultado instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(resultado as UrlTree)).toBe('/login?redirect=%2Fperfil');
  });
});
