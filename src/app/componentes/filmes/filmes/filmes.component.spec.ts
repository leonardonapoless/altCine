import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Filme } from '../../../Filme';
import { Sessao } from '../../../Sessao';
import { LocalizacaoService } from '../../../servicos/localizacao.service';
import { FilmesComponent } from './filmes.component';

describe('FilmesComponent', () => {
  let httpMock: HttpTestingController;
  let localizacaoService: LocalizacaoService;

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
      resenha: 'Resenha f1'
    },
    {
      id: 'f7',
      titulo: 'Marte Um',
      categoria: 'NACIONAL',
      dataDia: '25',
      dataMes: '08',
      dataAno: '2022',
      capa: 'img/capa-sometimes.jpg',
      trailerImg: 'img/trailer-sometimes.jpg',
      resenha: 'Resenha f7'
    }
  ];

  const sessoesMock: Sessao[] = [
    {
      id: 's1',
      filmeId: 'f1',
      estado: 'MG',
      cidade: 'Belo Horizonte',
      cinema: 'UNA Cine Belas Artes',
      endereco: 'Rua Gonçalves Dias, 1581 - Lourdes',
      horario: '19h30',
      formato: 'Legendado',
      distanciaKm: 4,
      lat: -19.9325,
      lng: -43.9378,
      siteCinema: 'https://www.belasartesbh.com.br/',
      linkIngresso: 'https://www.veloxtickets.com/',
      ingressoGratuito: false
    },
    {
      id: 's2',
      filmeId: 'f1',
      estado: 'MG',
      cidade: 'Belo Horizonte',
      cinema: 'Cine Humberto Mauro',
      endereco: 'Av. Afonso Pena, 1537 - Centro',
      horario: '18h15',
      formato: 'Mostra Especial',
      distanciaKm: 6,
      lat: -19.9245,
      lng: -43.9346,
      siteCinema: 'https://fcs.mg.gov.br/',
      linkIngresso: 'https://site.bileto.sympla.com.br/cinehumbertomauro/',
      ingressoGratuito: true
    },
    {
      id: 's4',
      filmeId: 'f7',
      estado: 'MG',
      cidade: 'Contagem',
      cinema: 'Cineclub Contagem Centro',
      endereco: 'Av. João César de Oliveira, 1410',
      horario: '20h00',
      formato: 'Nacional',
      distanciaKm: 18,
      lat: -19.9386,
      lng: -44.0537,
      siteCinema: 'https://portal.contagem.mg.gov.br/cultura',
      linkIngresso: 'https://www.sympla.com.br/eventos/contagem-mg/cinema',
      ingressoGratuito: false
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmesComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    localizacaoService = TestBed.inject(LocalizacaoService);
  });

  afterEach(() => {
    httpMock.verify();
    vi.restoreAllMocks();
  });

  it('deve filtrar por filme ativo vs todos em cartaz, renderizar mapa multi-pin e verificar outras salas no raio', async () => {
    const fixture = TestBed.createComponent(FilmesComponent);
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/filmes').flush(filmesMock);
    httpMock.expectOne('http://localhost:3000/sessoes').flush(sessoesMock);
    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    const kendallInicial = el.querySelector('img[src="img/assets/sessao-indisponivel.jpeg"].rosto-triste');
    expect(kendallInicial).toBeTruthy();
    expect(el.textContent).not.toContain('35MM');
    expect(el.textContent).not.toContain('FRAME 00');

    comp.aoMudarEstado('MG - Minas Gerais');
    comp.aoMudarCidade('Belo Horizonte');
    comp.aoMudarRaio('25 km');
    fixture.detectChanges();

    expect(comp.sessoesEncontradas.length).toBe(2);
    expect(comp.gruposConfirmados.length).toBe(2);
    expect(comp.salasOutrasExibicoes.length).toBe(1);
    expect(comp.salasOutrasExibicoes[0].cinema).toBe('Cineclub Contagem Centro');

    expect(el.querySelector('app-mapa-cinemas canvas.mapa-canvas')).toBeTruthy();
    expect(el.querySelectorAll('app-mapa-cinemas button.mapa-pin-marcador').length).toBe(2);
    expect(el.querySelectorAll('svg').length).toBe(0);
    expect(el.textContent).toContain('Comprar ingresso');
    expect(el.textContent).toContain('Site do cinema');
    expect(el.textContent).toContain('Traçar rota');

    comp.definirEscopoFilme('todos');
    fixture.detectChanges();

    expect(comp.sessoesEncontradas.length).toBe(3);
    expect(comp.gruposConfirmados.length).toBe(3);
    expect(el.querySelectorAll('app-mapa-cinemas button.mapa-pin-marcador').length).toBe(3);

    const contagem = comp.sessoesEncontradas.find((s) => s.id === 's4');
    expect(contagem).toBeTruthy();
    if (contagem) {
      comp.selecionarSessaoMapa(contagem);
      fixture.detectChanges();
      expect(comp.sessaoSelecionada?.cinema).toBe('Cineclub Contagem Centro');
    }

    comp.aoMudarRaio('5 km');
    fixture.detectChanges();
    expect(comp.sessoesEncontradas.length).toBe(1);
    expect(comp.salasOutrasExibicoes.length).toBe(0);
    expect(el.textContent).not.toContain('Cineclub Contagem Centro');

    comp.aoTrocarFilme('f7');
    comp.aoMudarRaio('25 km');
    fixture.detectChanges();
    expect(comp.filmePrincipal.id).toBe('f7');
    expect(comp.sessoesEncontradas.length).toBe(1);
    expect(comp.sessoesEncontradas[0].cinema).toBe('Cineclub Contagem Centro');

    comp.aoMudarEstado('AC - Acre');
    comp.aoMudarCidade('Rio Branco');
    fixture.detectChanges();

    expect(comp.sessoesEncontradas.length).toBe(0);
    expect(el.querySelector('img[src="img/assets/sessao-indisponivel.jpeg"].rosto-triste')).toBeTruthy();
    expect(el.textContent).not.toContain('35MM');
    expect(el.textContent).not.toContain('FRAME 00');
    expect(el.textContent).toContain('Rio Branco');
  });

  it('deve resolver CEP/endereco para origem e calcular distancia Haversine no mapa', async () => {
    vi.spyOn(localizacaoService, 'resolverCepOuEndereco').mockResolvedValue({
      ok: true,
      fonte: 'local',
      origem: {
        tipo: 'cep',
        lat: -19.9325,
        lng: -43.9378,
        rotulo: 'CEP 30130-010 — Lourdes, Belo Horizonte/MG',
        cidade: 'Belo Horizonte',
        estado: 'MG - Minas Gerais',
        cep: '30130-010'
      }
    });

    const fixture = TestBed.createComponent(FilmesComponent);
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/filmes').flush(filmesMock);
    httpMock.expectOne('http://localhost:3000/sessoes').flush(sessoesMock);
    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.termoCepEndereco = '30130-010';
    await comp.buscarPorCepOuEndereco();
    fixture.detectChanges();

    expect(comp.origemCep?.cep).toBe('30130-010');
    expect(comp.estado).toBe('MG - Minas Gerais');
    expect(comp.cidade).toBe('Belo Horizonte');
    expect(comp.sessoesEncontradas[0].distanciaKm).toBe(0);
    expect(comp.sessoesEncontradas[0].distanciaTexto).toBe('< 1 km');

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mapa-origem-marcador')?.textContent).toContain('30130-010');
  });

  it('deve usar geolocalizacao GPS para preencher cidade mais proxima e calcular distancias', async () => {
    vi.spyOn(localizacaoService, 'obterLocalizacaoAtual').mockResolvedValue({
      lat: -19.9325,
      lng: -43.9378
    });

    const fixture = TestBed.createComponent(FilmesComponent);
    fixture.detectChanges();

    httpMock.expectOne('http://localhost:3000/filmes').flush(filmesMock);
    httpMock.expectOne('http://localhost:3000/sessoes').flush(sessoesMock);
    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    await comp.usarMinhaLocalizacao();
    fixture.detectChanges();

    expect(comp.usandoGps).toBe(true);
    expect(comp.estado).toBe('MG - Minas Gerais');
    expect(comp.cidade).toBe('Belo Horizonte');
    expect(comp.sessoesEncontradas[0].distanciaKm).toBe(0);
    expect(comp.sessoesEncontradas[0].distanciaTexto).toBe('< 1 km');
  });
});
