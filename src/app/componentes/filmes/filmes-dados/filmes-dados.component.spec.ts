import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Filme } from '../../../Filme';
import { Review } from '../../../Review';
import { Usuario } from '../../../Usuario';
import { FilmesDadosComponent } from './filmes-dados.component';

describe('FilmesDadosComponent', () => {
  let httpMock: HttpTestingController;
  let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  const filmeMock: Filme = {
    id: 'f2',
    titulo: 'O Farol',
    diretor: 'Robert Eggers',
    pais: 'Estados Unidos / Brasil',
    duracaoMin: 109,
    classificacao: '16',
    categoria: 'INTERNACIONAL',
    dataDia: '02',
    dataMes: '01',
    dataAno: '2020',
    capa: 'img/filmes/capa-f2.jpg',
    trailerImg: 'img/filmes/trailer-f2.jpg',
    youtubeId: 'Hyag7lR8CPA',
    resenha: 'Filmado em película 35mm preto e branco.'
  };

  const usuarioMock: Usuario = {
    id: 'u1',
    nomeCompleto: 'Lucas Andrade',
    nomeUsuario: 'cinefilo_bh',
    email: 'lucas@altcine.com.br',
    senha: '123456',
    planoId: 'cinefilo',
    avatar: 'img/assets/boy.svg'
  };

  const reviewsMock: Review[] = [
    {
      id: 'r1',
      filmeId: 'f2',
      usuarioId: 'u1',
      autorHandle: '@cinefilo_bh',
      autorNome: 'Lucas Andrade',
      avatar: 'img/assets/boy.svg',
      tituloFilme: 'O Farol',
      data: '02/01/2020',
      nota: 5,
      texto: 'Fotografia hipnotizante em 1.19:1.'
    },
    {
      id: 'r2',
      filmeId: 'f2',
      usuarioId: 'u2',
      autorHandle: '@ana_sp',
      autorNome: 'Ana Clara',
      avatar: 'img/assets/boy.svg',
      tituloFilme: 'O Farol',
      data: '03/01/2020',
      nota: 4,
      texto: 'Atuação intensa e desenho de som impressionante.'
    }
  ];

  async function configurarModulo(idInicial: string): Promise<void> {
    paramMap$ = new BehaviorSubject(convertToParamMap({ id: idInicial }));
    await TestBed.configureTestingModule({
      imports: [FilmesDadosComponent],
      providers: [
        provideZoneChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: paramMap$.asObservable() }
        }
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  }

  beforeEach(async () => {
    localStorage.clear();
    await configurarModulo('2');
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('deve normalizar id numerico, carregar filme e reviews e exibir CTA de login para visitante', async () => {
    const fixture = TestBed.createComponent(FilmesDadosComponent);
    fixture.detectChanges();

    const reqFilme = httpMock.expectOne('http://localhost:3000/filmes/f2');
    expect(reqFilme.request.method).toBe('GET');
    reqFilme.flush(filmeMock);

    const reqReviews = httpMock.expectOne(
      (r) => r.url === 'http://localhost:3000/reviews' && r.params.get('filmeId') === 'f2'
    );
    expect(reqReviews.request.method).toBe('GET');
    reqReviews.flush(reviewsMock);

    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('O Farol');
    expect(el.querySelector('.trailer-iframe')).not.toBeNull();
    expect(el.textContent).toContain('REVIEWS DA COMUNIDADE (2)');
    expect(el.textContent).toContain('Fotografia hipnotizante em 1.19:1.');
    expect(el.textContent).toContain('Entre na sua conta para publicar um review');
    expect(el.textContent).toContain('Entrar para avaliar');
    expect(el.querySelector('form')).toBeNull();
  });

  it('deve exibir estado Filme nao encontrado em 404 sem imagens quebradas', async () => {
    TestBed.resetTestingModule();
    await configurarModulo('inexistente');

    const fixture = TestBed.createComponent(FilmesDadosComponent);
    fixture.detectChanges();

    const reqFilme = httpMock.expectOne('http://localhost:3000/filmes/inexistente');
    reqFilme.flush('Not Found', { status: 404, statusText: 'Not Found' });

    const reqReviews = httpMock.expectOne(
      (r) => r.url === 'http://localhost:3000/reviews' && r.params.get('filmeId') === 'inexistente'
    );
    reqReviews.flush([]);

    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Filme não encontrado');
    expect(el.querySelectorAll('img').length).toBe(0);
    const links = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(links).toContain('/filmes');
    expect(links).toContain('/');
  });

  it('deve validar, criar, editar e excluir review apenas do usuario logado', async () => {
    localStorage.setItem('altcine-usuario', JSON.stringify(usuarioMock));
    TestBed.resetTestingModule();
    await configurarModulo('f2');

    const fixture = TestBed.createComponent(FilmesDadosComponent);
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/filmes/f2').flush(filmeMock);
    httpMock
      .expectOne((r) => r.url === 'http://localhost:3000/reviews' && r.params.get('filmeId') === 'f2')
      .flush(reviewsMock);

    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    const cards = Array.from(el.querySelectorAll('article.crud-card'));
    expect(cards.length).toBe(2);
    expect(cards[0].textContent).toContain('Editar');
    expect(cards[0].textContent).toContain('Excluir');
    expect(cards[1].textContent).not.toContain('Editar');
    expect(cards[1].textContent).not.toContain('Excluir');

    const btnEnviar = el.querySelector('form button[type="submit"]') as HTMLButtonElement;
    expect(btnEnviar.disabled).toBe(true);

    const textarea = el.querySelector('#reviewTexto') as HTMLTextAreaElement;
    textarea.value = 'Curto';
    textarea.dispatchEvent(new Event('input'));
    textarea.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(btnEnviar.disabled).toBe(true);
    expect(textarea.getAttribute('aria-invalid')).toBe('true');

    const btnTomate4 = el.querySelector('#reviewNota button[data-nota="4"]') as HTMLButtonElement;
    expect(btnTomate4).toBeTruthy();
    btnTomate4.click();
    fixture.detectChanges();
    expect(comp.notaReview).toBe(4);
    expect(btnTomate4.getAttribute('aria-checked')).toBe('true');
    expect(el.querySelector('.tomate-veredito')?.textContent).toContain('Bem Maduro');

    textarea.value = 'Excelente construção de clima e tensão contínua.';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(btnEnviar.disabled).toBe(false);
    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));

    const reqPost = httpMock.expectOne('http://localhost:3000/reviews');
    expect(reqPost.request.method).toBe('POST');
    expect(reqPost.request.body.filmeId).toBe('f2');
    expect(reqPost.request.body.usuarioId).toBe('u1');
    expect(reqPost.request.body.autorHandle).toBe('@cinefilo_bh');
    expect(reqPost.request.body.nota).toBe(4);
    reqPost.flush({ ...reqPost.request.body, id: 'r99' });

    fixture.detectChanges();
    expect(comp.reviews.length).toBe(3);

    comp.iniciarEdicaoReview(comp.reviews[1]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const textareaEdit = el.querySelector('#reviewTexto') as HTMLTextAreaElement;
    textareaEdit.value = 'Texto editado com mais detalhes técnicos.';
    textareaEdit.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    form.dispatchEvent(new Event('submit'));

    const reqPatch = httpMock.expectOne('http://localhost:3000/reviews/r1');
    expect(reqPatch.request.method).toBe('PATCH');
    expect(reqPatch.request.body).toEqual({
      nota: 5,
      texto: 'Texto editado com mais detalhes técnicos.'
    });
    reqPatch.flush({
      ...reviewsMock[0],
      nota: 5,
      texto: 'Texto editado com mais detalhes técnicos.'
    });

    fixture.detectChanges();
    expect(comp.reviews.find((r) => r.id === 'r1')?.texto).toBe(
      'Texto editado com mais detalhes técnicos.'
    );

    comp.solicitarExclusaoReview('r1');
    fixture.detectChanges();
    comp.confirmarExclusaoReview('r1');

    const reqDel = httpMock.expectOne('http://localhost:3000/reviews/r1');
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush({});

    fixture.detectChanges();
    expect(comp.reviews.some((r) => r.id === 'r1')).toBe(false);
  });
});
