import { Injectable } from '@angular/core';
import { Sessao } from '../Sessao';

export interface Coordenada {
  lat: number;
  lng: number;
}

export interface CidadeReferencia {
  uf: string;
  estadoLabel: string;
  cidade: string;
  lat: number;
  lng: number;
}

export type OrigemLocalizacao =
  | { tipo: 'gps'; lat: number; lng: number; rotulo?: string }
  | {
      tipo: 'cep';
      lat: number;
      lng: number;
      rotulo: string;
      cidade?: string;
      estado?: string;
      cep?: string;
    }
  | { tipo: 'cidade'; uf: string; cidade: string; rotulo?: string }
  | null;

export type OrigemBusca = OrigemLocalizacao;

export interface ResultadoCepEndereco {
  ok: boolean;
  origem?: Exclude<OrigemLocalizacao, null>;
  erro?: string;
  fonte?: 'local' | 'viacep' | 'nominatim';
}

interface BairroReferencia {
  chaves: string[];
  uf: string;
  cidade: string;
  rotulo: string;
  lat: number;
  lng: number;
}

interface FaixaCepReferencia {
  inicio: number;
  fim: number;
  uf: string;
  cidade: string;
  rotulo: string;
  lat: number;
  lng: number;
}

@Injectable({
  providedIn: 'root'
})
export class LocalizacaoService {
  private readonly raioTerraKm = 6371;

  readonly cidadesReferencia: CidadeReferencia[] = [
    { uf: 'AC', estadoLabel: 'AC - Acre', cidade: 'Rio Branco', lat: -9.9754, lng: -67.8249 },
    { uf: 'AL', estadoLabel: 'AL - Alagoas', cidade: 'Maceió', lat: -9.6498, lng: -35.7089 },
    { uf: 'AP', estadoLabel: 'AP - Amapá', cidade: 'Macapá', lat: 0.0349, lng: -51.0694 },
    { uf: 'AM', estadoLabel: 'AM - Amazonas', cidade: 'Manaus', lat: -3.119, lng: -60.0217 },
    { uf: 'BA', estadoLabel: 'BA - Bahia', cidade: 'Salvador', lat: -12.9714, lng: -38.5014 },
    { uf: 'CE', estadoLabel: 'CE - Ceará', cidade: 'Fortaleza', lat: -3.7172, lng: -38.5433 },
    { uf: 'DF', estadoLabel: 'DF - Distrito Federal', cidade: 'Brasília', lat: -15.7975, lng: -47.8919 },
    { uf: 'ES', estadoLabel: 'ES - Espírito Santo', cidade: 'Vitória', lat: -20.3155, lng: -40.3128 },
    { uf: 'GO', estadoLabel: 'GO - Goiás', cidade: 'Goiânia', lat: -16.6869, lng: -49.2648 },
    { uf: 'MA', estadoLabel: 'MA - Maranhão', cidade: 'São Luís', lat: -2.5307, lng: -44.3068 },
    { uf: 'MT', estadoLabel: 'MT - Mato Grosso', cidade: 'Cuiabá', lat: -15.6014, lng: -56.0979 },
    { uf: 'MS', estadoLabel: 'MS - Mato Grosso do Sul', cidade: 'Campo Grande', lat: -20.4697, lng: -54.6201 },
    { uf: 'MG', estadoLabel: 'MG - Minas Gerais', cidade: 'Belo Horizonte', lat: -19.9167, lng: -43.9345 },
    { uf: 'MG', estadoLabel: 'MG - Minas Gerais', cidade: 'Contagem', lat: -19.9321, lng: -44.0539 },
    { uf: 'MG', estadoLabel: 'MG - Minas Gerais', cidade: 'Betim', lat: -19.9678, lng: -44.1983 },
    { uf: 'MG', estadoLabel: 'MG - Minas Gerais', cidade: 'Nova Lima', lat: -19.9858, lng: -43.8467 },
    { uf: 'MG', estadoLabel: 'MG - Minas Gerais', cidade: 'Ouro Preto', lat: -20.3856, lng: -43.5035 },
    { uf: 'MG', estadoLabel: 'MG - Minas Gerais', cidade: 'Uberlândia', lat: -18.9186, lng: -48.2772 },
    { uf: 'MG', estadoLabel: 'MG - Minas Gerais', cidade: 'Juiz de Fora', lat: -21.7642, lng: -43.3503 },
    { uf: 'PA', estadoLabel: 'PA - Pará', cidade: 'Belém', lat: -1.4558, lng: -48.4902 },
    { uf: 'PB', estadoLabel: 'PB - Paraíba', cidade: 'João Pessoa', lat: -7.1195, lng: -34.845 },
    { uf: 'PR', estadoLabel: 'PR - Paraná', cidade: 'Curitiba', lat: -25.4284, lng: -49.2733 },
    { uf: 'PE', estadoLabel: 'PE - Pernambuco', cidade: 'Recife', lat: -8.0476, lng: -34.877 },
    { uf: 'PI', estadoLabel: 'PI - Piauí', cidade: 'Teresina', lat: -5.0892, lng: -42.8019 },
    { uf: 'RJ', estadoLabel: 'RJ - Rio de Janeiro', cidade: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729 },
    { uf: 'RJ', estadoLabel: 'RJ - Rio de Janeiro', cidade: 'Niterói', lat: -22.8832, lng: -43.1034 },
    { uf: 'RN', estadoLabel: 'RN - Rio Grande do Norte', cidade: 'Natal', lat: -5.7945, lng: -35.211 },
    { uf: 'RS', estadoLabel: 'RS - Rio Grande do Sul', cidade: 'Porto Alegre', lat: -30.0346, lng: -51.2177 },
    { uf: 'RO', estadoLabel: 'RO - Rondônia', cidade: 'Porto Velho', lat: -8.7612, lng: -63.9004 },
    { uf: 'RR', estadoLabel: 'RR - Roraima', cidade: 'Boa Vista', lat: 2.8235, lng: -60.6758 },
    { uf: 'SC', estadoLabel: 'SC - Santa Catarina', cidade: 'Florianópolis', lat: -27.5954, lng: -48.548 },
    { uf: 'SP', estadoLabel: 'SP - São Paulo', cidade: 'São Paulo', lat: -23.5505, lng: -46.6333 },
    { uf: 'SP', estadoLabel: 'SP - São Paulo', cidade: 'Campinas', lat: -22.9099, lng: -47.0626 },
    { uf: 'SP', estadoLabel: 'SP - São Paulo', cidade: 'Santos', lat: -23.9608, lng: -46.3336 },
    { uf: 'SE', estadoLabel: 'SE - Sergipe', cidade: 'Aracaju', lat: -10.9472, lng: -37.0731 },
    { uf: 'TO', estadoLabel: 'TO - Tocantins', cidade: 'Palmas', lat: -10.2491, lng: -48.3243 }
  ];

