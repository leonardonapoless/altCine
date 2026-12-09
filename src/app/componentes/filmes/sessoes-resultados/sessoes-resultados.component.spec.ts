import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CinemaPinGrupo } from '../filmes.types';
import { SessoesResultadosComponent } from './sessoes-resultados.component';

describe('SessoesResultadosComponent', () => {
  const confirmado: CinemaPinGrupo = {
    id: 'una-belo-horizonte',
    cinema: 'UNA Cine Belas Artes',
    endereco: 'Rua Gonçalves Dias, 1581 - Lourdes',
    bairro: 'Lourdes',
    cidade: 'Belo Horizonte',
    estado: 'MG',
    lat: -19.9325,
    lng: -43.9378,
    distanciaKm: 4,
    distanciaTexto: '4 km',
    siteCinema: 'https://www.belasartesbh.com.br/',
    mapaUrl: 'https://www.google.com/maps/search/?api=1&query=UNA',
    rotaUrl: 'https://www.google.com/maps/dir/?api=1&destination=UNA',
    titulosResumo: 'Sometimes I Think About Dying',
    sessoes: [
      {
        id: 's1',
        filmeId: 'f1',
        tituloFilme: 'Sometimes I Think About Dying',
        cinema: 'UNA Cine Belas Artes',
        endereco: 'Rua Gonçalves Dias, 1581 - Lourdes',
        cidade: 'Belo Horizonte',
        estado: 'MG',
        horario: '19h30',
        formato: 'Legendado',
        distanciaKm: 4,
        distanciaTexto: '4 km',
        lat: -19.9325,
        lng: -43.9378,
        mapaUrl: 'https://www.google.com/maps/search/?api=1&query=UNA',
        rotaUrl: 'https://www.google.com/maps/dir/?api=1&destination=UNA',
        siteCinema: 'https://www.belasartesbh.com.br/',
        linkIngresso: 'https://www.veloxtickets.com/',
        ingressoGratuito: false
      }
    ]
  };

  const outraSala: CinemaPinGrupo = {
    id: 'humberto-belo-horizonte',
    cinema: 'Cine Humberto Mauro',
    endereco: 'Av. Afonso Pena, 1537 - Centro',
    bairro: 'Centro',
    cidade: 'Belo Horizonte',
    estado: 'MG',
    lat: -19.9245,
    lng: -43.9346,
    distanciaKm: 6,
    distanciaTexto: '6 km',
    siteCinema: 'https://fcs.mg.gov.br/',
    mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Humberto',
    rotaUrl: 'https://www.google.com/maps/dir/?api=1&destination=Humberto',
    titulosResumo: 'Marte Um',
    sessoes: [
      {
        id: 's27',
        filmeId: 'f7',
        tituloFilme: 'Marte Um',
        cinema: 'Cine Humberto Mauro',
        endereco: 'Av. Afonso Pena, 1537 - Centro',
        cidade: 'Belo Horizonte',
        estado: 'MG',
        horario: '19h10',
        formato: 'Nacional - Debate',
        distanciaKm: 6,
        distanciaTexto: '6 km',
        lat: -19.9245,
        lng: -43.9346,
        mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Humberto',
        rotaUrl: 'https://www.google.com/maps/dir/?api=1&destination=Humberto',
        siteCinema: 'https://fcs.mg.gov.br/',
        linkIngresso: 'https://site.bileto.sympla.com.br/cinehumbertomauro/',
        ingressoGratuito: true
      }
    ]
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessoesResultadosComponent],
      providers: [provideRouter([]), provideHttpClient()]
    }).compileComponents();
  });

  it('deve renderizar cinemas confirmados, verificacao regional de outras salas e sincronizar com mapa', () => {
    const fixture = TestBed.createComponent(SessoesResultadosComponent);
    fixture.componentRef.setInput('gruposConfirmados', [confirmado]);
    fixture.componentRef.setInput('salasOutrasExibicoes', [outraSala]);
    fixture.componentRef.setInput('cinemaSelecionadoId', 'una-belo-horizonte');
    fixture.componentRef.setInput('escopoFilme', 'ativo');
    fixture.componentRef.setInput('resumoRegiao', 'Belo Horizonte/MG');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('UNA Cine Belas Artes');
    expect(el.textContent).toContain('Comprar ingresso');
    expect(el.textContent).toContain('Site do cinema');
    expect(el.textContent).toContain('Traçar rota');
    expect(el.textContent).toContain('Cine Humberto Mauro');
    expect(el.textContent).toContain('Marte Um');

    const trocarSpy = vi.spyOn(fixture.componentInstance.trocarFilme, 'emit');
    const btnTrocar = el.querySelector('.btn-trocar-filme-inline') as HTMLButtonElement;
    btnTrocar.click();
    expect(trocarSpy).toHaveBeenCalledWith('f7');
  });
});
