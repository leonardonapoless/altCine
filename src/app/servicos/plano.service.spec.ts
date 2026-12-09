import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Plano } from '../Plano';
import { PlanoService } from './plano.service';

describe('PlanoService', () => {
  let service: PlanoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(PlanoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve carregar planos via GET /planos e ordenar por ordem crescente', () => {
    const planosDesordenados: Plano[] = [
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
        beneficios: [{ texto: 'Tudo do plano Apreciador', incluido: true }]
      },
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
        beneficios: [{ texto: 'Noticias da semana', incluido: true }]
      },
      {
        id: 'apreciador',
        nome: 'Apreciador',
        preco: 'R$ 24,90',
        ordem: 2,
        classeCard: 'plano-apreciador',
        classeFundo: 'plano-apreciador-fundo',
        classeAltura: 'altura-apreciador',
        fonteMedula: false,
        precoContorno: true,
        bordaTopoTitulo: false,
        semMarcadores: false,
        beneficios: [{ texto: 'Sem anuncios', incluido: true }]
      }
    ];

    let resultado: Plano[] = [];
    service.getPlanos().subscribe((planos) => {
      resultado = planos;
    });

    const req = httpMock.expectOne('http://localhost:3000/planos');
    expect(req.request.method).toBe('GET');
    req.flush(planosDesordenados);

    expect(resultado.map((p) => p.id)).toEqual(['normie', 'apreciador', 'cinefilo']);
  });

  it('deve retornar lista vazia quando backend retorna array vazio', () => {
    let resultado: Plano[] = [];
    service.getPlanos().subscribe((planos) => {
      resultado = planos;
    });

    const req = httpMock.expectOne('http://localhost:3000/planos');
    req.flush([]);

    expect(resultado).toEqual([]);
  });
});