  private readonly bairrosReferencia: BairroReferencia[] = [
    { chaves: ['savassi', 'funcionarios', 'praca da liberdade'], uf: 'MG', cidade: 'Belo Horizonte', rotulo: 'Savassi, Belo Horizonte/MG', lat: -19.9367, lng: -43.9347 },
    { chaves: ['lourdes', 'goncalves dias'], uf: 'MG', cidade: 'Belo Horizonte', rotulo: 'Lourdes, Belo Horizonte/MG', lat: -19.9325, lng: -43.9378 },
    { chaves: ['centro bh', 'afonso pena', 'palacio das artes'], uf: 'MG', cidade: 'Belo Horizonte', rotulo: 'Centro, Belo Horizonte/MG', lat: -19.9219, lng: -43.9366 },
    { chaves: ['ponteio', 'santa lucia', 'sion', 'belvedere'], uf: 'MG', cidade: 'Belo Horizonte', rotulo: 'Santa Lúcia / Ponteio, Belo Horizonte/MG', lat: -19.9619, lng: -43.9417 },
    { chaves: ['consolacao', 'rua augusta', 'augusta'], uf: 'SP', cidade: 'São Paulo', rotulo: 'Consolação, São Paulo/SP', lat: -23.5558, lng: -46.659 },
    { chaves: ['bela vista', 'paulista', 'av paulista', 'avenida paulista'], uf: 'SP', cidade: 'São Paulo', rotulo: 'Bela Vista / Paulista, São Paulo/SP', lat: -23.5635, lng: -46.6525 },
    { chaves: ['vila mariana', 'vila clementino', 'ibirapuera'], uf: 'SP', cidade: 'São Paulo', rotulo: 'Vila Mariana, São Paulo/SP', lat: -23.5917, lng: -46.6462 },
    { chaves: ['botafogo', 'voluntarios da patria'], uf: 'RJ', cidade: 'Rio de Janeiro', rotulo: 'Botafogo, Rio de Janeiro/RJ', lat: -22.9519, lng: -43.184 },
    { chaves: ['gavea', 'marques de sao vicente'], uf: 'RJ', cidade: 'Rio de Janeiro', rotulo: 'Gávea, Rio de Janeiro/RJ', lat: -22.9766, lng: -43.2314 },
    { chaves: ['farroupilha', 'centro historico poa', 'cidade baixa'], uf: 'RS', cidade: 'Porto Alegre', rotulo: 'Centro Histórico, Porto Alegre/RS', lat: -30.0332, lng: -51.223 },
    { chaves: ['boa vista', 'derby', 'rua da aurora'], uf: 'PE', cidade: 'Recife', rotulo: 'Boa Vista / Derby, Recife/PE', lat: -8.0593, lng: -34.8908 },
    { chaves: ['batel', 'riachuelo', 'centro curitiba'], uf: 'PR', cidade: 'Curitiba', rotulo: 'Centro, Curitiba/PR', lat: -25.4258, lng: -49.2665 },
    { chaves: ['vitoria salvador', 'campo grande salvador', 'sete de setembro'], uf: 'BA', cidade: 'Salvador', rotulo: 'Vitória, Salvador/BA', lat: -12.9991, lng: -38.5262 },
    { chaves: ['asa sul', 'eqs'], uf: 'DF', cidade: 'Brasília', rotulo: 'Asa Sul, Brasília/DF', lat: -15.8147, lng: -47.9016 },
    { chaves: ['aldeota', 'major facundo', 'centro fortaleza'], uf: 'CE', cidade: 'Fortaleza', rotulo: 'Centro, Fortaleza/CE', lat: -3.7276, lng: -38.5276 },
    { chaves: ['contagem', 'eldorado contagem', 'joao cesar'], uf: 'MG', cidade: 'Contagem', rotulo: 'Centro, Contagem/MG', lat: -19.9386, lng: -44.0537 },
    { chaves: ['ouro preto', 'tiradentes ouro preto'], uf: 'MG', cidade: 'Ouro Preto', rotulo: 'Centro Histórico, Ouro Preto/MG', lat: -20.3855, lng: -43.5036 },
    { chaves: ['campinas', 'cambui', 'barao de itapura'], uf: 'SP', cidade: 'Campinas', rotulo: 'Campinas/SP', lat: -22.8967, lng: -47.0586 },
    { chaves: ['rio branco'], uf: 'AC', cidade: 'Rio Branco', rotulo: 'Rio Branco/AC', lat: -9.9754, lng: -67.8249 }
  ];

