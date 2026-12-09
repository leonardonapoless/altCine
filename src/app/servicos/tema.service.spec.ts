import { TestBed } from '@angular/core/testing';
import { TemaService } from './tema.service';

describe('TemaService', () => {
  let service: TemaService;

  beforeEach(() => {
    localStorage.clear();
    document.body.classList.remove('tema-escuro');
    document.documentElement.removeAttribute('data-bs-theme');
    TestBed.configureTestingModule({});
    service = TestBed.inject(TemaService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.body.classList.remove('tema-escuro');
    document.documentElement.removeAttribute('data-bs-theme');
  });

  it('deve iniciar no modo claro quando nao houver preferencia salva', () => {
    service.carregarTema();

    expect(service.modoEscuro).toBe(false);
    expect(service.temaEscuro).toBe(false);
    expect(document.body.classList.contains('tema-escuro')).toBe(false);
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('light');
  });

  it('deve carregar o modo escuro salvo no localStorage', () => {
    localStorage.setItem('altcine-tema', 'escuro');

    service.carregarTema();

    expect(service.modoEscuro).toBe(true);
    expect(document.body.classList.contains('tema-escuro')).toBe(true);
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark');
  });

  it('deve alternar entre claro e escuro e persistir no localStorage', () => {
    service.carregarTema();
    service.alternarTema();

    expect(service.modoEscuro).toBe(true);
    expect(localStorage.getItem('altcine-tema')).toBe('escuro');
    expect(document.body.classList.contains('tema-escuro')).toBe(true);
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark');

    service.alternarTema();

    expect(service.modoEscuro).toBe(false);
    expect(localStorage.getItem('altcine-tema')).toBe('claro');
    expect(document.body.classList.contains('tema-escuro')).toBe(false);
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('light');
  });

  it('deve lidar com falhas de acesso ao localStorage sem lancar excecao', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage bloqueado');
    });

    expect(() => service.carregarTema()).not.toThrow();
    expect(service.modoEscuro).toBe(false);

    expect(() => service.alternarTema()).not.toThrow();
    expect(service.modoEscuro).toBe(true);
    expect(document.body.classList.contains('tema-escuro')).toBe(true);
  });
});
