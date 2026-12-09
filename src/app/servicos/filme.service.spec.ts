import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Filme } from '../Filme';
import { Sessao } from '../Sessao';
import { FilmeService } from './filme.service';

describe('FilmeService', () => {
  let service: FilmeService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(FilmeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve listar todos os filmes via GET /filmes', () => {
    const filmesMock: Filme[] = [
      {
        id: 'f1',
        titulo: 'Sometimes I Think About Dying',
        categoria: 'INTERNACIONAL',
        dataDia: '23',
        dataMes: '05',
        dataAno: '2024',
        capa: 'img/capa-sometimes.jpg',
        trailerImg: 'img/trailer-sometimes.jpg',
        resenha: 'Resenha teste.'
      }
    ];

    let resultado: Filme[] = [];
    service.getFilmes().subscribe((filmes) => {
      resultado = filmes;
    });

    const req = httpMock.expectOne('http://localhost:3000/filmes');
    expect(req.request.method).toBe('GET');
    req.flush(filmesMock);

    expect(resultado).toEqual(filmesMock);
  });

  it('deve buscar filme por id codificado na URL via GET /filmes/:id', () => {
    const filmeMock: Filme = {
      id: 'f1',
      titulo: 'Sometimes I Think About Dying',
      categoria: 'INTERNACIONAL',
      dataDia: '23',
      dataMes: '05',
      dataAno: '2024',
      capa: 'img/capa-sometimes.jpg',
      trailerImg: 'img/trailer-sometimes.jpg',
      resenha: 'Resenha teste.'
    };

    let resultado: Filme | undefined;
    service.getFilmeById('f1').subscribe((filme) => {
      resultado = filme;
    });

    const req = httpMock.expectOne('http://localhost:3000/filmes/f1');
    expect(req.request.method).toBe('GET');
    req.flush(filmeMock);

    expect(resultado).toEqual(filmeMock);
  });

  it('deve propagar erro HTTP quando filme nao existe em GET /filmes/:id', () => {
    let statusErro = 0;
    service.getFilmeById('f999').subscribe({
      error: (erro) => {
        statusErro = erro.status;
      }
    });

    const req = httpMock.expectOne('http://localhost:3000/filmes/f999');
    req.flush('Not Found', { status: 404, statusText: 'Not Found' });

    expect(statusErro).toBe(404);
  });

  it('deve listar todas as sessoes via GET /sessoes', () => {
    const sessoesMock: Sessao[] = [
      {
        id: 's1',
        filmeId: 'f1',
        estado: 'MG',
        cidade: 'Belo Horizonte',
        cinema: 'UNA Cine Belas Artes',
        endereco: 'Rua Goncalves Dias, 1581',
        horario: '19h30',
        formato: 'Legendado',
        distanciaKm: 4
      }
    ];

    let resultado: Sessao[] = [];
    service.getSessoes().subscribe((sessoes) => {
      resultado = sessoes;
    });

    const req = httpMock.expectOne('http://localhost:3000/sessoes');
    expect(req.request.method).toBe('GET');
    req.flush(sessoesMock);

    expect(resultado).toEqual(sessoesMock);
  });

  it('deve filtrar sessoes por filmeId via GET /sessoes?filmeId=...', () => {
    let resultado: Sessao[] = [];
    service.getSessoesPorFilme('f1').subscribe((sessoes) => {
      resultado = sessoes;
    });

    const req = httpMock.expectOne(
      (r) => r.url === 'http://localhost:3000/sessoes' && r.params.get('filmeId') === 'f1'
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);

    expect(resultado).toEqual([]);
  });

  it('deve incluir filme removendo id via POST /filmes sem mutar objeto original', () => {
    const entrada: Filme = {
      id: 'temp-f',
      titulo: 'Novo Filme',
      categoria: 'NACIONAL',
      dataDia: '10',
      dataMes: '10',
      dataAno: '2026',
      capa: 'img/capa.jpg',
      trailerImg: 'img/trailer.jpg',
      resenha: 'Resenha nova.'
    };

    let salvo: Filme | undefined;
    service.incluirFilme(entrada).subscribe((f) => {
      salvo = f;
    });

    const req = httpMock.expectOne('http://localhost:3000/filmes');
    expect(req.request.method).toBe('POST');
    expect('id' in (req.request.body as Record<string, unknown>)).toBe(false);
    expect(entrada.id).toBe('temp-f');

    const resposta: Filme = { ...entrada, id: 'f20' };
    req.flush(resposta);

    expect(salvo).toEqual(resposta);
  });

  it('deve atualizar filme parcialmente via PATCH /filmes/:id', () => {
    const atualizado: Filme = {
      id: 'f1',
      titulo: 'Titulo Atualizado',
      categoria: 'INTERNACIONAL',
      dataDia: '23',
      dataMes: '05',
      dataAno: '2024',
      capa: 'img/capa-sometimes.jpg',
      trailerImg: 'img/trailer-sometimes.jpg',
      resenha: 'Resenha atualizada.'
    };

    let resposta: Filme | undefined;
    service.atualizarFilme('f1', { titulo: 'Titulo Atualizado' }).subscribe((f) => {
      resposta = f;
    });

    const req = httpMock.expectOne('http://localhost:3000/filmes/f1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ titulo: 'Titulo Atualizado' });
    req.flush(atualizado);

    expect(resposta).toEqual(atualizado);
  });

  it('deve excluir filme via DELETE /filmes/:id', () => {
    let concluiu = false;
    service.excluirFilme('f1').subscribe(() => {
      concluiu = true;
    });

    const req = httpMock.expectOne('http://localhost:3000/filmes/f1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(concluiu).toBe(true);
  });

  it('deve incluir sessao removendo id via POST /sessoes sem mutar objeto original', () => {
    const entrada: Omit<Sessao, 'id'> & { id?: string } = {
      id: 'temp-s',
      filmeId: 'f1',
      estado: 'MG',
      cidade: 'Belo Horizonte',
      cinema: 'Cine Humberto Mauro',
      endereco: 'Av. Afonso Pena, 1537',
      horario: '20h00',
      formato: 'Legendado',
      distanciaKm: 5
    };

    let salva: Sessao | undefined;
    service.incluirSessao(entrada).subscribe((s) => {
      salva = s;
    });

    const req = httpMock.expectOne('http://localhost:3000/sessoes');
    expect(req.request.method).toBe('POST');
    expect('id' in (req.request.body as Record<string, unknown>)).toBe(false);
    expect(entrada.id).toBe('temp-s');

    const resposta: Sessao = { ...(entrada as Sessao), id: 's24' };
    req.flush(resposta);

    expect(salva).toEqual(resposta);
  });

  it('deve atualizar sessao parcialmente via PATCH /sessoes/:id', () => {
    const atualizada: Sessao = {
      id: 's1',
      filmeId: 'f1',
      estado: 'MG',
      cidade: 'Belo Horizonte',
      cinema: 'UNA Cine Belas Artes',
      endereco: 'Rua Goncalves Dias, 1581',
      horario: '21h00',
      formato: 'Legendado',
      distanciaKm: 4
    };

    let resposta: Sessao | undefined;
    service.atualizarSessao('s1', { horario: '21h00' }).subscribe((s) => {
      resposta = s;
    });

    const req = httpMock.expectOne('http://localhost:3000/sessoes/s1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ horario: '21h00' });
    req.flush(atualizada);

    expect(resposta).toEqual(atualizada);
  });

  it('deve excluir sessao via DELETE /sessoes/:id', () => {
    let concluiu = false;
    service.excluirSessao('s1').subscribe(() => {
      concluiu = true;
    });

    const req = httpMock.expectOne('http://localhost:3000/sessoes/s1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(concluiu).toBe(true);
  });

  it('deve montar URL de miniatura YouTube em maxresdefault', () => {
    expect(service.urlThumbYoutube('Hyag7lR8CPA')).toBe(
      'https://i.ytimg.com/vi/Hyag7lR8CPA/maxresdefault.jpg'
    );
    expect(service.urlThumbYoutube('')).toBe('img/trailer-sometimes.jpg');
  });

  it('deve buscar capa HD na API de sugestoes IMDb e limitar para UX1200 quando > 1200px', () => {
    let capaEncontrada: string | null = null;
    service.buscarCapaHD('Aftersun', '2022').subscribe((url) => {
      capaEncontrada = url;
    });

    const req = httpMock.expectOne(
      'https://v3.sg.media-imdb.com/suggestion/x/aftersun.json'
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      d: [
        {
          id: 'tt19770238',
          l: 'Aftersun',
          qid: 'movie',
          y: 2022,
          i: {
            imageUrl: 'https://m.media-amazon.com/images/M/abc._V1_.jpg',
            width: 1382,
            height: 2047
          }
        }
      ]
    });

    expect(capaEncontrada).toBe('https://m.media-amazon.com/images/M/abc._V1_FMjpg_UX1200_.jpg');
  });
});