  private readonly faixasCep: FaixaCepReferencia[] = [
    { inicio: 1300, fim: 1399, uf: 'SP', cidade: 'São Paulo', rotulo: 'Consolação / Bela Vista, São Paulo/SP', lat: -23.5565, lng: -46.6565 },
    { inicio: 1400, fim: 1499, uf: 'SP', cidade: 'São Paulo', rotulo: 'Jardins / Paulista, São Paulo/SP', lat: -23.5655, lng: -46.6655 },
    { inicio: 4000, fim: 4199, uf: 'SP', cidade: 'São Paulo', rotulo: 'Vila Mariana, São Paulo/SP', lat: -23.591, lng: -46.6435 },
    { inicio: 1000, fim: 5999, uf: 'SP', cidade: 'São Paulo', rotulo: 'São Paulo/SP', lat: -23.5505, lng: -46.6333 },
    { inicio: 13000, fim: 13139, uf: 'SP', cidade: 'Campinas', rotulo: 'Campinas/SP', lat: -22.8967, lng: -47.0586 },
    { inicio: 22200, fim: 22299, uf: 'RJ', cidade: 'Rio de Janeiro', rotulo: 'Botafogo, Rio de Janeiro/RJ', lat: -22.9519, lng: -43.184 },
    { inicio: 22450, fim: 22459, uf: 'RJ', cidade: 'Rio de Janeiro', rotulo: 'Gávea, Rio de Janeiro/RJ', lat: -22.9766, lng: -43.2314 },
    { inicio: 20000, fim: 23799, uf: 'RJ', cidade: 'Rio de Janeiro', rotulo: 'Rio de Janeiro/RJ', lat: -22.9068, lng: -43.1729 },
    { inicio: 30110, fim: 30199, uf: 'MG', cidade: 'Belo Horizonte', rotulo: 'Centro / Lourdes / Savassi, Belo Horizonte/MG', lat: -19.9315, lng: -43.9365 },
    { inicio: 30310, fim: 30369, uf: 'MG', cidade: 'Belo Horizonte', rotulo: 'Santa Lúcia / Sion, Belo Horizonte/MG', lat: -19.961, lng: -43.941 },
    { inicio: 30000, fim: 31999, uf: 'MG', cidade: 'Belo Horizonte', rotulo: 'Belo Horizonte/MG', lat: -19.9167, lng: -43.9345 },
    { inicio: 32000, fim: 32399, uf: 'MG', cidade: 'Contagem', rotulo: 'Contagem/MG', lat: -19.9386, lng: -44.0537 },
    { inicio: 35400, fim: 35409, uf: 'MG', cidade: 'Ouro Preto', rotulo: 'Ouro Preto/MG', lat: -20.3855, lng: -43.5036 },
    { inicio: 40000, fim: 42599, uf: 'BA', cidade: 'Salvador', rotulo: 'Salvador/BA', lat: -12.9714, lng: -38.5014 },
    { inicio: 50000, fim: 52999, uf: 'PE', cidade: 'Recife', rotulo: 'Recife/PE', lat: -8.0558, lng: -34.888 },
    { inicio: 60000, fim: 61599, uf: 'CE', cidade: 'Fortaleza', rotulo: 'Fortaleza/CE', lat: -3.7276, lng: -38.5276 },
    { inicio: 69900, fim: 69924, uf: 'AC', cidade: 'Rio Branco', rotulo: 'Rio Branco/AC', lat: -9.9754, lng: -67.8249 },
    { inicio: 70000, fim: 73699, uf: 'DF', cidade: 'Brasília', rotulo: 'Brasília/DF', lat: -15.7975, lng: -47.8919 },
    { inicio: 80000, fim: 82999, uf: 'PR', cidade: 'Curitiba', rotulo: 'Curitiba/PR', lat: -25.4284, lng: -49.2733 },
    { inicio: 90000, fim: 91999, uf: 'RS', cidade: 'Porto Alegre', rotulo: 'Porto Alegre/RS', lat: -30.0346, lng: -51.2177 }
  ];

