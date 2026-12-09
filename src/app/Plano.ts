export interface BeneficioPlano {
  texto: string;
  incluido: boolean;
}

export interface Plano {
  id: string;
  nome: string;
  preco: string;
  ordem: number;
  classeCard: string;
  classeFundo: string;
  classeAltura: string;
  fonteMedula: boolean;
  precoContorno: boolean;
  bordaTopoTitulo: boolean;
  semMarcadores: boolean;
  beneficios: BeneficioPlano[];
}
