export interface Sessao {
  id: string;
  filmeId: string;
  estado: string;
  cidade: string;
  cinema: string;
  endereco: string;
  horario: string;
  formato: string;
  distanciaKm: number;
  lat?: number;
  lng?: number;
  siteCinema?: string;
  linkIngresso?: string;
  ingressoGratuito?: boolean;
}