  normalizar(texto: string): string {
    return (texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  estadoLabelPorUf(uf: string): string {
    const ufNorm = (uf || '').trim().slice(0, 2).toUpperCase();
    const encontrado = this.cidadesReferencia.find((c) => c.uf === ufNorm);
    return encontrado ? encontrado.estadoLabel : ufNorm;
  }

  calcularDistanciaKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const paraRad = (graus: number) => (graus * Math.PI) / 180;
    const dLat = paraRad(lat2 - lat1);
    const dLng = paraRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(paraRad(lat1)) * Math.cos(paraRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(this.raioTerraKm * c * 10) / 10;
  }

  buscarCoordenadaCidade(uf: string, cidade: string): Coordenada | null {
    const cidadeNorm = this.normalizar(cidade);
    if (!cidadeNorm) {
      return null;
    }
    const cidadeResolvida = cidadeNorm === 'bh' ? 'belo horizonte' : cidadeNorm;
    const ufNorm = (uf || '').trim().slice(0, 2).toUpperCase();

    const exata = this.cidadesReferencia.find(
      (c) =>
        (!ufNorm || c.uf === ufNorm) &&
        (this.normalizar(c.cidade) === cidadeResolvida || this.normalizar(c.cidade).includes(cidadeResolvida))
    );
    return exata ? { lat: exata.lat, lng: exata.lng } : null;
  }

  encontrarCidadeMaisProxima(lat: number, lng: number): CidadeReferencia & { distanciaKm: number } {
    let maisProxima = this.cidadesReferencia[0];
    let menorDistancia = this.calcularDistanciaKm(lat, lng, maisProxima.lat, maisProxima.lng);

    for (const candidato of this.cidadesReferencia.slice(1)) {
      const d = this.calcularDistanciaKm(lat, lng, candidato.lat, candidato.lng);
      if (d < menorDistancia) {
        menorDistancia = d;
        maisProxima = candidato;
      }
    }

    return {
      ...maisProxima,
      distanciaKm: menorDistancia
    };
  }

  obterLocalizacaoAtual(): Promise<Coordenada> {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        reject(new Error('Seu navegador não oferece suporte à geolocalização.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        (err) => {
          if (err.code === 1) {
            reject(new Error('Permissão de localização negada. Use os filtros de Estado, Cidade ou CEP.'));
            return;
          }
          if (err.code === 3) {
            reject(new Error('Tempo esgotado ao obter sua localização. Tente novamente.'));
            return;
          }
          reject(new Error('Não foi possível obter sua localização no momento.'));
        },
        {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 300000
        }
      );
    });
  }

