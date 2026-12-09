import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Plano } from '../../Plano';
import { Review } from '../../Review';
import { Usuario } from '../../Usuario';
import { PerfilComponent } from './perfil.component';

describe('PerfilComponent', () => {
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

  const planosMock: Plano[] = [
    {
      id: 'normie',
      nome: 'Normie',
      preco: 'GRATUITO',
      ordem: 1,
      classeCard: 'plano-normie',
      classeFundo: 'plano-normie-fundo',
      classeAltura: 'altura-normie',
      fonteMedula: false,
      precoContorno: false,
      bordaTopoTitulo: false,
      semMarcadores: true,
      beneficios: []
    },
    {
      id: 'cinefilo',
      nome: 'CINÉFILO',
      preco: 'R$ 49,90',
      ordem: 3,
      classeCard: 'plano-cinefilo',
      classeFundo: 'plano-cinefilo-fundo',
      classeAltura: 'altura-cinefilo',
      fonteMedula: true,
      precoContorno: true,
      bordaTopoTitulo: true,
      semMarcadores: false,
      beneficios: []
    }
  ];

  const reviewsMock: Review[] = [
    {
      id: 'r3',
      filmeId: 'f4',
      usuarioId: 'u1',
      autorHandle: '@cinefilo_bh',
      autorNome: 'Lucas Andrade',
      avatar: 'img/assets/boy.svg',
      tituloFilme: 'Aftersun',
      data: '02/11/2024',
      nota: 5,
      texto: 'Um filme que cresce na memória.'
    }
  ];

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('deve exibir aviso de acesso restrito quando nao houver usuario logado', () => {
    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Sua Sessão Não Está Ativa');
    expect(el.querySelector('form')).toBeNull();
  });

  it('deve carregar usuario, planos e reviews do servidor ao iniciar', async () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);

    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();

    const reqPlanos = httpMock.expectOne('http://localhost:3000/planos');
    expect(reqPlanos.request.method).toBe('GET');
    reqPlanos.flush(planosMock);

    const reqUsuario = httpMock.expectOne('http://localhost:3000/usuarios/u1');
    expect(reqUsuario.request.method).toBe('GET');
    reqUsuario.flush(usuarioMock);

    const reqReviews = httpMock.expectOne(
      (r) => r.url === 'http://localhost:3000/reviews' && r.params.get('usuarioId') === 'u1'
    );
    expect(reqReviews.request.method).toBe('GET');
    reqReviews.flush(reviewsMock);

    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Lucas Andrade');
    expect(el.textContent).toContain('@cinefilo_bh');
    expect(el.textContent).toContain('Aftersun');
  });

  it('deve bloquear envio quando formulario invalido e enviar PATCH quando valido', async () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);

    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/planos').flush(planosMock);
    httpMock.expectOne('http://localhost:3000/usuarios/u1').flush(usuarioMock);
    httpMock
      .expectOne((r) => r.url === 'http://localhost:3000/reviews' && r.params.get('usuarioId') === 'u1')
      .flush([]);

    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    const emailInput = el.querySelector('#perfilEmail') as HTMLInputElement;
    emailInput.value = 'email-invalido';
    emailInput.dispatchEvent(new Event('input'));
    emailInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const btnSalvar = el.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(btnSalvar.disabled).toBe(true);
    expect(emailInput.classList.contains('campo-invalido')).toBe(true);

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(comp.erro).toContain('Revise os campos inválidos');

    emailInput.value = 'novo@altcine.com.br';
    emailInput.dispatchEvent(new Event('input'));
    const nomeInput = el.querySelector('#perfilNome') as HTMLInputElement;
    nomeInput.value = 'Lucas A. Silva';
    nomeInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(btnSalvar.disabled).toBe(false);
    form.dispatchEvent(new Event('submit'));

    const reqUsuarios = httpMock.expectOne('http://localhost:3000/usuarios');
    expect(reqUsuarios.request.method).toBe('GET');
    reqUsuarios.flush([usuarioMock]);

    const reqPatch = httpMock.expectOne('http://localhost:3000/usuarios/u1');
    expect(reqPatch.request.method).toBe('PATCH');
    expect(reqPatch.request.body.email).toBe('novo@altcine.com.br');
    expect(reqPatch.request.body.nomeCompleto).toBe('Lucas A. Silva');
    expect(reqPatch.request.body.planoId).toBeUndefined();
    expect(reqPatch.request.body.senha).toBeUndefined();
    reqPatch.flush({
      ...usuarioMock,
      nomeCompleto: 'Lucas A. Silva',
      email: 'novo@altcine.com.br'
    });

    fixture.detectChanges();
    expect(comp.mensagem).toContain('Conta atualizada com sucesso');
  });

  it('deve excluir review e excluir conta com confirmacao em duas etapas', async () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);

    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/planos').flush(planosMock);
    httpMock.expectOne('http://localhost:3000/usuarios/u1').flush(usuarioMock);
    httpMock
      .expectOne((r) => r.url === 'http://localhost:3000/reviews' && r.params.get('usuarioId') === 'u1')
      .flush(reviewsMock);

    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.solicitarExclusaoReview('r3');
    fixture.detectChanges();
    comp.confirmarExclusaoReview('r3');

    const reqDelReview = httpMock.expectOne('http://localhost:3000/reviews/r3');
    expect(reqDelReview.request.method).toBe('DELETE');
    reqDelReview.flush({});

    fixture.detectChanges();
    expect(comp.minhasReviews.length).toBe(0);

    comp.solicitarExclusaoConta();
    fixture.detectChanges();
    comp.confirmarExclusaoConta();

    const reqDelUsuario = httpMock.expectOne('http://localhost:3000/usuarios/u1');
    expect(reqDelUsuario.request.method).toBe('DELETE');
    reqDelUsuario.flush({});

    expect(navSpy).toHaveBeenCalledWith(['/']);
  });

  it('deve calcular mediaNotas, gerenciar alteracao segura de senha e sair da conta', async () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);

    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/planos').flush(planosMock);
    httpMock.expectOne('http://localhost:3000/usuarios/u1').flush(usuarioMock);
    httpMock
      .expectOne((r) => r.url === 'http://localhost:3000/reviews' && r.params.get('usuarioId') === 'u1')
      .flush(reviewsMock);

    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    expect(comp.mediaNotas()).toBe('5.0');
    comp.minhasReviews = [];
    expect(comp.mediaNotas()).toBe('—');

    expect(el.querySelector('#perfilSenha')).toBeNull();
    expect(el.querySelector('#perfilPlano')).toBeNull();

    const btnAbrirSenha = el.querySelector('#btnAbrirAlterarSenha') as HTMLButtonElement;
    btnAbrirSenha.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const senhaInput = el.querySelector('#perfilSenha') as HTMLInputElement;
    const btnVer = el.querySelector('.perfil-btn-ver') as HTMLButtonElement;
    expect(senhaInput).not.toBeNull();
    expect(senhaInput.value).toBe('');
    expect(senhaInput.type).toBe('password');
    btnVer.click();
    fixture.detectChanges();
    expect(senhaInput.type).toBe('text');

    const senhaAtualInput = el.querySelector('#perfilSenhaAtual') as HTMLInputElement;
    const confirmarInput = el.querySelector('#perfilConfirmarSenha') as HTMLInputElement;

    senhaAtualInput.value = 'errada';
    senhaAtualInput.dispatchEvent(new Event('input'));
    senhaInput.value = 'Nova@1234';
    senhaInput.dispatchEvent(new Event('input'));
    confirmarInput.value = 'Nova@1234';
    confirmarInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const senhaForm = el.querySelector('.perfil-seguranca-bloco form') as HTMLFormElement;
    senhaForm.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(comp.erroSenha).toContain('Senha atual incorreta');

    senhaAtualInput.value = '123456';
    senhaAtualInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    senhaForm.dispatchEvent(new Event('submit'));
    const reqPatchSenha = httpMock.expectOne('http://localhost:3000/usuarios/u1');
    expect(reqPatchSenha.request.method).toBe('PATCH');
    expect(reqPatchSenha.request.body).toEqual({ senha: 'Nova@1234' });
    reqPatchSenha.flush({ ...usuarioMock, senha: 'Nova@1234' });

    fixture.detectChanges();
    expect(comp.mensagemSenha).toContain('Senha atualizada com sucesso');
    expect(comp.alterandoSenha).toBe(false);

    comp.sair();
    expect(localStorage.getItem('altcine-usuario')).toBeNull();
    expect(navSpy).toHaveBeenCalledWith(['/']);
  });

  it('deve adicionar, validar, alterar via upload/URL e remover foto de perfil', async () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);

    const fixture = TestBed.createComponent(PerfilComponent);
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/planos').flush(planosMock);
    httpMock.expectOne('http://localhost:3000/usuarios/u1').flush(usuarioMock);
    httpMock
      .expectOne((r) => r.url === 'http://localhost:3000/reviews' && r.params.get('usuarioId') === 'u1')
      .flush(reviewsMock);

    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('#painelEditorAvatar')).toBeNull();

    (el.querySelector('#btnEditarAvatar') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('#painelEditorAvatar')).not.toBeNull();

    comp.avatarUrlInput = 'javascript:alert(1)';
    comp.aplicarUrlAvatar();
    fixture.detectChanges();
    expect(comp.erroAvatar).toContain('URL válida');

    const arquivoInvalido = new File(['conteudo'], 'doc.pdf', { type: 'application/pdf' });
    const fileInput = el.querySelector('#perfilAvatarArquivo') as HTMLInputElement;
    Object.defineProperty(fileInput, 'files', { value: [arquivoInvalido], configurable: true });
    fileInput.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(comp.erroAvatar).toContain('PNG, JPG, WebP ou GIF');

    comp.avatarUrlInput = 'https://exemplo.com/foto.jpg';
    comp.aplicarUrlAvatar();
    fixture.detectChanges();
    expect(comp.avatarPreview).toBe('https://exemplo.com/foto.jpg');

    (el.querySelector('#btnSalvarAvatar') as HTMLButtonElement).click();
    const reqSalvarUrl = httpMock.expectOne('http://localhost:3000/usuarios/u1');
    expect(reqSalvarUrl.request.method).toBe('PATCH');
    expect(reqSalvarUrl.request.body).toEqual({ avatar: 'https://exemplo.com/foto.jpg' });
    reqSalvarUrl.flush({ ...usuarioMock, avatar: 'https://exemplo.com/foto.jpg' });
    fixture.detectChanges();

    expect(comp.usuarioLogado?.avatar).toBe('https://exemplo.com/foto.jpg');
    expect(comp.mensagemAvatar).toContain('Foto de perfil atualizada');

    (el.querySelector('#btnEditarAvatar') as HTMLButtonElement).click();
    fixture.detectChanges();

    const fileInputReaberto = el.querySelector('#perfilAvatarArquivo') as HTMLInputElement;
    const arquivoPng = new File([new Uint8Array([137, 80, 78, 71])], 'avatar.png', { type: 'image/png' });
    Object.defineProperty(fileInputReaberto, 'files', { value: [arquivoPng], configurable: true });
    fileInputReaberto.dispatchEvent(new Event('change'));

    await vi.waitFor(() => {
      expect(comp.avatarPreview.startsWith('data:image/')).toBe(true);
    });

    (el.querySelector('#btnRemoverAvatar') as HTMLButtonElement).click();
    const reqRemover = httpMock.expectOne('http://localhost:3000/usuarios/u1');
    expect(reqRemover.request.method).toBe('PATCH');
    expect(reqRemover.request.body).toEqual({ avatar: 'img/assets/boy.svg' });
    reqRemover.flush({ ...usuarioMock, avatar: 'img/assets/boy.svg' });
    fixture.detectChanges();

    expect(comp.usuarioLogado?.avatar).toBe('img/assets/boy.svg');
    expect(comp.mensagemAvatar).toContain('Avatar padrão restaurado');
  });
});
