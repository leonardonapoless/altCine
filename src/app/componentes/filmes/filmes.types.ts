export interface SessaoEncontradaView {
  id: string;
  filmeId: string;
  tituloFilme: string;
  cinema: string;
  endereco: string;
  cidade: string;
  estado: string;
  horario: string;
  formato: string;
  distanciaKm: number;
  distanciaTexto: string;
  lat: number | null;
  lng: number | null;
  mapaUrl: string;
  rotaUrl: string;
  siteCinema: string;
  linkIngresso: string;
  ingressoGratuito: boolean;
}

export interface CircuitoCidadeView {
  uf: string;
  estadoLabel: string;
  cidade: string;
  quantidade: number;
}

export interface CinemaPinGrupo {
  id: string;
  cinema: string;
  endereco: string;
  bairro: string;
  cidade: string;
  estado: string;
  lat: number;
  lng: number;
  distanciaKm: number;
  distanciaTexto: string;
  siteCinema: string;
  mapaUrl: string;
  rotaUrl: string;
  sessoes: SessaoEncontradaView[];
  titulosResumo: string;
}
