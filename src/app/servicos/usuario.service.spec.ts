import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Usuario } from '../Usuario';
import { UsuarioService } from './usuario.service';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;

  const usuarioMock: Usuario = {
    id: 'u1',
    nomeCompleto: 'Lucas Andrade',
    nomeUsuario: 'cinefilo_bh',
    email: 'lucas@altcine.com.br',
    senha: '123456',
    planoId: 'cinefilo',
    avatar: 'img/assets/boy.svg'
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('deve listar usuarios via GET /usuarios', () => {
    let resultado: Usuario[] = [];
    service.getUsuarios().subscribe((usuarios) => {
      resultado = usuarios;
    });

    const req = httpMock.expectOne('http://localhost:3000/usuarios');
    expect(req.request.method).toBe('GET');
    req.flush([usuarioMock]);

    expect(resultado).toEqual([usuarioMock]);
  });

  it('deve autenticar normalizando nomeUsuario e salvar sessao no localStorage', () => {
    let logado: Usuario | null = null;
    let ultimoEmissao: Usuario | null = null;
    service.usuarioAtual$.subscribe((u) => {
      ultimoEmissao = u;
    });

    service.login('  CINEFILO_BH ', ' 123456 ').subscribe((u) => {
      logado = u;
    });

    const req = httpMock.expectOne(
      (r) =>
        r.url === 'http://localhost:3000/usuarios' && r.params.get('nomeUsuario') === 'cinefilo_bh'
    );
    expect(req.request.method).toBe('GET');
    req.flush([usuarioMock]);

    expect(logado).toEqual(usuarioMock);
    expect(ultimoEmissao).toEqual(usuarioMock);
    expect(service.getUsuarioLogado()).toEqual(usuarioMock);
    expect(JSON.parse(localStorage.getItem('altcine-usuario') ?? 'null')).toEqual(usuarioMock);
  });

  it('deve retornar null sem requisicao HTTP quando credenciais estiverem vazias', () => {
    let logado: Usuario | null = usuarioMock;
    service.login('   ', '123456').subscribe((u) => {
      logado = u;
    });

    httpMock.expectNone('http://localhost:3000/usuarios');
    expect(logado).toBeNull();
  });

  it('deve retornar null quando senha estiver incorreta sem salvar sessao', () => {
    let logado: Usuario | null = usuarioMock;
    service.login('cinefilo_bh', 'errada').subscribe((u) => {
      logado = u;
    });

    const req = httpMock.expectOne(
      (r) =>
        r.url === 'http://localhost:3000/usuarios' && r.params.get('nomeUsuario') === 'cinefilo_bh'
    );
    req.flush([usuarioMock]);

    expect(logado).toBeNull();
    expect(service.getUsuarioLogado()).toBeNull();
    expect(localStorage.getItem('altcine-usuario')).toBeNull();
  });

  it('deve normalizar usuario, remover id e salvar sessao ao cadastrar', () => {
    const entrada: Usuario = {
      id: 'descartar',
      nomeCompleto: ' Ana Silva ',
      nomeUsuario: ' Ana_Cult ',
      email: ' ANA@ALTCINE.COM.BR ',
      senha: 'segredo',
      planoId: ''
    };

    let criado: Usuario | undefined;
    service.incluirUsuario(entrada).subscribe((u) => {
      criado = u;
    });

    const req = httpMock.expectOne('http://localhost:3000/usuarios');
    expect(req.request.method).toBe('POST');
    const corpo = req.request.body as Usuario;
    expect('id' in (req.request.body as Record<string, unknown>)).toBe(false);
    expect(corpo.nomeCompleto).toBe('Ana Silva');
    expect(corpo.nomeUsuario).toBe('ana_cult');
    expect(corpo.email).toBe('ana@altcine.com.br');
    expect(corpo.planoId).toBe('normie');

    const resposta: Usuario = { ...corpo, id: 'u3' };
    req.flush(resposta);

    expect(criado).toEqual(resposta);
    expect(service.getUsuarioLogado()).toEqual(resposta);
    expect(JSON.parse(localStorage.getItem('altcine-usuario') ?? 'null')).toEqual(resposta);
  });

  it('deve atualizar plano via PATCH /usuarios/:id e sincronizar sessao ativa', () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    const servicoComSessao = TestBed.inject(UsuarioService);
    const mockComSessao = TestBed.inject(HttpTestingController);

    const atualizado: Usuario = { ...usuarioMock, planoId: 'apreciador' };
    let resposta: Usuario | undefined;
    servicoComSessao.atualizarPlanoUsuario('u1', 'apreciador').subscribe((u) => {
      resposta = u;
    });

    const req = mockComSessao.expectOne('http://localhost:3000/usuarios/u1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ planoId: 'apreciador' });
    req.flush(atualizado);

    expect(resposta).toEqual(atualizado);
    expect(servicoComSessao.getUsuarioLogado()).toEqual(atualizado);
    expect(JSON.parse(localStorage.getItem('altcine-usuario') ?? 'null')).toEqual(atualizado);

    mockComSessao.verify();
  });

  it('deve limpar sessao e emitir null ao chamar sair()', () => {
    service.login('cinefilo_bh', '123456').subscribe();
    const req = httpMock.expectOne(
      (r) =>
        r.url === 'http://localhost:3000/usuarios' && r.params.get('nomeUsuario') === 'cinefilo_bh'
    );
    req.flush([usuarioMock]);

    expect(service.getUsuarioLogado()).toEqual(usuarioMock);

    service.sair();

    expect(service.getUsuarioLogado()).toBeNull();
    expect(localStorage.getItem('altcine-usuario')).toBeNull();
  });

  it('deve ignorar JSON corrompido no localStorage ao inicializar', () => {
    localStorage.setItem('altcine-usuario', '{json-invalido');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    const servicoSeguro = TestBed.inject(UsuarioService);

    expect(servicoSeguro.getUsuarioLogado()).toBeNull();
  });

  it('deve retornar estado correto em isAuthenticated()', () => {
    expect(service.isAuthenticated()).toBe(false);

    service.login('cinefilo_bh', '123456').subscribe();
    const req = httpMock.expectOne(
      (r) =>
        r.url === 'http://localhost:3000/usuarios' && r.params.get('nomeUsuario') === 'cinefilo_bh'
    );
    req.flush([usuarioMock]);

    expect(service.isAuthenticated()).toBe(true);

    service.sair();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('deve buscar usuario por id via GET /usuarios/:id', () => {
    let resultado: Usuario | undefined;
    service.getUsuarioById('u1').subscribe((u) => {
      resultado = u;
    });

    const req = httpMock.expectOne('http://localhost:3000/usuarios/u1');
    expect(req.request.method).toBe('GET');
    req.flush(usuarioMock);

    expect(resultado).toEqual(usuarioMock);
  });

  it('deve atualizar usuario via PATCH /usuarios/:id e sincronizar sessao quando for o usuario logado', () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    const servicoComSessao = TestBed.inject(UsuarioService);
    const mockComSessao = TestBed.inject(HttpTestingController);

    const atualizado: Usuario = { ...usuarioMock, nomeCompleto: 'Lucas A.' };
    let resposta: Usuario | undefined;
    servicoComSessao.atualizarUsuario('u1', { nomeCompleto: 'Lucas A.' }).subscribe((u) => {
      resposta = u;
    });

    const req = mockComSessao.expectOne('http://localhost:3000/usuarios/u1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ nomeCompleto: 'Lucas A.' });
    req.flush(atualizado);

    expect(resposta).toEqual(atualizado);
    expect(servicoComSessao.getUsuarioLogado()).toEqual(atualizado);
    expect(JSON.parse(localStorage.getItem('altcine-usuario') ?? 'null')).toEqual(atualizado);

    mockComSessao.verify();
  });

  it('deve atualizar outro usuario via PATCH /usuarios/:id sem alterar sessao ativa', () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    const servicoComSessao = TestBed.inject(UsuarioService);
    const mockComSessao = TestBed.inject(HttpTestingController);

    const outroAtualizado: Usuario = {
      ...usuarioMock,
      id: 'u2',
      nomeUsuario: 'marina_cult',
      nomeCompleto: 'Marina Silva'
    };
    servicoComSessao.atualizarUsuario('u2', { nomeCompleto: 'Marina Silva' }).subscribe();

    const req = mockComSessao.expectOne('http://localhost:3000/usuarios/u2');
    expect(req.request.method).toBe('PATCH');
    req.flush(outroAtualizado);

    expect(servicoComSessao.getUsuarioLogado()).toEqual(usuarioMock);

    mockComSessao.verify();
  });

  it('deve excluir usuario logado via DELETE /usuarios/:id e encerrar sessao', () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    const servicoComSessao = TestBed.inject(UsuarioService);
    const mockComSessao = TestBed.inject(HttpTestingController);

    let concluiu = false;
    servicoComSessao.excluirUsuario('u1').subscribe(() => {
      concluiu = true;
    });

    const req = mockComSessao.expectOne('http://localhost:3000/usuarios/u1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(concluiu).toBe(true);
    expect(servicoComSessao.getUsuarioLogado()).toBeNull();
    expect(localStorage.getItem('altcine-usuario')).toBeNull();

    mockComSessao.verify();
  });

  it('deve excluir outro usuario via DELETE /usuarios/:id mantendo sessao ativa', () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    const servicoComSessao = TestBed.inject(UsuarioService);
    const mockComSessao = TestBed.inject(HttpTestingController);

    servicoComSessao.excluirUsuario('u2').subscribe();

    const req = mockComSessao.expectOne('http://localhost:3000/usuarios/u2');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(servicoComSessao.getUsuarioLogado()).toEqual(usuarioMock);

    mockComSessao.verify();
  });
});
