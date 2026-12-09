import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CinemaPinGrupo } from '../filmes.types';
import { MapaCinemasComponent } from './mapa-cinemas.component';

describe('MapaCinemasComponent', () => {
  const gruposMock: CinemaPinGrupo[] = [
    {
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
    },
    {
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
      titulosResumo: 'Sometimes I Think About Dying',
      sessoes: [
        {
          id: 's2',
          filmeId: 'f1',
          tituloFilme: 'Sometimes I Think About Dying',
          cinema: 'Cine Humberto Mauro',
          endereco: 'Av. Afonso Pena, 1537 - Centro',
          cidade: 'Belo Horizonte',
          estado: 'MG',
          horario: '18h15',
          formato: 'Mostra Especial',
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
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapaCinemasComponent],
      providers: [provideRouter([]), provideHttpClient()]
    }).compileComponents();
  });

  it('deve renderizar todos os pinos simultaneamente sem svg ou img e emitir selecao ao clicar', () => {
    const fixture = TestBed.createComponent(MapaCinemasComponent);
    fixture.componentRef.setInput('grupos', gruposMock);
    fixture.componentRef.setInput('cinemaSelecionadoId', 'una-belo-horizonte');
    fixture.componentRef.setInput('origem', {
      tipo: 'cep',
      lat: -19.9367,
      lng: -43.9347,
      rotulo: 'Savassi',
      cep: '30130-010'
    });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('svg').length).toBe(0);
    expect(el.querySelectorAll('img').length).toBe(0);
    expect(el.querySelector('canvas.mapa-canvas')).toBeTruthy();

    const pinos = el.querySelectorAll('button.mapa-pin-marcador');
    expect(pinos.length).toBe(2);
    expect(el.querySelector('.mapa-origem-marcador')?.textContent).toContain('30130-010');

    const emitSpy = vi.spyOn(fixture.componentInstance.selecionarCinema, 'emit');
    (pinos[1] as HTMLButtonElement).click();
    expect(emitSpy).toHaveBeenCalledWith('humberto-belo-horizonte');
  });

  it('deve ajustar zoom pelos botoes de aproximar e afastar', () => {
    const fixture = TestBed.createComponent(MapaCinemasComponent);
    fixture.componentRef.setInput('grupos', gruposMock);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    const zoomAntes = comp.zoom();
    comp.aproximar();
    expect(comp.zoom()).toBe(zoomAntes + 1);
    comp.afastar();
    expect(comp.zoom()).toBe(zoomAntes);
  });
});
