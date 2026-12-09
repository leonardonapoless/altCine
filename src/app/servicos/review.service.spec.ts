import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Review } from '../Review';
import { ReviewService } from './review.service';

describe('ReviewService', () => {
  let service: ReviewService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ReviewService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve listar todas as reviews via GET /reviews', () => {
    const reviewsMock: Review[] = [
      {
        id: 'r1',
        filmeId: 'f1',
        usuarioId: 'u1',
        autorHandle: '@cinefilo_bh',
        autorNome: 'Lucas Andrade',
        avatar: 'img/assets/boy.svg',
        tituloFilme: 'Sometimes I Think About Dying',
        data: '23/05/2024',
        nota: 5,
        texto: 'Excelente atmosfera.'
      }
    ];

    let resultado: Review[] = [];
    service.getReviews().subscribe((reviews) => {
      resultado = reviews;
    });

    const req = httpMock.expectOne('http://localhost:3000/reviews');
    expect(req.request.method).toBe('GET');
    req.flush(reviewsMock);

    expect(resultado).toEqual(reviewsMock);
  });

  it('deve filtrar reviews por filmeId via GET /reviews?filmeId=...', () => {
    let resultado: Review[] = [];
    service.getReviewsPorFilme('f7').subscribe((reviews) => {
      resultado = reviews;
    });

    const req = httpMock.expectOne(
      (r) => r.url === 'http://localhost:3000/reviews' && r.params.get('filmeId') === 'f7'
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);

    expect(resultado).toEqual([]);
  });

  it('deve filtrar reviews por usuarioId via GET /reviews?usuarioId=...', () => {
    let resultado: Review[] = [];
    service.getReviewsPorUsuario('u1').subscribe((reviews) => {
      resultado = reviews;
    });

    const req = httpMock.expectOne(
      (r) => r.url === 'http://localhost:3000/reviews' && r.params.get('usuarioId') === 'u1'
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);

    expect(resultado).toEqual([]);
  });

  it('deve atualizar review parcialmente via PATCH /reviews/:id', () => {
    const atualizada: Review = {
      id: 'r1',
      filmeId: 'f1',
      usuarioId: 'u1',
      autorHandle: '@cinefilo_bh',
      autorNome: 'Lucas Andrade',
      avatar: 'img/assets/boy.svg',
      tituloFilme: 'Sometimes I Think About Dying',
      data: '23/05/2024',
      nota: 4,
      texto: 'Texto revisado.'
    };

    let resposta: Review | undefined;
    service.atualizarReview('r1', { nota: 4, texto: 'Texto revisado.' }).subscribe((r) => {
      resposta = r;
    });

    const req = httpMock.expectOne('http://localhost:3000/reviews/r1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ nota: 4, texto: 'Texto revisado.' });
    req.flush(atualizada);

    expect(resposta).toEqual(atualizada);
  });

  it('deve remover id antes de enviar POST /reviews sem mutar objeto original', () => {
    const entrada: Review = {
      id: 'temp-id',
      filmeId: 'f1',
      usuarioId: 'u1',
      autorHandle: '@cinefilo_bh',
      autorNome: 'Lucas Andrade',
      avatar: 'img/assets/boy.svg',
      tituloFilme: 'Sometimes I Think About Dying',
      data: '21/11/2026',
      nota: 4,
      texto: 'Critica objetiva.'
    };

    let salva: Review | undefined;
    service.incluirReview(entrada).subscribe((review) => {
      salva = review;
    });

    const req = httpMock.expectOne('http://localhost:3000/reviews');
    expect(req.request.method).toBe('POST');
    expect('id' in (req.request.body as Record<string, unknown>)).toBe(false);
    expect(entrada.id).toBe('temp-id');

    const resposta: Review = { ...entrada, id: 'r4' };
    req.flush(resposta);

    expect(salva).toEqual(resposta);
  });

  it('deve excluir review por id via DELETE /reviews/:id', () => {
    let concluiu = false;
    service.excluirReview('r1').subscribe(() => {
      concluiu = true;
    });

    const req = httpMock.expectOne('http://localhost:3000/reviews/r1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(concluiu).toBe(true);
  });
});