  async resolverCepOuEndereco(termo: string): Promise<ResultadoCepEndereco> {
    const bruto = (termo || '').trim();
    if (!bruto) {
      return { ok: false, erro: 'Informe um CEP (8 dígitos) ou bairro/endereço.' };
    }

    const apenasDigitosEPontos = /^[\d\s.-]+$/.test(bruto);
    const digitos = bruto.replace(/\D/g, '');

    if (apenasDigitosEPontos) {
      if (digitos.length !== 8) {
        return { ok: false, erro: 'CEP inválido. Informe 8 dígitos (ex: 30130-010).' };
      }
      return this.resolverCep(digitos);
    }

    if (digitos.length === 8 && /^\d{5}-?\d{3}$/.test(bruto)) {
      return this.resolverCep(digitos);
    }

    if (bruto.length < 2) {
      return { ok: false, erro: 'Digite pelo menos 2 caracteres para buscar por endereço.' };
    }

    const localBairro = this.buscarBairroLocal(bruto);
    const online = typeof navigator === 'undefined' || navigator.onLine !== false;
    if (online) {
      const geo = await this.consultarNominatim(`${bruto}, Brasil`);
      if (geo) {
        const maisProxima = this.encontrarCidadeMaisProxima(geo.lat, geo.lng);
        return {
          ok: true,
          fonte: 'nominatim',
          origem: {
            tipo: 'cep',
            lat: geo.lat,
            lng: geo.lng,
            rotulo: geo.rotulo || bruto,
            cidade: geo.cidade || maisProxima.cidade,
            estado: this.estadoLabelPorUf(geo.uf || maisProxima.uf)
          }
        };
      }
    }

    if (localBairro) {
      return {
        ok: true,
        fonte: 'local',
        origem: {
          tipo: 'cep',
          lat: localBairro.lat,
          lng: localBairro.lng,
          rotulo: localBairro.rotulo,
          cidade: localBairro.cidade,
          estado: this.estadoLabelPorUf(localBairro.uf)
        }
      };
    }

    const cidadeLocal = this.buscarCidadePorTexto(bruto);
    if (cidadeLocal) {
      return {
        ok: true,
        fonte: 'local',
        origem: {
          tipo: 'cep',
          lat: cidadeLocal.lat,
          lng: cidadeLocal.lng,
          rotulo: `${cidadeLocal.cidade}/${cidadeLocal.uf}`,
          cidade: cidadeLocal.cidade,
          estado: cidadeLocal.estadoLabel
        }
      };
    }

    return { ok: false, erro: 'Não foi possível localizar esse endereço. Inclua bairro e cidade.' };
  }

