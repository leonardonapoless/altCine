import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Sugestao } from '../Sugestao';
import { SugestaoService } from './sugestao.service';

describe('SugestaoService', () => {
  let service: SugestaoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(SugestaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve listar sugestoes via GET /sugestoes', () => {
    const sugestoesMock: Sugestao[] = [
      {
        id: 'sg1',
        texto: 'Mostra de Cinema Novo.',
        dataCriacao: '2026-11-18T14:20:00Z'
      }
    ];

    let resultado: Sugestao[] = [];
    service.getSugestoes().subscribe((lista) => {
      resultado = lista;
    });

    const req = httpMock.expectOne('http://localhost:3000/sugestoes');
    expect(req.request.method).toBe('GET');
    req.flush(sugestoesMock);

    expect(resultado).toEqual(sugestoesMock);
  });

  it('deve enviar sugestao removendo id e preenchendo dataCriacao quando ausente', () => {
    const entrada: Sugestao = {
      id: 'sg-temp',
      texto: 'Mais filmes latino-americanos.',
      dataCriacao: ''
    };

    let salva: Sugestao | undefined;
    service.enviarSugestao(entrada).subscribe((s) => {
      salva = s;
    });

    const req = httpMock.expectOne('http://localhost:3000/sugestoes');
    expect(req.request.method).toBe('POST');
    const corpo = req.request.body as Sugestao;
    expect('id' in (req.request.body as Record<string, unknown>)).toBe(false);
    expect(corpo.texto).toBe('Mais filmes latino-americanos.');
    expect(corpo.dataCriacao.length).toBeGreaterThan(0);

    const resposta: Sugestao = { ...corpo, id: 'sg2' };
    req.flush(resposta);

    expect(salva).toEqual(resposta);
  });

  it('deve excluir sugestao via DELETE /sugestoes/:id', () => {
    let concluiu = false;
    service.excluirSugestao('sg1').subscribe(() => {
      concluiu = true;
    });

    const req = httpMock.expectOne('http://localhost:3000/sugestoes/sg1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(concluiu).toBe(true);
  });
});
