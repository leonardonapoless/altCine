import { TestBed } from '@angular/core/testing';
import { Sessao } from '../Sessao';
import { LocalizacaoService } from './localizacao.service';

describe('LocalizacaoService', () => {
  let service: LocalizacaoService;

  const sessaoBh: Sessao = {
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
    lng: -43.9378
  };

  const sessaoContagem: Sessao = {
    id: 's4',
    filmeId: 'f7',
    estado: 'MG',
    cidade: 'Contagem',
    cinema: 'Cineclub Contagem Centro',
    endereco: 'Av. João César de Oliveira, 1410',
    horario: '20h00',
    formato: 'Nacional - Debate',
    distanciaKm: 18,
    lat: -19.9386,
    lng: -44.0537
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocalizacaoService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deve calcular distancia Haversine real entre coordenadas', () => {
    expect(service.calcularDistanciaKm(-19.9167, -43.9345, -19.9167, -43.9345)).toBe(0);

    const bhContagem = service.calcularDistanciaKm(-19.9167, -43.9345, -19.9386, -44.0537);
    expect(bhContagem).toBeGreaterThan(10);
    expect(bhContagem).toBeLessThan(16);

    const bhSp = service.calcularDistanciaKm(-19.9167, -43.9345, -23.5505, -46.6333);
    expect(bhSp).toBeGreaterThan(470);
    expect(bhSp).toBeLessThan(510);
  });

  it('deve encontrar cidade mais proxima via coordenadas', () => {
    const pertoBh = service.encontrarCidadeMaisProxima(-19.92, -43.94);
    expect(pertoBh.cidade).toBe('Belo Horizonte');
    expect(pertoBh.uf).toBe('MG');

    const pertoSp = service.encontrarCidadeMaisProxima(-23.56, -46.65);
    expect(pertoSp.cidade).toBe('São Paulo');
    expect(pertoSp.uf).toBe('SP');
  });

  it('deve calcular distancia em modo cidade (mesma cidade vs vizinha), GPS e CEP', () => {
    expect(
      service.calcularDistanciaSessao(sessaoBh, { tipo: 'cidade', uf: 'MG', cidade: 'Belo Horizonte' })
    ).toBe(4);

    const distVizinha = service.calcularDistanciaSessao(sessaoContagem, {
      tipo: 'cidade',
      uf: 'MG',
      cidade: 'Belo Horizonte'
    });
    expect(distVizinha).toBeGreaterThan(10);
    expect(distVizinha).toBeLessThan(16);

    const distGps = service.calcularDistanciaSessao(sessaoBh, {
      tipo: 'gps',
      lat: -19.9325,
      lng: -43.9378
    });
    expect(distGps).toBe(0);

    const distCep = service.calcularDistanciaSessao(sessaoBh, {
      tipo: 'cep',
      lat: -19.9367,
      lng: -43.9347,
      rotulo: 'Savassi, Belo Horizonte/MG'
    });
    expect(distCep).toBeGreaterThan(0.2);
    expect(distCep).toBeLessThan(1.5);
  });

  it('deve validar CEP/endereco e resolver via fallback local quando offline ou rede falhar', async () => {
    const vazio = await service.resolverCepOuEndereco('   ');
    expect(vazio.ok).toBe(false);

    const cepCurto = await service.resolverCepOuEndereco('30130');
    expect(cepCurto.ok).toBe(false);
    expect(cepCurto.erro).toContain('8 dígitos');

    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    const cepBh = await service.resolverCepOuEndereco('30130-010');
    expect(cepBh.ok).toBe(true);
    expect(cepBh.origem?.tipo).toBe('cep');
    expect(cepBh.origem && 'cidade' in cepBh.origem ? cepBh.origem.cidade : '').toBe('Belo Horizonte');

    const bairroSp = await service.resolverCepOuEndereco('Consolação, SP');
    expect(bairroSp.ok).toBe(true);
    expect(bairroSp.origem?.tipo).toBe('cep');
    expect(bairroSp.origem && 'cidade' in bairroSp.origem ? bairroSp.origem.cidade : '').toBe('São Paulo');
  });

  it('deve resolver CEP via ViaCEP + Nominatim quando online', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('viacep.com.br')) {
        return new Response(
          JSON.stringify({
            logradouro: 'Rua da Consolação',
            bairro: 'Consolação',
            localidade: 'São Paulo',
            uf: 'SP'
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify([
          {
            lat: '-23.5558',
            lon: '-46.6590',
            display_name: 'Rua da Consolação, São Paulo',
            address: { suburb: 'Consolação', city: 'São Paulo' }
          }
        ]),
        { status: 200 }
      );
    });

    const res = await service.resolverCepOuEndereco('01301-100');
    expect(fetchMock).toHaveBeenCalled();
    expect(res.ok).toBe(true);
    expect(res.fonte).toBe('viacep');
    expect(res.origem?.tipo).toBe('cep');
    if (res.origem?.tipo === 'cep') {
      expect(res.origem.lat).toBeCloseTo(-23.5558, 3);
      expect(res.origem.lng).toBeCloseTo(-46.659, 3);
      expect(res.origem.cidade).toBe('São Paulo');
    }
  });

  it('deve montar link de mapa, embed, rotas com origem, site do cinema e ingressos com fallback', () => {
    const url = service.linkMapaSessao(sessaoBh);
    expect(url).toContain('https://www.google.com/maps/search/?api=1&query=');
    expect(url).toContain('UNA%20Cine%20Belas%20Artes');
    expect(url).toContain('Belo%20Horizonte');

    const coord = service.coordenadaSessao(sessaoBh);
    expect(coord).toEqual({ lat: -19.9325, lng: -43.9378 });

    const embedUrl = service.urlEmbedMapaSessao(sessaoBh);
    expect(embedUrl).toContain('https://maps.google.com/maps?q=');
    expect(embedUrl).toContain('-19.9325');
    expect(embedUrl).toContain('output=embed');

    const rotaUrl = service.linkRotasMapaSessao(sessaoBh, {
      tipo: 'cep',
      lat: -19.9367,
      lng: -43.9347,
      rotulo: 'Savassi'
    });
    expect(rotaUrl).toContain('https://www.google.com/maps/dir/?api=1&destination=');
    expect(rotaUrl).toContain('origin=-19.9367%2C-43.9347');

    const sessaoComLinks: Sessao = {
      ...sessaoBh,
      siteCinema: 'https://www.belasartesbh.com.br/',
      linkIngresso: 'https://www.veloxtickets.com/'
    };
    expect(service.linkSiteCinema(sessaoComLinks)).toBe('https://www.belasartesbh.com.br/');
    expect(service.linkIngressoSessao(sessaoComLinks, 'O Farol')).toBe('https://www.veloxtickets.com/');

    expect(service.linkSiteCinema(sessaoContagem)).toContain('https://www.google.com/search?q=');
    expect(service.linkSiteCinema(sessaoContagem)).toContain('Cineclub%20Contagem%20Centro');
    expect(service.linkIngressoSessao(sessaoContagem, 'Marte Um')).toContain('https://www.ingresso.com/busca?q=');
    expect(service.linkIngressoSessao(sessaoContagem, 'Marte Um')).toContain('Marte%20Um');
  });
});
