export interface Filme {
  id?: string | number;
  titulo: string;
  diretor?: string;
  pais?: string;
  duracaoMin?: number;
  classificacao?: string;
  categoria: 'NACIONAL' | 'INTERNACIONAL' | 'THROWBACKS';
  dataDia: string;
  dataMes: string;
  dataAno: string;
  capa: string;
  trailerImg: string;
  youtubeId?: string;
  youtubeUrl?: string;
  resenha: string;
  destaqueHome?: boolean;
  destaqueOrdem?: number;
  linhasVazias?: boolean;
  mostrarSeloJornal?: boolean;
  mostrarSetaPlay?: boolean;
}