  private async resolverCep(cep: string): Promise<ResultadoCepEndereco> {
    const cepFormatado = `${cep.slice(0, 5)}-${cep.slice(5)}`;
    const online = typeof navigator === 'undefined' || navigator.onLine !== false;
    const faixaLocal = this.buscarFaixaCep(cep);

    if (online && typeof fetch === 'function') {
      const viaCep = await this.consultarViaCep(cep);
      if (viaCep && !viaCep.erro && viaCep.localidade && viaCep.uf) {
        const uf = viaCep.uf.toUpperCase();
        const estadoLabel = this.estadoLabelPorUf(uf);
        const consultaGeo = [viaCep.logradouro, viaCep.bairro, viaCep.localidade, uf, 'Brasil']
          .filter((p) => Boolean(p && p.trim()))
          .join(', ');
        const geo = await this.consultarNominatim(consultaGeo);
        const coordFallback =
          this.buscarBairroLocal(`${viaCep.bairro || ''} ${viaCep.localidade}`) ||
          this.buscarCoordenadaCidade(uf, viaCep.localidade) ||
          faixaLocal;

        const coord = geo ? { lat: geo.lat, lng: geo.lng } : coordFallback;
        if (coord) {
          const desc = [viaCep.logradouro || viaCep.bairro, `${viaCep.localidade}/${uf}`]
            .filter((p) => Boolean(p && p.trim()))
            .join(', ');
          return {
            ok: true,
            fonte: 'viacep',
            origem: {
              tipo: 'cep',
              lat: coord.lat,
              lng: coord.lng,
              rotulo: `CEP ${cepFormatado}${desc ? ` — ${desc}` : ''}`,
              cidade: viaCep.localidade,
              estado: estadoLabel,
              cep: cepFormatado
            }
          };
        }
      }
    }

    if (faixaLocal) {
      return {
        ok: true,
        fonte: 'local',
        origem: {
          tipo: 'cep',
          lat: faixaLocal.lat,
          lng: faixaLocal.lng,
          rotulo: `CEP ${cepFormatado} — ${faixaLocal.rotulo}`,
          cidade: faixaLocal.cidade,
          estado: this.estadoLabelPorUf(faixaLocal.uf),
          cep: cepFormatado
        }
      };
    }

    return { ok: false, erro: `CEP ${cepFormatado} não encontrado.` };
  }

