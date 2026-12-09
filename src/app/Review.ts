export interface Review {
  id?: string;
  filmeId: string;
  usuarioId: string;
  autorHandle: string;
  autorNome: string;
  avatar: string;
  tituloFilme: string;
  data: string;
  nota: number;
  texto: string;
}
