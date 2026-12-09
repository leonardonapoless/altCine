import isEmail from 'validator/es/lib/isEmail';
import isPostalCode from 'validator/es/lib/isPostalCode';
import isStrongPassword from 'validator/es/lib/isStrongPassword';
import isURL from 'validator/es/lib/isURL';

export const REGEX_VALIDACAO = {
  NOME_COMPLETO: /^[\p{L}][\p{L}\s'.-]{1,79}$/u,
  NOME_USUARIO: /^[a-zA-Z0-9](?:[a-zA-Z0-9._-]{1,28}[a-zA-Z0-9])?$/,
  SENHA_FORTE: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,64}$/,
  HORARIO_SESSAO: /^([01]\d|2[0-3])[h:][0-5]\d$/,
  YOUTUBE_ID: /^[a-zA-Z0-9_-]{11}$/,
  YOUTUBE_URL_ID:
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  UF_BR:
    /^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/,
  CAMINHO_IMAGEM_LOCAL: /^img\/[\w./-]+\.(jpg|jpeg|png|webp|svg|gif)$/i,
  CEP_BR: /^\d{5}-?\d{3}$/,
  ENDERECO_TEXTO: /^[\p{L}\d][\p{L}\d\s.,ºª°/#-]{2,119}$/u
} as const;

export interface RequisitosSenha {
  min8: boolean;
  maiuscula: boolean;
  minuscula: boolean;
  numero: boolean;
  simbolo: boolean;
  semEspacos: boolean;
  valida: boolean;
  pontuacao: number;
  nivel: 'vazia' | 'fraca' | 'media' | 'forte';
}

const OPCOES_SENHA_FORTE = {
  minLength: 8,
  minLowercase: 1,
  minUppercase: 1,
  minNumbers: 1,
  minSymbols: 1
} as const;

export function validarEmailRobusto(valor: string): boolean {
  const limpo = (valor || '').trim();
  return limpo.length > 0 && isEmail(limpo, { allow_utf8_local_part: false, require_tld: true });
}

export function validarNomeCompleto(valor: string): boolean {
  const limpo = (valor || '').trim();
  return REGEX_VALIDACAO.NOME_COMPLETO.test(limpo);
}

export function validarNomeUsuario(valor: string): boolean {
  const limpo = (valor || '').trim();
  return limpo.length >= 3 && REGEX_VALIDACAO.NOME_USUARIO.test(limpo);
}

export function validarSenhaForte(valor: string): boolean {
  const texto = valor || '';
  if (!texto || /\s/.test(texto) || texto.length > 64) {
    return false;
  }
  return isStrongPassword(texto, OPCOES_SENHA_FORTE) && REGEX_VALIDACAO.SENHA_FORTE.test(texto);
}

export function avaliarForcaSenha(valor: string): RequisitosSenha {
  const texto = valor || '';
  const min8 = texto.length >= 8 && texto.length <= 64;
  const maiuscula = /[A-Z]/.test(texto);
  const minuscula = /[a-z]/.test(texto);
  const numero = /\d/.test(texto);
  const simbolo = /[^A-Za-z0-9\s]/.test(texto);
  const semEspacos = texto.length > 0 && !/\s/.test(texto);
  const valida = validarSenhaForte(texto);

  const pontuacao = [min8, maiuscula, minuscula, numero, simbolo].filter(Boolean).length;
  let nivel: RequisitosSenha['nivel'] = 'vazia';
  if (texto.length > 0) {
    if (valida) {
      nivel = 'forte';
    } else if (pontuacao >= 3) {
      nivel = 'media';
    } else {
      nivel = 'fraca';
    }
  }

  return { min8, maiuscula, minuscula, numero, simbolo, semEspacos, valida, pontuacao, nivel };
}

export function validarUrlHttp(valor: string): boolean {
  const limpo = (valor || '').trim();
  return (
    limpo.length > 0 &&
    isURL(limpo, {
      protocols: ['http', 'https'],
      require_protocol: true,
      require_valid_protocol: true
    })
  );
}

export function validarFonteImagem(valor: string): boolean {
  const limpo = (valor || '').trim();
  if (!limpo) {
    return false;
  }
  return REGEX_VALIDACAO.CAMINHO_IMAGEM_LOCAL.test(limpo) || validarUrlHttp(limpo);
}

export function extrairYoutubeId(valor: string): string {
  const limpo = (valor || '').trim();
  if (!limpo) {
    return '';
  }
  if (REGEX_VALIDACAO.YOUTUBE_ID.test(limpo)) {
    return limpo;
  }
  const match = limpo.match(REGEX_VALIDACAO.YOUTUBE_URL_ID);
  return match?.[1] || limpo;
}

export function validarYoutubeId(valor: string): boolean {
  const limpo = (valor || '').trim();
  if (!limpo) {
    return true;
  }
  return REGEX_VALIDACAO.YOUTUBE_ID.test(extrairYoutubeId(limpo));
}

export function validarUfBr(valor: string): boolean {
  return REGEX_VALIDACAO.UF_BR.test((valor || '').trim().toUpperCase());
}

export function validarHorarioSessao(valor: string): boolean {
  return REGEX_VALIDACAO.HORARIO_SESSAO.test((valor || '').trim());
}

export function validarDataCalendario(diaStr: string, mesStr: string, anoStr: string): boolean {
  const dia = Number(diaStr);
  const mes = Number(mesStr);
  const ano = Number(anoStr);
  if (!Number.isInteger(dia) || !Number.isInteger(mes) || !Number.isInteger(ano)) {
    return false;
  }
  if (ano < 1900 || ano > 2099 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return false;
  }
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
}

export function validarCepOuEndereco(valor: string): boolean {
  const limpo = (valor || '').trim();
  if (!limpo) {
    return false;
  }
  const apenasDigitos = limpo.replace(/\D/g, '');
  if (REGEX_VALIDACAO.CEP_BR.test(limpo) || (apenasDigitos.length === 8 && /^[\d\s-]+$/.test(limpo))) {
    const formatado = `${apenasDigitos.slice(0, 5)}-${apenasDigitos.slice(5)}`;
    return isPostalCode(formatado, 'BR');
  }
  return REGEX_VALIDACAO.ENDERECO_TEXTO.test(limpo);
}

export function normalizarBusca(texto: string): string {
  return (texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\d\s/-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ALIAS_BUSCA: Record<string, string> = {
  bh: 'belo horizonte',
  sp: 'sao paulo',
  rj: 'rio de janeiro',
  poa: 'porto alegre',
  bsb: 'brasilia',
  cwb: 'curitiba',
  ssa: 'salvador',
  rec: 'recife',
  for: 'fortaleza',
  floripa: 'florianopolis'
};

export function expandirAliasBusca(termoNormalizado: string): string {
  return ALIAS_BUSCA[termoNormalizado] || termoNormalizado;
}

export function correspondeBusca(alvo: string, consulta: string): boolean {
  const consultaNorm = normalizarBusca(consulta);
  if (!consultaNorm) {
    return true;
  }
  const alvoNorm = normalizarBusca(alvo);
  const termos = consultaNorm.split(' ').filter(Boolean);
  return termos.every((termo) => {
    const expandido = expandirAliasBusca(termo);
    const padrao = new RegExp(escaparRegex(expandido), 'i');
    return padrao.test(alvoNorm) || (expandido !== termo && new RegExp(escaparRegex(termo), 'i').test(alvoNorm));
  });
}