  private async consultarViaCep(
    cep: string
  ): Promise<{ logradouro?: string; bairro?: string; localidade?: string; uf?: string; erro?: boolean } | null> {
    if (typeof fetch !== 'function') {
      return null;
    }
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
    try {
      const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
        signal: ctrl?.signal
      });
      if (!resp.ok) {
        return null;
      }
      return (await resp.json()) as {
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
        erro?: boolean;
      };
    } catch {
      return null;
    } finally {
      if (timer) {
        clearTimeout(timer);
      }
    }
  }

  private async consultarNominatim(
    query: string
  ): Promise<{ lat: number; lng: number; rotulo: string; cidade?: string; uf?: string } | null> {
    if (typeof fetch !== 'function' || !query.trim()) {
      return null;
    }
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=br&limit=1&q=${encodeURIComponent(
        query
      )}`;
      const resp = await fetch(url, { signal: ctrl?.signal });
      if (!resp.ok) {
        return null;
      }
      const lista = (await resp.json()) as Array<{
        lat?: string;
        lon?: string;
        display_name?: string;
        address?: {
          suburb?: string;
          neighbourhood?: string;
          city?: string;
          town?: string;
          municipality?: string;
          state?: string;
        };
      }>;
      if (!Array.isArray(lista) || lista.length === 0) {
        return null;
      }
      const primeiro = lista[0];
      const lat = Number(primeiro.lat);
      const lng = Number(primeiro.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
      }
      const cidade =
        primeiro.address?.city || primeiro.address?.town || primeiro.address?.municipality || '';
      const bairro = primeiro.address?.suburb || primeiro.address?.neighbourhood || '';
      const rotuloCurto = [bairro, cidade].filter(Boolean).join(', ') || (primeiro.display_name || '').split(',').slice(0, 2).join(',').trim();
      return { lat, lng, rotulo: rotuloCurto, cidade };
    } catch {
      return null;
    } finally {
      if (timer) {
        clearTimeout(timer);
      }
    }
  }

  private buscarFaixaCep(cep: string): FaixaCepReferencia | null {
    const prefixo = parseInt(cep.slice(0, 5), 10);
    if (!Number.isFinite(prefixo)) {
      return null;
    }
    return this.faixasCep.find((f) => prefixo >= f.inicio && prefixo <= f.fim) || null;
  }

  private buscarBairroLocal(termo: string): BairroReferencia | null {
    const norm = this.normalizar(termo);
    if (!norm) {
      return null;
    }
    let melhor: BairroReferencia | null = null;
    let maiorScore = 0;

    for (const b of this.bairrosReferencia) {
      for (const chave of b.chaves) {
        if (norm.includes(chave) && chave.length > maiorScore) {
          melhor = b;
          maiorScore = chave.length;
        }
      }
    }
    return melhor;
  }

  private buscarCidadePorTexto(termo: string): CidadeReferencia | null {
    const norm = this.normalizar(termo);
    if (!norm) {
      return null;
    }
    const ajustado = norm === 'bh' ? 'belo horizonte' : norm;
    return (
      this.cidadesReferencia.find(
        (c) => ajustado.includes(this.normalizar(c.cidade)) || this.normalizar(c.cidade).includes(ajustado)
      ) || null
    );
  }

  calcularDistanciaSessao(sessao: Sessao, origem: OrigemLocalizacao): number {
    const coordDestino: Coordenada | null = this.coordenadaSessao(sessao);

    if (origem?.tipo === 'gps' || origem?.tipo === 'cep') {
      if (coordDestino) {
        return this.calcularDistanciaKm(origem.lat, origem.lng, coordDestino.lat, coordDestino.lng);
      }
      return Number(sessao.distanciaKm) || 0;
    }

    if (origem?.tipo === 'cidade') {
      const cidadeOrigem = this.normalizar(origem.cidade) === 'bh' ? 'belo horizonte' : this.normalizar(origem.cidade);
      const cidadeSessao = this.normalizar(sessao.cidade);
      if (cidadeSessao === cidadeOrigem || cidadeSessao.includes(cidadeOrigem)) {
        return Number(sessao.distanciaKm) || 0;
      }
      const coordOrigem = this.buscarCoordenadaCidade(origem.uf, origem.cidade);
      if (coordOrigem && coordDestino) {
        return this.calcularDistanciaKm(coordOrigem.lat, coordOrigem.lng, coordDestino.lat, coordDestino.lng);
      }
    }

    return Number(sessao.distanciaKm) || 0;
  }

  coordenadaSessao(sessao: Sessao): Coordenada | null {
    if (typeof sessao.lat === 'number' && typeof sessao.lng === 'number') {
      return { lat: sessao.lat, lng: sessao.lng };
    }
    return this.buscarCoordenadaCidade(sessao.estado, sessao.cidade);
  }

  private montarConsultaEndereco(sessao: Sessao): string {
    const partes = [sessao.cinema, sessao.endereco, sessao.cidade, sessao.estado]
      .filter((p) => Boolean(p && p.trim()))
      .join(', ');
    if (partes) {
      return partes;
    }
    const coord = this.coordenadaSessao(sessao);
    return coord ? `${coord.lat},${coord.lng}` : 'Brasil';
  }

  linkMapaSessao(sessao: Sessao): string {
    const query = this.montarConsultaEndereco(sessao);
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  urlEmbedMapaSessao(sessao: Sessao): string {
    const coord = this.coordenadaSessao(sessao);
    const destino = coord ? `${coord.lat},${coord.lng}` : this.montarConsultaEndereco(sessao);
    return `https://maps.google.com/maps?q=${encodeURIComponent(destino)}&z=15&hl=pt-BR&output=embed`;
  }

  linkRotasMapaSessao(sessao: Sessao, origem?: OrigemLocalizacao): string {
    const destino = this.montarConsultaEndereco(sessao);
    let url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`;
    if (origem && (origem.tipo === 'gps' || origem.tipo === 'cep')) {
      url += `&origin=${encodeURIComponent(`${origem.lat},${origem.lng}`)}`;
    }
    return url;
  }

  linkSiteCinema(sessao: Sessao): string {
    const direto = (sessao.siteCinema || '').trim();
    if (direto.startsWith('https://') || direto.startsWith('http://')) {
      return direto;
    }
    const busca = [sessao.cinema, sessao.cidade, 'cinema site oficial']
      .filter((p) => Boolean(p && p.trim()))
      .join(' ');
    return `https://www.google.com/search?q=${encodeURIComponent(busca)}`;
  }

  linkIngressoSessao(sessao: Sessao, tituloFilme?: string): string {
    const direto = (sessao.linkIngresso || '').trim();
    if (direto.startsWith('https://') || direto.startsWith('http://')) {
      return direto;
    }
    const busca = [sessao.cinema, tituloFilme || '', sessao.cidade, 'ingresso']
      .filter((p) => Boolean(p && p.trim()))
      .join(' ');
    return `https://www.ingresso.com/busca?q=${encodeURIComponent(busca)}`;
  }
}
