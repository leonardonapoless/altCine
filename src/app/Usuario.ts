export interface Usuario {
  id?: string;
  nomeCompleto: string;
  nomeUsuario: string;
  email: string;
  senha: string;
  planoId: string;
  avatar?: string;
}
