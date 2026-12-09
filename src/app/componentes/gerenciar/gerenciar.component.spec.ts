import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Filme } from '../../Filme';
import { Sessao } from '../../Sessao';
import { Sugestao } from '../../Sugestao';
import { GerenciarComponent } from './gerenciar.component';

describe('GerenciarComponent', () => {
  let httpMock: HttpTestingController;

  const filmesMock: Filme[] = [
    {
      id: 'f1',
      titulo: 'Sometimes I Think About Dying',
      diretor: 'Rachel Lambert',
      pais: 'Estados Unidos',
      duracaoMin: 91,
      classificacao: '14',
      categoria: 'INTERNACIONAL',
      dataDia: '23',
      dataMes: '05',
      dataAno: '2024',
      capa: 'img/capa-sometimes.jpg',
      trailerImg: 'img/trailer-sometimes.jpg',
      resenha: 'Um filme direto ao ponto sobre isolamento em ambientes corporativos.',
      destaqueHome: true
    },
    {
      id: 'f9',
      titulo: 'Bacurau',
      diretor: 'Kleber Mendonça Filho',
      pais: 'Brasil',
      duracaoMin: 131,
      classificacao: '16',
      categoria: 'NACIONAL',
      dataDia: '29',
      dataMes: '08',
      dataAno: '2019',
      capa: 'img/filmes/capa-f9.jpg',
      trailerImg: 'img/filmes/trailer-f9.jpg',
      resenha: 'Faroeste sertanejo distópico sobre resistência comunitária.'
    }
  ];

  const sessoesMock: Sessao[] = [
    {
      id: 's1',
      filmeId: 'f1',
      estado: 'MG',
      cidade: 'Belo Horizonte',
      cinema: 'UNA Cine Belas Artes',
      endereco: 'Rua Gonçalves Dias, 1581',
      horario: '19h30',
      formato: 'Legendado',
      distanciaKm: 4
    }
  ];

  const sugestoesMock: Sugestao[] = [
    {
      id: 'sg1',
      texto: 'Incluir mostra de Glauber Rocha em Throwbacks.',
      dataCriacao: '2026-11-18T14:20:00Z'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GerenciarComponent],
      providers: [
        provideZoneChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function responderCargaInicial(): void {
    httpMock.expectOne('http://localhost:3000/filmes').flush(filmesMock);
    httpMock.expectOne('http://localhost:3000/sessoes').flush(sessoesMock);
    httpMock.expectOne('http://localhost:3000/sugestoes').flush(sugestoesMock);
  }

  function preencherCampo(el: HTMLElement, seletor: string, valor: string): void {
    const campo = el.querySelector(seletor) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    campo.value = valor;
    campo.dispatchEvent(new Event(campo.tagName === 'SELECT' ? 'change' : 'input'));
  }

  it('deve carregar filmes, sessoes e sugestoes e filtrar filmes sem diferenciar acentos', async () => {
    const fixture = TestBed.createComponent(GerenciarComponent);
    fixture.detectChanges();
    responderCargaInicial();

    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.filmes.length).toBe(2);
    expect(comp.sessoes.length).toBe(1);
    expect(comp.sugestoes.length).toBe(1);

    comp.termoBusca = 'mendonca';
    fixture.detectChanges();
    expect(comp.filmesFiltrados.length).toBe(1);
    expect(comp.filmesFiltrados[0].titulo).toBe('Bacurau');
  });

  it('deve validar formulario de filme e enviar POST e PATCH corretamente', async () => {
    const fixture = TestBed.createComponent(GerenciarComponent);
    fixture.detectChanges();
    responderCargaInicial();

    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;
    const btnSubmit = el.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(btnSubmit.disabled).toBe(true);

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(comp.erroFilme).toContain('Preencha todos os campos obrigatórios');

    preencherCampo(el, '#filmeTitulo', 'Cidade de Deus');
    preencherCampo(el, '#filmeDiretor', 'Fernando Meirelles');
    preencherCampo(el, '#filmePais', 'Brasil');
    preencherCampo(el, '#filmeDuracao', '130');
    preencherCampo(el, '#filmeClassificacao', '16');
    preencherCampo(el, '#filmeCategoria', 'THROWBACKS');
    preencherCampo(el, '#filmeDia', '30');
    preencherCampo(el, '#filmeMes', '08');
    preencherCampo(el, '#filmeAno', '2002');
    preencherCampo(el, '#filmeCapa', 'img/capa-sometimes.jpg');
    preencherCampo(el, '#filmeTrailerImg', 'img/trailer-sometimes.jpg');
    preencherCampo(el, '#filmeYoutube', 'ioUE_5wpg_E');
    preencherCampo(el, '#filmeResenha', 'Clássico contemporâneo brasileiro com montagem eletrizante.');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(btnSubmit.disabled).toBe(false);
    form.dispatchEvent(new Event('submit'));

    const reqPost = httpMock.expectOne('http://localhost:3000/filmes');
    expect(reqPost.request.method).toBe('POST');
    expect(reqPost.request.body.titulo).toBe('Cidade de Deus');
    reqPost.flush({ ...reqPost.request.body, id: 'f20' });

    fixture.detectChanges();
    expect(comp.filmes.length).toBe(3);

    comp.editarFilme(comp.filmes[0]);
    fixture.detectChanges();
    await fixture.whenStable();
    await Promise.resolve();
    fixture.detectChanges();

    preencherCampo(el, '#filmeTitulo', 'Sometimes Editado');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(btnSubmit.disabled).toBe(false);
    form.dispatchEvent(new Event('submit'));

    const reqPatch = httpMock.expectOne('http://localhost:3000/filmes/f1');
    expect(reqPatch.request.method).toBe('PATCH');
    expect(reqPatch.request.body.titulo).toBe('Sometimes Editado');
    reqPatch.flush({ ...filmesMock[0], titulo: 'Sometimes Editado' });

    fixture.detectChanges();
    expect(comp.filmes[0].titulo).toBe('Sometimes Editado');
  });

  it('deve gerenciar abas sessoes e sugestoes com POST e DELETE', async () => {
    const fixture = TestBed.createComponent(GerenciarComponent);
    fixture.detectChanges();
    responderCargaInicial();

    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    comp.solicitarExclusaoFilme('f9');
    comp.confirmarExclusaoFilme('f9');
    const reqDelFilme = httpMock.expectOne('http://localhost:3000/filmes/f9');
    expect(reqDelFilme.request.method).toBe('DELETE');
    reqDelFilme.flush({});
    expect(comp.filmes.some((f) => f.id === 'f9')).toBe(false);

    (el.querySelector('#tab-sessoes') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const btnSessao = el.querySelector('#painel-sessoes button[type="submit"]') as HTMLButtonElement;
    expect(btnSessao.disabled).toBe(true);

    preencherCampo(el, '#sessaoFilmeId', 'f1');
    preencherCampo(el, '#sessaoEstado', 'SP');
    preencherCampo(el, '#sessaoCidade', 'São Paulo');
    preencherCampo(el, '#sessaoCinema', 'CineSesc');
    preencherCampo(el, '#sessaoEndereco', 'Rua Augusta, 2075');
    preencherCampo(el, '#sessaoHorario', '20h30');
    preencherCampo(el, '#sessaoFormato', 'Legendado');
    preencherCampo(el, '#sessaoDistancia', '6');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(btnSessao.disabled).toBe(false);
    const formSessao = el.querySelector('#painel-sessoes form') as HTMLFormElement;
    formSessao.dispatchEvent(new Event('submit'));

    const reqPostSessao = httpMock.expectOne('http://localhost:3000/sessoes');
    expect(reqPostSessao.request.method).toBe('POST');
    expect(reqPostSessao.request.body.cinema).toBe('CineSesc');
    reqPostSessao.flush({ ...reqPostSessao.request.body, id: 's99' });

    fixture.detectChanges();
    expect(comp.sessoes.length).toBe(2);

    comp.solicitarExclusaoSessao('s1');
    comp.confirmarExclusaoSessao('s1');
    const reqDelSessao = httpMock.expectOne('http://localhost:3000/sessoes/s1');
    expect(reqDelSessao.request.method).toBe('DELETE');
    reqDelSessao.flush({});
    expect(comp.sessoes.some((s) => s.id === 's1')).toBe(false);

    (el.querySelector('#tab-sugestoes') as HTMLButtonElement).click();
    fixture.detectChanges();
    comp.solicitarExclusaoSugestao('sg1');
    comp.confirmarExclusaoSugestao('sg1');
    const reqDelSug = httpMock.expectOne('http://localhost:3000/sugestoes/sg1');
    expect(reqDelSug.request.method).toBe('DELETE');
    reqDelSug.flush({});
    expect(comp.sugestoes.length).toBe(0);
  });

  it('deve buscar capa HD e atualizar thumb do YouTube ao informar youtubeId', async () => {
    const fixture = TestBed.createComponent(GerenciarComponent);
    fixture.detectChanges();
    responderCargaInicial();

    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    preencherCampo(el, '#filmeTitulo', 'Cidade de Deus');
    preencherCampo(el, '#filmeAno', '2002');
    fixture.detectChanges();

    const botoes = Array.from(el.querySelectorAll('button')) as HTMLButtonElement[];
    const btnBuscarCapa = botoes.find((b) => b.textContent?.includes('Buscar Capa HD'))!;
    expect(btnBuscarCapa).toBeTruthy();
    expect(btnBuscarCapa.disabled).toBe(false);

    btnBuscarCapa.click();

    const reqImdb = httpMock.expectOne((req) =>
      req.url.startsWith('https://v3.sg.media-imdb.com/suggestion/x/')
    );
    expect(reqImdb.request.method).toBe('GET');
    reqImdb.flush({
      d: [
        {
          l: 'Cidade de Deus',
          y: 2002,
          qid: 'movie',
          i: {
            imageUrl: 'https://m.media-amazon.com/images/M/MV5BTEST._V1_.jpg',
            width: 1000,
            height: 1480
          }
        }
      ]
    });

    fixture.detectChanges();
    expect(comp.filmeModelo.capa).toContain('https://m.media-amazon.com/images/M/MV5BTEST');

    preencherCampo(el, '#filmeYoutube', 'ioUE_5wpg_E');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(comp.filmeModelo.trailerImg).toBe(
      'https://i.ytimg.com/vi/ioUE_5wpg_E/maxresdefault.jpg'
    );
  });
});
